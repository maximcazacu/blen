import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { campaignSchema, campaignUrl, clientDay, contentSchema, loadConfig, readJson } from "../orchestration/model.mjs";
import { getPublic } from "../integrations/website-http.mjs";

const socialChannels = new Set(["linkedin", "instagram", "facebook", "tiktok", "youtube"]);
const { profile, settings } = await loadConfig("blen");
const campaigns = (await readJson("../campaigns/index.json")).map(record => campaignSchema.parse(record));
const calendar = (await readJson("../content/calendar.json")).map(record => contentSchema.parse(record));
const byCampaign = new Map(campaigns.map(campaign => [campaign.id, campaign]));
const tagged = calendar.filter(item => socialChannels.has(item.platform)).map(item => {
  const campaign = byCampaign.get(item.campaignId);
  if (!campaign || !profile.publicPaths.includes(campaign.landingPath)) throw new Error("Unverified campaign landing path");
  return { id: item.id, campaignId: campaign.id, url: new URL(campaignUrl(profile.site, campaign, item)) };
});

const checks = [];
for (const item of tagged) {
  let status = null;
  try {
    const response = await getPublic(profile.site, item.url.pathname + item.url.search, settings.limits);
    status = response.status;
    await response.body?.cancel();
  } catch {
    // Keep an explicit unavailable observation and continue remaining campaigns.
  }
  checks.push({ id: item.id, campaignId: item.campaignId, status });
}

const mobile = [];
let browser;
try {
  const options = process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {};
  browser = await chromium.launch(options);
  for (const campaign of campaigns) {
    const taggedLanding = tagged.find(item => item.campaignId === campaign.id);
    if (!taggedLanding) continue;
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block",
    });
    const check = { id: campaign.id, status: null, tagged: false, canonical: false, fits: false,
      contact: null, form: false };
    try {
      await context.route("**/*", route => {
        const request = route.request();
        const url = new URL(request.url());
        return request.method() === "GET" && url.origin === profile.site && !/^\/api(?:\/|$)/.test(url.pathname)
          ? route.continue()
          : route.abort();
      });
      const page = await context.newPage();
      const response = await page.goto(taggedLanding.url.href, { waitUntil: "domcontentloaded" });
      check.status = response?.status() ?? null;
      check.tagged = page.url() === taggedLanding.url.href;
      await page.locator("main h1").waitFor({ timeout: 8000 });
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      check.canonical = canonical === profile.site + campaign.landingPath;
      check.fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2);

      if (!profile.inquiryPaths.includes(campaign.landingPath)) {
        const cta = page.locator('main a.button-primary[href^="/ro/contact?"], main a.button-primary[href^="/en/contact?"]').first();
        await cta.waitFor({ timeout: 8000 });
        const target = new URL(await cta.getAttribute("href"), profile.site);
        if (target.origin !== profile.site || !profile.inquiryPaths.includes(target.pathname)) {
          throw new Error("Unexpected primary inquiry destination");
        }
        await cta.click();
        await page.waitForURL(target.href, { timeout: 10000 });
      }
      check.contact = new URL(page.url()).pathname;
      const form = page.locator("main form").filter({ has: page.locator("textarea") }).first();
      await form.waitFor({ timeout: 7000 });
      check.form = await form.locator('button[type="submit"],input[type="submit"]').first().isVisible();
    } catch {
      check.blocked = "One or more mobile navigation checks did not complete";
    } finally {
      mobile.push(check);
      await context.close();
    }
  }
} catch {
  mobile.push({ blocked: "Browser preflight could not complete" });
} finally {
  await browser?.close();
}

const complete = tagged.length > 0 && checks.every(item => item.status === 200) && mobile.length > 0 &&
  mobile.every(item => item.status === 200 && item.tagged && item.canonical && item.fits && item.form);
const report = { client: profile.id, date: clientDay(profile.timezone), complete, checks, mobile };
const out = join(".growth-state", profile.id, "campaign-preflight");
await mkdir(out, { recursive: true });
await writeFile(join(out, report.date + ".json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ complete, taggedUrls: checks.length, mobile, reportDir: out }));
if (!complete) process.exitCode = 1;
