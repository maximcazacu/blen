
import { readFile } from "node:fs/promises";
import { z } from "zod";

export const state = z.enum([
  "pending", "running", "blocked", "completed", "failed", "approval_required", "skipped",
]);
export const severity = z.enum(["P0", "P1", "P2", "P3"]);
export const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/);
const token = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,99}$/);
const path = z.string().regex(/^\/(?!\/)[a-zA-Z0-9/_-]*$/);
const day = z.iso.date();
const origin = z.string().refine(value => {
  try {
    const url = new URL(value);
    return url.origin === value && (
      url.protocol === "https:" || ["localhost", "127.0.0.1"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}, "Use a canonical HTTPS origin or an HTTP loopback origin");

const connections = z.enum(["verified", "blocked", "disabled"]);
export const profileSchema = z.strictObject({
  id: slug, name: z.string().min(1), site: origin,
  repository: z.string().regex(/^[\w.-]+\/[\w.-]+$/), productionBranch: z.string().min(1),
  timezone: z.string().refine(value => {
    try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
    catch { return false; }
  }),
  language: z.string().min(2), market: z.string().min(2), startRedirect: path.nullable(),
  publicPaths: z.array(path).min(1), keyPages: z.array(path).min(1),
  extraPages: z.array(path), inquiryPaths: z.array(path), indexing: z.boolean(),
  mobileMenu: z.strictObject({ controls: slug, paths: z.array(path).min(1) }).optional(),
  integrations: z.strictObject({
    github: connections, searchConsole: connections, ga4: connections,
    metricool: connections, fieldPerformance: connections,
  }),
});
const settings = z.strictObject({
  limits: z.strictObject({
    timeoutMs: z.number().int().min(1000).max(30000),
    retries: z.number().int().min(0).max(2),
    maxPages: z.number().int().min(1).max(150),
    parallelPages: z.number().int().min(1).max(5),
  }),
  schedule: z.strictObject({
    time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
    weeklyDay: z.literal("Monday"), monthlyDay: z.literal(1),
  }),
  gates: z.strictObject({
    productionDeployment: z.literal("approval_required"),
    publication: z.literal("approval_required"),
    sensitive: z.literal("approval_required"),
  }),
});

export const findingSchema = z.strictObject({
  stage: z.enum(["http", "browser"]), code: token, path,
  severity, evidence: z.string().min(1).max(260),
});

const impact = z.number().int().min(1).max(5);
export const taskSchema = z.strictObject({
  id: slug, skill: slug, campaignId: slug.optional(), signalId: slug.optional(),
  summary: z.string().min(1), state,
  business: impact, technical: impact, customer: impact, evidence: impact, effort: impact, risk: impact,
}).refine(value => !value.signalId || Boolean(value.campaignId),
  "A signal-linked task needs a campaign identifier");

export const signalSchema = z.strictObject({
  id: slug, campaignId: slug, date: day,
  source: z.enum(["search-console", "ga4", "metricool", "manual-evidence"]),
  evidenceRef: z.string().min(1), confidence: z.enum(["tentative", "verified"]),
  kind: z.enum(["search", "engagement", "conversion", "landing-gap"]),
  observation: z.string().min(1).max(400),
});

const channel = z.enum(["linkedin", "instagram", "facebook", "tiktok", "youtube", "website", "newsletter"]);
export const campaignSchema = z.strictObject({
  id: slug, objective: z.string().min(1), audience: z.string().min(1), problem: z.string().min(1),
  service: z.string().min(1), message: z.string().min(1), evidence: z.array(z.string().min(1)).min(1),
  landingPath: path, cta: z.string().min(1), metrics: z.array(z.string().min(1)).min(1),
  status: z.enum(["draft", "approved", "scheduled", "published"]),
  approvalRef: z.string().min(1).optional(),
  schedule: z.array(z.strictObject({ date: day, platform: channel, contentId: slug })),
  assets: z.array(z.string()), performance: z.array(z.strictObject({
    date: day, metric: token, value: z.number().nonnegative(), evidenceRef: z.string().min(1),
  })),
}).refine(record => record.status === "draft" || Boolean(record.approvalRef),
  "Approval evidence is required after draft");
export const contentSchema = z.strictObject({
  id: slug, campaignId: slug, date: day, platform: channel,
  pillar: z.enum(["education", "demo", "business", "research", "brand"]),
  topic: z.string().min(1), format: z.string().min(1), asset: z.string().min(1),
  draftRef: z.string().min(1).nullable(), slot: z.string().min(1).nullable(),
  status: z.literal("draft"),
});

export async function readJson(relativePath) {
  return JSON.parse(await readFile(new URL(relativePath, import.meta.url), "utf8"));
}

export async function loadConfig(id) {
  const profile = profileSchema.parse(await readJson("../config/" + slug.parse(id) + ".json"));
  if (profile.id !== id && id !== "client-template") throw new Error("Profile id does not match the filename");
  return { profile, settings: settings.parse(await readJson("../config/defaults.json")) };
}

export function clientDay(timezone, instant = new Date()) {
  const fields = Object.fromEntries(new Intl.DateTimeFormat("en", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(instant).map(({ type, value }) => [type, value]));
  return [fields.year, fields.month, fields.day].join("-");
}

export function priority(task) {
  return task.business * 3 + task.technical * 2 + task.customer * 2 +
    task.evidence * 2 - task.effort - task.risk * 2;
}

export function campaignUrl(site, campaign, content) {
  const url = new URL(path.parse(campaign.landingPath), origin.parse(site));
  for (const [key, value] of Object.entries({
    utm_source: channel.parse(content.platform), utm_medium: "organic_social",
    utm_campaign: slug.parse(campaign.id), utm_content: slug.parse(content.id),
  })) url.searchParams.set(key, value);
  return url.href;
}

export function routeSignal(raw, campaignIds) {
  const signal = signalSchema.parse(raw);
  if (!campaignIds.has(signal.campaignId)) throw new Error("Unknown campaign");
  if (signal.confidence !== "verified") return null;
  const target = {
    search: ["technical-seo", "Revalidate the query-to-page mapping"],
    engagement: ["content-studio", "Test a follow-up topic using the verified engagement signal"],
    conversion: ["growth-analytics", "Review the conversion signal and confirm attribution coverage"],
    "landing-gap": ["website-engineering", "Verify and reproduce the affected landing journey"],
  }[signal.kind];
  return taskSchema.parse({
    id: signal.id, signalId: signal.id, campaignId: signal.campaignId,
    skill: target[0], summary: target[1], state: "pending",
    business: 3, technical: 2, customer: 3, evidence: 4, effort: 2, risk: 1,
  });
}
