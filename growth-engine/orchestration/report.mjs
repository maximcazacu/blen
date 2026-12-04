
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { randomUUID } from "node:crypto";

async function atomic(filename, value) {
  await mkdir(dirname(filename), { recursive: true });
  const temp = filename + "." + randomUUID() + ".tmp";
  await writeFile(temp, value, { encoding: "utf8", mode: 0o600 });
  await rename(temp, filename);
}

function periodText(title, label, rows) {
  const successful = rows.filter(run => run.state === "completed").length;
  const healthIssues = rows.reduce((count, run) => count + run.findings.filter(
    finding => ["P0", "P1"].includes(finding.severity)).length, 0);
  const ratio = rows.length ? Math.round(successful / rows.length * 100) + "%" : "n/a";
  return [
    "# " + title, "", "Period " + label, "",
    "Completed " + successful + " of " + rows.length + " recorded run days (" + ratio + ").",
    "P0/P1 observations across runs " + healthIssues + ".",
    "Scheduled reliability must also count expected days absent from this history.",
    "Search, campaign and lead attribution require the verified integrations listed in the daily reports.",
    "", ...rows.map(run => "- " + run.day + " — " + run.state + " — " + run.findings.length + " observations"), "",
  ].join("\n");
}

function measurements(report) {
  return report?.browser?.observations?.pages?.filter(page => page.measurement) || [];
}

function measurementNote(row, previous, priorBrowser, browser) {
  const m = row.measurement;
  const prior = priorBrowser === browser ? previous.find(item =>
    item.path === row.path && item.viewport === row.viewport
  )?.measurement : null;
  const fmt = (name, unit) => {
    const value = m[name];
    const delta = Number.isFinite(value) && Number.isFinite(prior?.[name]) ? value - prior[name] : null;
    return value == null ? "n/a" : value + unit +
      (delta === null ? "" : " (" + (delta >= 0 ? "+" : "") + Number(delta.toFixed(3)) + unit + ")");
  };
  return "- " + row.path + " " + row.viewport + " — LCP " + fmt("lcpMs", " ms") +
    ", CLS " + fmt("cls", "") + ", TTFB " + fmt("ttfbMs", " ms") + ", FCP " + fmt("fcpMs", " ms") +
    ", requests " + m.requests + ", script bytes " + m.jsBytes + ", CSS bytes " + m.cssBytes;
}

export async function exportReports(dir, profile, report, history, backlog) {
  const prior = history.reports().filter(row => row.day < report.day && row.state === "completed").at(-1);
  const found = report.findings;
  const dated = report.day;
  const data = history.reports();
  const top = backlog.slice(0, 3);
  const present = report.browser?.observations?.pages || [];
  const header = [
    "# " + profile.name + " — Daily Growth Intelligence", "",
    dated + " · " + profile.timezone, "",
    "Website audit status **" + report.state + "**. " + found.length + " observations.",
    "", "## Website health and SEO", "",
    "- Root HTTP " + (report.http?.observations?.["/"] ?? "unavailable") +
      ", robots HTTP " + (report.http?.observations?.["/robots.txt"] ?? "unavailable") +
      ", sitemap HTTP " + (report.http?.observations?.["/sitemap.xml"] ?? "unavailable") + ".",
    "- Sitemap offers " + (report.http?.observations?.sitemapPaths ?? "an unknown number of") +
      " configured or discovered paths. Actual index coverage needs Search Console.",
    "- " + present.length + " recorded navigation checks; " +
      present.filter(page => page.status === 200).length + " returned HTTP 200.",
    ...found.map(item => "- " + item.severity + " · " + item.path + " · " + item.code + " — " + item.evidence),
    "", "## Performance", "",
    "Single-sample Chromium lab snapshots. Measurements use reduced motion and block third-party traffic, " +
      "without network throttling. Field INP and Lighthouse TBT are unavailable.",
    ...(prior ? ["Comparisons use " + prior.day + " when the browser version matches."] : []),
    ...measurements(report).map(row => measurementNote(row, measurements(prior),
      prior?.browser?.observations?.browser, report.browser?.observations?.browser)),
    "", "## Engineering, social and content", "",
    "- This deterministic run performs public read tests and updates local evidence. PR and build checks run in GitHub CI.",
    "- The calendar and campaign files provide the draft pipeline. Publication requires exact approval.",
    ...Object.entries(profile.integrations).map(([name, status]) => "- " + name + " · " + status),
    "", "## Pending approvals and growth priorities", "",
    "- Production deployments and public publishing remain approval-gated.",
    ...(top.length ? top.map(task => "- " + task.id + " · " + task.summary) : ["- No outstanding scored development task."]),
    ...report.blockers.map(blocker => "- Blocked · " + blocker),
    "",
  ];

  await atomic(join(dir, "reports", "daily", dated + ".md"), header.join("\n"));
  await atomic(join(dir, "data", dated + ".json"), JSON.stringify(report, null, 2) + "\n");
  await atomic(join(dir, "backlog", "bugs.json"), JSON.stringify(history.findings(), null, 2) + "\n");
  await atomic(join(dir, "backlog", "prioritized.json"), JSON.stringify(backlog, null, 2) + "\n");
  const parsed = new Date(dated + "T12:00:00Z");
  if (parsed.getUTCDay() === 1) {
    const start = new Date(parsed);
    start.setUTCDate(start.getUTCDate() - 7);
    const date = start.toISOString().slice(0, 10);
    await atomic(join(dir, "reports", "weekly", dated + ".md"), periodText(
      profile.name + " — Weekly Growth Review", date + " through the prior Sunday",
      data.filter(item => item.day >= date && item.day < dated)
    ) + "\n## Priorities\n\n" + top.map(task => "- " + task.summary).join("\n") + "\n");
  }
  if (parsed.getUTCDate() === 1) {
    parsed.setUTCDate(0);
    const month = parsed.toISOString().slice(0, 7);
    await atomic(join(dir, "reports", "monthly", month + ".md"), periodText(
      profile.name + " — Monthly Growth Review", month, data.filter(item => item.day.startsWith(month))
    ));
  }
}
