
import { readdir, readFile } from "node:fs/promises";
import { z } from "zod";
import { parseArgs } from "node:util";
import { campaignSchema, campaignUrl, contentSchema, loadConfig, readJson, slug, taskSchema } from "../orchestration/model.mjs";

const { values } = parseArgs({ options: { links: { type: "boolean", default: false } } });
const dir = new URL("../config/", import.meta.url);
const profiles = await readdir(dir);
for (const name of profiles.filter(name => name !== "defaults.json" && name.endsWith(".json"))) {
  const { profile } = await loadConfig(name.slice(0, -5));
  const inventory = [...profile.publicPaths, ...profile.extraPages];
  if (new Set(inventory).size !== inventory.length) throw new Error("Duplicate route in " + name);
  const required = [...profile.keyPages, ...profile.inquiryPaths, ...(profile.mobileMenu?.paths ?? [])];
  if (required.some(path => !inventory.includes(path))) {
    throw new Error("Key route missing from inventory in " + name);
  }
}
const { profile } = await loadConfig("blen");
const campaigns = z.array(campaignSchema).parse(await readJson("../campaigns/index.json"));
const calendar = z.array(contentSchema).parse(await readJson("../content/calendar.json"));
const backlog = z.array(taskSchema).parse(await readJson("../backlog/improvements.json"));
for (const collection of [campaigns, calendar, backlog]) {
  if (new Set(collection.map(entry => entry.id)).size !== collection.length) throw new Error("Duplicate record ID");
}
const campaignMap = new Map(campaigns.map(campaign => [campaign.id, campaign]));
for (const campaign of campaigns) {
  if (!profile.publicPaths.includes(campaign.landingPath)) throw new Error("Nonpublic campaign landing URL");
  for (const slot of campaign.schedule) {
    if (!calendar.some(row => row.id === slot.contentId && row.campaignId === campaign.id &&
        row.platform === slot.platform && row.date === slot.date)) throw new Error("Invalid campaign slot");
  }
}
for (const row of calendar) {
  const campaign = campaignMap.get(row.campaignId);
  if (!campaign?.schedule.some(slot => slot.contentId === row.id)) throw new Error("Orphan calendar entry");
  if (values.links && ["linkedin", "instagram", "facebook", "tiktok", "youtube"].includes(row.platform)) {
    console.log(JSON.stringify({ date: row.date, id: row.id, url: campaignUrl(profile.site, campaign, row) }));
  }
}
const skills = new URL("../../.agents/skills/", import.meta.url);
const names = await readdir(skills);
if (names.length !== 11) throw new Error("The pilot requires 11 skill entrypoints");
for (const name of names) {
  const raw = await readFile(new URL(slug.parse(name) + "/SKILL.md", skills), "utf8");
  const metadata = raw.replace(/\r\n/g, "\n")
    .match(/^---\nname: ([a-z0-9-]+)\ndescription: ([^\n]+)\n---\n/);
  if (!metadata || metadata[1] !== name || !metadata[2].trim() || raw.includes("[TODO")) {
    throw new Error("Invalid skill " + name);
  }
}
for (const task of backlog) {
  if (!names.includes(task.skill) || (task.campaignId && !campaignMap.has(task.campaignId))) {
    throw new Error("Unroutable backlog entry: " + task.id);
  }
}
console.log(JSON.stringify({ profiles: profiles.length - 1, skills: names.length, campaigns: campaigns.length,
  calendar: calendar.length, backlog: backlog.length }));
