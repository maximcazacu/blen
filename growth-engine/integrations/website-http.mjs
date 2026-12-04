
import { setTimeout as pause } from "node:timers/promises";

function finding(code, path, severity, evidence) {
  return { stage: "http", code, path, severity, evidence };
}

export async function getPublic(site, path, limits) {
  for (let attempt = 0; attempt <= limits.retries; attempt++) {
    try {
      const response = await fetch(new URL(path, site), {
        method: "GET", redirect: "manual", signal: AbortSignal.timeout(limits.timeoutMs),
        headers: { "user-agent": "GrowthEngine/1.0 public website health check" },
      });
      if (response.status < 500 || attempt === limits.retries) return response;
      await response.body?.cancel();
    } catch (error) {
      if (attempt === limits.retries) throw error;
    }
    await pause(500 * (attempt + 1));
  }
}

function sameOriginPath(value, site) {
  const url = new URL(value, site);
  return url.origin === site && !url.search && !url.hash && /^\/[a-zA-Z0-9/_-]*$/.test(url.pathname)
    ? url.pathname
    : null;
}

export function sitemapPaths(xml, site) {
  const paths = [];
  const invalid = [];
  for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)) {
    const value = match[1].replace(/&amp;/g, "&");
    try {
      const path = sameOriginPath(new URL(value).href, site);
      if (path) paths.push(path);
      else invalid.push("Noncanonical or external URL");
    } catch {
      invalid.push("Invalid absolute URL");
    }
  }
  return { paths, invalid, urlset: /<urlset(?:\s|>)/i.test(xml) };
}

export async function auditHttp(profile, limits) {
  const findings = [];
  const inspected = [];
  const paths = new Set([...profile.publicPaths, ...profile.extraPages, ...profile.keyPages]);
  const observations = {};
  async function check(path, validate) {
    try {
      const response = await getPublic(profile.site, path, limits);
      observations[path] = response.status;
      try {
        await validate(response);
        inspected.push(path);
      } finally {
        if (!response.bodyUsed) await response.body?.cancel();
      }
    } catch {
      observations[path] = null;
      findings.push(finding("transport", path, path === "/" ? "P0" : "P1",
        "No readable HTTP response after bounded retry. Verify from a second network."));
    }
  }

  await Promise.all([
    check("/", async response => {
      if (response.status >= 400) {
        findings.push(finding("root-status", "/", "P0", "HTTP " + response.status));
      } else if (profile.startRedirect && (
        ![301, 308].includes(response.status) ||
        sameOriginPath(response.headers.get("location") || "", profile.site) !== profile.startRedirect
      )) {
        findings.push(finding("root-redirect", "/", "P1",
          "Expected a permanent same-origin redirect to " + profile.startRedirect));
      }
    }),
    check("/robots.txt", async response => {
      if (response.status !== 200) {
        findings.push(finding("robots-status", "/robots.txt", "P1", "HTTP " + response.status));
        return;
      }
      const text = await response.text();
      if (profile.indexing && (
        /^disallow:\s*\/\s*$/im.test(text) ||
        !text.split(/\r?\n/).some(line => line.trim().toLowerCase() ===
          ("sitemap: " + profile.site + "/sitemap.xml").toLowerCase())
      )) findings.push(finding("robots-indexing", "/robots.txt", "P1",
        "Expected crawl eligibility and a canonical sitemap declaration"));
    }),
    check("/sitemap.xml", async response => {
      if (!profile.indexing) return;
      if (response.status !== 200) {
        findings.push(finding("sitemap-status", "/sitemap.xml", "P1", "HTTP " + response.status));
        return;
      }
      const content = await response.text();
      const sitemap = sitemapPaths(content, profile.site);
      const unique = new Set(sitemap.paths);
      observations.sitemapPaths = unique.size;
      if (!sitemap.urlset || !unique.size || sitemap.paths.length !== unique.size || sitemap.invalid.length) {
        findings.push(finding("sitemap-format", "/sitemap.xml", "P1",
          "Expected a URL set with unique absolute URLs on the canonical origin"));
      }
      for (const expected of profile.publicPaths) {
        if (unique.has(expected)) continue;
        findings.push(finding("sitemap-missing-" + profile.publicPaths.indexOf(expected),
          "/sitemap.xml", "P2", "Configured public path missing: " + expected));
      }
      // The profile defines which sitemap routes can be browsed. Unknown entries require review.
      const unknown = Array.from(unique).filter(path => !paths.has(path));
      observations.unreviewedSitemapPaths = unknown.length;
      if (unknown.length) findings.push(finding("sitemap-inventory", "/sitemap.xml", "P2",
        unknown.length + " URL(s) in sitemap are outside the approved profile inventory"));
    }),
  ]);

  return { findings, inspected, observations, paths: Array.from(paths),
    available: typeof observations["/"] === "number" && observations["/"] < 400 };
}
