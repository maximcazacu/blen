
import { mkdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { parseArgs } from "node:util";
import { clientDay, loadConfig, priority, readJson, taskSchema } from "../orchestration/model.mjs";
import { openHistory } from "../orchestration/store.mjs";
import { exportReports } from "../orchestration/report.mjs";
import { auditHttp } from "../integrations/website-http.mjs";
import { auditBrowser } from "../integrations/website-browser.mjs";

const { values } = parseArgs({ options: {
  client: { type: "string", default: "blen" },
  state: { type: "string", default: ".growth-state" },
  screenshots: { type: "boolean", default: false },
  "http-only": { type: "boolean", default: false },
} });
const { profile, settings } = await loadConfig(values.client);
const mode = values["http-only"] ? "http-only" : "full";
const dir = resolve(values.state, profile.id, mode);
await mkdir(dir, { recursive: true });
const history = openHistory(join(dir, "history.sqlite"));
const day = clientDay(profile.timezone);
const watchdog = setTimeout(() => {
  console.error(JSON.stringify({ client: profile.id, day, state: "failed", error: "audit-workflow-timeout" }));
  process.exit(1);
}, 15 * 60 * 1000).unref();

try {
  const seed = values.client === "blen" ? await readJson("../backlog/improvements.json") : [];
  const claim = history.claim(day);
  if (claim.state === "running") {
    console.log(JSON.stringify({ client: profile.id, day, state: "skipped", reason: "active-run" }));
  } else {
    let report = claim.report;
    if (!report) {
      const started = Date.now();
      const blockers = [];
      const checked = { http: [], browser: [] };
      const findings = [];
      let http = { status: "failed" };
      try {
        const result = await auditHttp(profile, settings.limits);
        http = { status: result.available ? "completed" : "failed", ...result };
        checked.http = result.inspected;
        findings.push(...result.findings);
      } catch {
        blockers.push("HTTP audit could not complete");
      }
      let browser = { status: "skipped" };
      if (!values["http-only"] && http.status === "completed") {
        try {
          const screenshots = values.screenshots ? join(dir, "artifacts", day) : null;
          browser = await auditBrowser(profile, settings.limits, http.paths, screenshots);
          checked.browser = browser.inspected;
          findings.push(...browser.findings);
          if (browser.status !== "completed") blockers.push("Browser audit completed with gaps");
        } catch {
          browser = { status: "blocked" };
          blockers.push("Chromium could not start or complete. Check the browser installation and host permissions.");
        }
      } else if (!values["http-only"]) {
        browser = { status: "blocked" };
        blockers.push("Browser audit was skipped because the root HTTP probe was unavailable");
      }
      const unique = Array.from(new Map(findings.map(item => [
        [item.stage, item.code, item.path].join(":"), item,
      ])).values()).sort((a, b) => a.severity.localeCompare(b.severity) || a.path.localeCompare(b.path));
      report = {
        client: profile.id, day, mode, state:
          http.status === "completed" && ["completed", "skipped"].includes(browser.status) ? "completed" : "failed",
        startedAt: new Date(started).toISOString(),
        durationMs: Date.now() - started, http, browser, findings: unique, blockers,
      };
      history.finish(day, claim.token, report, unique, checked);
    }
    const backlog = [...seed, ...history.tasks()].map(item => taskSchema.parse(item))
      .filter(item => item.state === "pending").sort((a, b) => priority(b) - priority(a));
    await exportReports(dir, profile, report, history, backlog);
    console.log(JSON.stringify({
      client: profile.id, day, state: claim.state === "skipped" ? "skipped" : report.state,
      http: report.http.status, browser: report.browser.status,
      findings: report.findings.length, blockers: report.blockers, reportDir: dir,
    }));
    if (report.state === "failed" || report.findings.some(item => item.severity === "P0")) process.exitCode = 1;
  }
} finally {
  clearTimeout(watchdog);
  history.close();
}
