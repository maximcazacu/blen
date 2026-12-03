
import { AxeBuilder } from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const viewports = [
  { id: "desktop", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { id: "mobile", viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
];
const safePath = /^\/[a-zA-Z0-9/_-]*$/;
const resourceTypes = new Set(["script", "stylesheet", "image", "font", "document"]);

function observePerformance() {
  window.growthPerformance = { lcpMs: null, cls: 0 };
  new PerformanceObserver(list => {
    const last = list.getEntries().at(-1);
    if (last) window.growthPerformance.lcpMs = Math.round(last.startTime);
  }).observe({ type: "largest-contentful-paint", buffered: true });
  let first = 0;
  let last = 0;
  let score = 0;
  new PerformanceObserver(list => {
    for (const shift of list.getEntries()) {
      if (shift.hadRecentInput) continue;
      if (last && shift.startTime - last < 1000 && shift.startTime - first < 5000) {
        score += shift.value;
      } else {
        first = shift.startTime;
        score = shift.value;
      }
      last = shift.startTime;
      window.growthPerformance.cls = Math.max(window.growthPerformance.cls, score);
    }
  }).observe({ type: "layout-shift", buffered: true });
}

function collectPage() {
  const query = value => document.querySelector(value);
  const meta = name => query('meta[name="' + name + '"]')?.content?.trim() || "";
  const headings = [...document.querySelectorAll("main h1")];
  const timing = performance.getEntriesByType("navigation")[0];
  const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
  const resources = performance.getEntriesByType("resource");
  return {
    title: document.title.trim(), description: meta("description"), robots: meta("robots"),
    canonical: query('link[rel="canonical"]')?.href || "",
    language: document.documentElement.lang,
    alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')]
      .map(link => [link.hreflang, link.href]),
    openGraph: ["title", "description", "image"].every(key => query('meta[property="og:' + key + '"]')?.content),
    h1: headings.length, h1Visible: headings.some(heading => heading.getBoundingClientRect().height > 0),
    links: [...document.querySelectorAll("a[href]")].map(anchor => [anchor.href, anchor.getAttribute("href")]),
    imagesBroken: [...document.images].filter(image => image.complete && image.currentSrc && !image.naturalWidth &&
      new URL(image.currentSrc, location.href).origin === location.origin).length,
    overflowPx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    measurement: {
      ...window.growthPerformance, ttfbMs: timing ? Math.round(timing.responseStart - timing.startTime) : null,
      fcpMs: fcp === undefined ? null : Math.round(fcp), requests: resources.length,
      jsBytes: resources.filter(resource => resource.initiatorType === "script").reduce((n, r) => n + r.transferSize, 0),
      cssBytes: resources.filter(resource => resource.name.includes(".css")).reduce((n, r) => n + r.transferSize, 0),
    },
  };
}

function evaluateMarkup(page, profile, path, headers, issue) {
  if (!page.title || !page.description || page.h1 !== 1 || !page.h1Visible) {
    issue("page-semantics", "P2", "Expected a title, description and one visible main H1; H1 count " + page.h1);
  }
  if (page.imagesBroken) issue("broken-images", "P2", page.imagesBroken + " same-origin image(s) failed to decode");
  if (page.overflowPx > 2) issue("horizontal-overflow", "P2", page.overflowPx + " px beyond viewport");
  if (!profile.publicPaths.includes(path) || !profile.indexing) return;
  if (page.canonical !== profile.site + path) issue("canonical", "P1", "Canonical does not match the public URL");
  if (/\bnoindex\b/i.test(page.robots + " " + (headers["x-robots-tag"] || ""))) {
    issue("noindex", "P1", "Indexable path rendered a noindex directive");
  }
  const localized = path.match(/^\/(en|ro)(\/.*|$)/);
  if (localized) {
    const [, locale, suffix] = localized;
    if (page.language.toLowerCase().split("-")[0] !== locale) issue("language", "P2", "HTML language and URL locale differ");
    const alternates = new Map(page.alternates);
    for (const [label, target] of [["ro", "ro"], ["en", "en"], ["x-default", "ro"]]) {
      if (alternates.get(label) !== profile.site + "/" + target + suffix) {
        issue("hreflang", "P2", "Missing or inconsistent localized alternate links");
        break;
      }
    }
  }
  if (!page.openGraph) issue("open-graph", "P3", "Incomplete public Open Graph metadata");
}

export async function auditBrowser(profile, limits, seedPaths, artifactDir) {
  const findings = [];
  const inspected = [];
  const observations = { pages: [], browser: "", field: null, blockedThirdParty: true, navigation: "direct" };
  const discover = new Set();
  const options = process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {};
  const browser = await chromium.launch(options);
  let browserStatus = "completed";
  observations.browser = browser.version();
  if (artifactDir) await mkdir(artifactDir, { recursive: true });

  async function runPage(device, path, linkOnly = false) {
    const { id, ...deviceOptions } = device;
    const context = await browser.newContext({ ...deviceOptions, serviceWorkers: "block", reducedMotion: "reduce" });
    try {
      await context.route("**/*", route => {
        const request = route.request();
        const url = new URL(request.url());
        if (!["GET", "HEAD"].includes(request.method())) return route.abort();
        if (["data:", "blob:"].includes(url.protocol)) return route.continue();
        if (url.origin !== profile.site || /^\/api(?:\/|$)/.test(url.pathname)) return route.abort();
        return route.continue();
      });
      await context.addInitScript(observePerformance);
      const page = await context.newPage();
      const issue = (code, severity, evidence) => findings.push({
        stage: "browser", code: id + "-" + code, path, severity, evidence,
      });
      const statuses = new Set();
      let consoleErrors = 0;
      let pageErrors = 0;
      page.on("pageerror", () => pageErrors++);
      page.on("console", message => { if (message.type() === "error") consoleErrors++; });
      page.on("response", response => {
        const url = new URL(response.url());
        const kind = response.request().resourceType();
        if (kind !== "document" && url.origin === profile.site && resourceTypes.has(kind) && response.status() >= 400) {
          statuses.add(kind + " HTTP " + response.status());
        }
      });
      page.on("requestfailed", request => {
        const url = new URL(request.url());
        const kind = request.resourceType();
        if (kind !== "document" && url.origin === profile.site && resourceTypes.has(kind) &&
            !request.failure()?.errorText.includes("ERR_ABORTED")) statuses.add(kind + " request failed");
      });
      let response = null;
      for (let attempt = 0; attempt <= limits.retries; attempt++) {
        try {
          response = await page.goto(profile.site + path, { timeout: limits.timeoutMs, waitUntil: "domcontentloaded" });
          if (response && response.status() < 500) break;
        } catch {
          response = null;
        }
      }
      const observation = { path, viewport: id, status: response?.status() ?? null, linkOnly };
      observations.pages.push(observation);
      if (response?.status() !== 200) {
        issue(linkOnly ? "broken-link" : "navigation", profile.keyPages.includes(path) ? "P1" : "P2",
          response ? "Navigation returned HTTP " + response.status() : "Browser navigation did not complete after bounded retry");
        if (!response) browserStatus = "failed";
        return;
      }
      if (new URL(page.url()).origin !== profile.site) return;
      if (new URL(page.url()).pathname !== path && profile.publicPaths.includes(path)) {
        issue("redirect", "P1", "Canonical page redirected to another path");
        return;
      }
      if (!linkOnly) {
        const keyPage = profile.keyPages.includes(path);
        await page.locator("main h1").first().waitFor({ timeout: 6500 }).catch(() => undefined);
        if (keyPage) {
          await page.waitForLoadState("load", { timeout: 6500 }).catch(() => undefined);
          await page.waitForTimeout(1000);
        }
        const data = await page.evaluate(collectPage);
        evaluateMarkup(data, profile, path, response.headers(), issue);
        if (profile.inquiryPaths.includes(path)) {
          const form = page.locator("main form").filter({ has: page.locator('textarea') }).first();
          if (!await form.count() || !await form.isVisible() ||
              !(await form.locator('button[type="submit"],input[type="submit"]').count())) {
            issue("inquiry-form", "P1", "Expected a visible inquiry form with a message field and submit control");
          }
        }
        if (id === "desktop") {
          for (const [value, raw] of data.links) {
            const url = new URL(value);
            if (url.origin !== profile.site || !safePath.test(url.pathname) ||
                /^\/(?:api|(?:ro|en)\/(?:admin|checkout|auth))(?:\/|$)/.test(url.pathname)) continue;
            if (!url.search && !seedPaths.includes(url.pathname) && url.pathname !== "/") discover.add(url.pathname);
            if (raw?.startsWith("#") && raw.length > 1 && !await page.evaluate(hash => {
              try { return Boolean(document.getElementById(decodeURIComponent(hash.slice(1)))); }
              catch { return false; }
            }, raw)) issue("broken-anchor", "P2", "Same-page anchor has no target");
          }
        }
        if (keyPage) {
          observation.measurement = data.measurement;
          try {
            const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
            for (const violation of result.violations) {
              issue("axe-" + violation.id, "P2", violation.id + " at " + violation.nodes.length + " node(s)");
            }
          } catch {
            browserStatus = "failed";
            issue("axe-incomplete", "P3", "Automated accessibility scan could not complete");
          }
          if (artifactDir && path === profile.keyPages[0]) {
            await page.screenshot({ path: join(artifactDir, id + ".png"), timeout: 8000, animations: "disabled" });
          }
        }
        if (id === "mobile" && profile.mobileMenu?.paths.includes(path)) {
          const menu = page.locator('button[aria-controls="' + profile.mobileMenu.controls + '"]');
          try {
            await menu.click({ timeout: 5000 });
            await expect(menu).toHaveAttribute("aria-expanded", "true", { timeout: 3000 });
            await menu.press("Escape");
            await expect(menu).toHaveAttribute("aria-expanded", "false", { timeout: 3000 });
          } catch {
            issue("mobile-navigation", "P1", "Mobile navigation did not open or close by keyboard as expected");
          }
        }
        if (consoleErrors) issue("console", "P3", consoleErrors + " browser console error(s); blocked external requests may contribute");
        if (pageErrors) issue("page-error", "P2", pageErrors + " uncaught browser exception(s)");
        if (statuses.size) issue("resource", "P2", Array.from(statuses).sort().join(", ").slice(0, 250));
      }
      inspected.push(path);
    } finally {
      await context.close();
    }
  }

  async function batch(device, paths, linkOnly = false) {
    for (let i = 0; i < paths.length; i += limits.parallelPages) {
      const results = await Promise.allSettled(paths.slice(i, i + limits.parallelPages)
        .map(path => runPage(device, path, linkOnly)));
      if (results.some(result => result.status === "rejected")) browserStatus = "failed";
    }
  }

  try {
    await batch(viewports[0], seedPaths.slice(0, limits.maxPages));
    const remaining = Math.max(0, limits.maxPages - seedPaths.length);
    await batch(viewports[0], Array.from(discover).sort().slice(0, remaining), true);
    await batch(viewports[1], profile.keyPages);
    observations.linkLimitReached = seedPaths.length + discover.size > limits.maxPages;
    observations.pages.sort((a, b) => a.viewport.localeCompare(b.viewport) || a.path.localeCompare(b.path));
    return { status: browserStatus, findings, inspected: browserStatus === "completed" ? inspected : [], observations };
  } finally {
    await browser.close();
  }
}
