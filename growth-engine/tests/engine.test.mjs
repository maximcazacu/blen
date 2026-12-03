
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createServer } from "node:http";
import { clientDay, campaignUrl, routeSignal, loadConfig, readJson } from "../orchestration/model.mjs";
import { openHistory } from "../orchestration/store.mjs";
import { auditHttp, sitemapPaths } from "../integrations/website-http.mjs";

test("the Romanian date changes at the correct winter and summer UTC instants", () => {
  assert.equal(clientDay("Europe/Bucharest", new Date("2026-12-03T22:00:00Z")), "2026-12-04");
  assert.equal(clientDay("Europe/Bucharest", new Date("2026-07-12T21:00:00Z")), "2026-07-13");
});

test("campaign attribution stays on the configured origin and rejects cross-origin paths", async () => {
  const { profile } = await loadConfig("blen");
  const [campaign] = await readJson("../campaigns/index.json");
  const item = { id: "my-content", platform: "linkedin" };
  const url = new URL(campaignUrl(profile.site, campaign, item));
  assert.equal(url.origin, profile.site);
  assert.equal(url.searchParams.get("utm_campaign"), campaign.id);
  assert.equal(url.searchParams.get("utm_content"), item.id);
  assert.throws(() => campaignUrl(profile.site, { ...campaign, landingPath: "//unsafe.example" }, item));
});

test("run claims serialize across connections and days, recover stale leases and deduplicate days", async () => {
  const directory = await mkdtemp(join(tmpdir(), "growth-test-"));
  const file = join(directory, "history.sqlite");
  const a = openHistory(file);
  const b = openHistory(file);
  try {
    const day = "2026-12-03";
    const next = "2026-12-04";
    const first = a.claim(day, 100000);
    assert.equal(first.state, "pending");
    assert.equal(b.claim(day, 100001).state, "running");
    assert.equal(b.claim(next, 100002).state, "running");
    const replacement = b.claim(day, 1300001);
    assert.equal(replacement.state, "pending");
    assert.throws(() => a.finish(day, first.token, { state: "completed" }, [], {}), /lease/);
    const defect = { stage: "browser", path: "/ro", code: "headline", severity: "P2", evidence: "Missing heading" };
    b.finish(day, replacement.token, { state: "completed", day }, [defect, defect], { browser: ["/ro"] });
    assert.equal(a.claim(day, 1400000).state, "skipped");
    assert.equal(a.findings()[0].occurrences, 1);
    const following = a.claim(next, 1400000);
    a.finish(next, following.token, { state: "failed", day: next }, [], {});
    assert.equal(a.findings()[0].status, "open");
    const retry = b.claim(next, 1400001);
    b.finish(next, retry.token, { state: "completed", day: next }, [], { browser: ["/ro"] });
    assert.equal(b.findings()[0].status, "verification_required");
  } finally {
    a.close();
    b.close();
    await rm(directory, { recursive: true, force: true });
  }
});

test("verified campaign signals create one task and duplicates leave the original intact", () => {
  const raw = { id: "signal-a", campaignId: "campaign-a", date: "2026-12-03", source: "metricool",
    evidenceRef: "approved-aggregate-1", confidence: "verified", kind: "engagement", observation: "Saves increased" };
  const campaigns = new Set([raw.campaignId]);
  const history = openHistory(":memory:");
  try {
    const result = routeSignal(raw, campaigns);
    assert.equal(result.skill, "content-studio");
    const tentative = { ...raw, id: "signal-b", confidence: "tentative" };
    assert.equal(routeSignal(tentative, campaigns), null);
    assert.throws(() => routeSignal(raw, new Set()), /Unknown campaign/);
    history.addSignal(raw, result);
    history.addSignal(raw, result);
    assert.throws(() => history.addSignal({ ...raw, observation: "Different evidence" }, result), /already exists/);
    assert.deepEqual(history.tasks(), [result]);
  } finally {
    history.close();
  }
});

test("HTTP intake retries transient failures and never follows an external sitemap URL", async () => {
  let tries = 0;
  let site;
  const methods = new Set();
  const server = createServer((request, response) => {
    methods.add(request.method);
    const path = request.url;
    if (path === "/" && tries++ === 0) response.writeHead(503).end("Retry");
    else if (path === "/") response.writeHead(308, { location: "/ro" }).end();
    else if (path === "/robots.txt") response.end("Sitemap: " + site + "/sitemap.xml\n");
    else response.end('<urlset><url><loc>' + site + '/ro</loc></url>' +
      '<url><loc>https://unrelated.example/ro</loc></url></urlset>');
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  site = "http://127.0.0.1:" + server.address().port;
  try {
    const result = await auditHttp({ site, startRedirect: "/ro", indexing: true,
      publicPaths: ["/ro"], extraPages: [], keyPages: ["/ro"] }, { retries: 1, timeoutMs: 2000 });
    assert.equal(tries, 2);
    assert.deepEqual(Array.from(methods), ["GET"]);
    assert.equal(result.observations.sitemapPaths, 1);
    assert.deepEqual(result.paths, ["/ro"]);
    assert.equal(result.findings[0].code, "sitemap-format");
    assert.equal(sitemapPaths("<xml></xml>", site).urlset, false);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
