import app from "../.open-next/worker.js";

const json = (body, status) => Response.json(body, {status, headers: {"Cache-Control":"no-store"}});
const validId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

async function inquiry(request, env) {
  if (request.method !== "POST") return json({}, 405);
  if (!env.INQUIRIES || env.BLEN_DIRECT_INQUIRIES !== "1") return json({}, 503);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return json({}, 403);
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) return json({}, 415);
  if (Number(request.headers.get("Content-Length")) > 10000) return json({}, 413);
  const reader = request.body?.getReader();
  if (!reader) return json({}, 400);
  const decoder = new TextDecoder();
  let raw = "", size = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 10000) { await reader.cancel(); return json({}, 413); }
    raw += decoder.decode(value, {stream:true});
  }
  let data;
  try { data = JSON.parse(raw + decoder.decode()); } catch { return json({}, 400); }
  if (!data || typeof data !== "object") return json({}, 400);
  const {reference, locale, topic, name, email, message, website} = data;
  if (website || typeof reference !== "string" || !validId.test(reference) || !["ro","en"].includes(locale) ||
      !["audit","implementation"].includes(topic) || typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof email !== "string" || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof message !== "string" || message.trim().length < 10 || message.length > 1200) return json({}, 400);
  const values = [reference, locale, topic, name.trim(), email.trim(), message.trim()];
  const match = env.INQUIRIES.prepare("SELECT reference FROM inquiries WHERE reference=? AND locale=? AND topic=? AND name=? AND reply_email=? AND message=?").bind(...values);
  if (await match.first()) return json({reference}, 200);
  const hour = Math.floor(Date.now() / 3600000);
  const input = new TextEncoder().encode(hour + "|" + (request.headers.get("CF-Connecting-IP") || "local"));
  const bucket = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", input)), byte => byte.toString(16).padStart(2,"0")).join("");
  const db = env.INQUIRIES;
  const result = await db.batch([
    db.prepare("DELETE FROM inquiry_limits WHERE expires <= ?").bind(hour),
    db.prepare("INSERT INTO inquiry_limits VALUES (?, ?, 1) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1").bind(bucket, hour+1),
    db.prepare("INSERT INTO inquiries(reference,locale,topic,name,reply_email,message) SELECT ?,?,?,?,?,? WHERE (SELECT attempts FROM inquiry_limits WHERE bucket=?) <= 5 ON CONFLICT(reference) DO NOTHING").bind(...values,bucket),
    match
  ]);
  if (result[3].results.length) return json({reference}, 201);
  return json({}, 429);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/inquiries") {
      try { return await inquiry(request, env); } catch { return json({}, 503); }
    }

    const publicHost = env.BLEN_INDEXING_ENABLED === "1" && url.origin === env.BLEN_SITE_URL;
    if (!publicHost && url.pathname === "/sitemap.xml") {
      return new Response(null, {status:404, headers:{"X-Robots-Tag":"noindex"}});
    }
    if (!publicHost && url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", {
        headers:{"Content-Type":"text/plain; charset=utf-8", "X-Robots-Tag":"noindex"}
      });
    }
    const response = await app.fetch(request, env, ctx);
    if (publicHost) return response;

    const guarded = new Response(response.body, response);
    guarded.headers.set("X-Robots-Tag", "noindex, nofollow");
    return guarded;
  }
};
