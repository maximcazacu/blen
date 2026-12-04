import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { chromium, expect } from "@playwright/test";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

const output = resolve(".pages-dist");
const workerDir = resolve(output, "_worker.js");
const { exclude } = JSON.parse(await readFile(resolve(output, "_routes.json"), "utf8"));
const config = JSON.parse(await readFile("wrangler.bundle.jsonc", "utf8"));
const contentTypes = {
  ".css": "text/css", ".js": "application/javascript", ".png": "image/png",
  ".svg": "image/svg+xml", ".ttf": "font/ttf", ".woff2": "font/woff2",
};

function isAsset(pathname) {
  return exclude.some(pattern => pattern.endsWith("/*")
    ? pathname.startsWith(pattern.slice(0, -1))
    : pathname === pattern);
}

async function serveAsset(pathname, response) {
  const filename = resolve(output, "." + pathname);
  const child = relative(output, filename);
  if (!child || isAbsolute(child) || child === ".." || child.startsWith(".." + sep)) {
    response.writeHead(404).end();
    return;
  }
  const asset = await readFile(filename);
  response.writeHead(200, {
    "Content-Type": contentTypes[extname(filename)] || "application/octet-stream",
  }).end(asset);
}

const simulator = new Miniflare(convertV4MiniflareOptions({
  host: "127.0.0.1",
  port: 0,
  modulesRoot: workerDir,
  modules: ["index.js", "application.mjs"].map(name => ({
    type: "ESModule", path: resolve(workerDir, name),
  })),
  compatibilityDate: config.compatibility_date,
  compatibilityFlags: config.compatibility_flags,
  assets: { ...config.assets, runWorkerFirst: true },
  bindings: {
    BLEN_DIRECT_INQUIRIES: "1",
    BLEN_SITE_URL: "https://blen.ro",
    BLEN_INDEXING_ENABLED: "1",
  },
  d1Databases: { INQUIRIES: "synthetic-inquiries-smoke" },
  d1Persist: false,
}));

let server;
let browser;
try {
  const database = await simulator.getD1Database("INQUIRIES");
  const schema = await readFile("cloudflare/inquiries.sql", "utf8");
  await database.batch(schema.split(";").map(statement => statement.trim())
    .filter(Boolean).map(statement => database.prepare(statement)));
  const worker = await simulator.getWorker();

  // Replay the Pages route split for this browser test. The browser and Worker bind only to loopback.
  server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, origin);
      const pathname = decodeURIComponent(url.pathname);
      if (request.method === "GET" && isAsset(pathname)) {
        await serveAsset(pathname, response);
        return;
      }

      const isContact = request.method === "GET" && pathname === "/ro/contact";
      const isInquiry = request.method === "POST" && pathname === "/api/inquiries";
      if (url.origin !== origin || (!isContact && !isInquiry)) {
        response.writeHead(404).end();
        return;
      }

      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const result = await worker.fetch(url, {
        method: request.method, headers: request.headers,
        ...(chunks.length ? { body: Buffer.concat(chunks) } : {}),
      });
      response.writeHead(result.status, Object.fromEntries(result.headers));
      if (result.body) await pipeline(result.body, response);
      else response.end();
    } catch (error) {
      if (!response.headersSent) response.writeHead(error.code === "ENOENT" ? 404 : 502);
      response.end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;

  const channel = process.env.PLAYWRIGHT_CHANNEL;
  browser = await chromium.launch(channel ? { channel } : {});
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block",
  });
  await context.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    const allowed = url.origin === origin && (request.method() === "GET" ||
      (request.method() === "POST" && url.pathname === "/api/inquiries"));
    return allowed ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const landing = await page.goto(origin + "/ro/contact", { waitUntil: "load", timeout: 15000 });
  assert.equal(landing.status(), 200);
  assert.match(landing.headers()["x-robots-tag"], /noindex/);
  const menu = page.getByRole("button", { name: "Meniu", exact: true });
  await expect(async () => {
    await menu.click({ timeout: 1500 });
    await expect(menu).toHaveAttribute("aria-expanded", "true", { timeout: 750 });
  }).toPass({ timeout: 6500 });
  await menu.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  const form = page.locator("main form").filter({ has: page.locator("textarea") }).first();
  await form.locator('[name="name"]').fill("Test sintetic");
  await form.locator('[name="email"]').fill("test@example.invalid");
  await form.locator('[name="message"]').fill("Acesta este un test local cu date fictive.");
  const [submitted] = await Promise.all([
    page.waitForResponse(item => item.url() === origin + "/api/inquiries", { timeout: 10000 }),
    form.getByRole("button", { name: "Trimite cererea", exact: true }).click(),
  ]);
  assert.equal(submitted.status(), 201);
  const { reference } = await submitted.json();
  assert.match(reference, /^[a-f0-9-]{36}$/);
  await expect(page.getByText(reference, { exact: true })).toBeVisible();
  const row = await database.prepare("SELECT COUNT(*) AS count FROM inquiries WHERE reference=?")
    .bind(reference).first();
  assert.equal(row.count, 1);
  console.log("Packaged mobile inquiry passed: HTTP 201, visible receipt, one ephemeral D1 row.");
} finally {
  await browser?.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  await simulator.dispose();
}
