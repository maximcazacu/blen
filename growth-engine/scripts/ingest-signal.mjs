
import { mkdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { parseArgs } from "node:util";
import { loadConfig, readJson, routeSignal, signalSchema } from "../orchestration/model.mjs";
import { openHistory } from "../orchestration/store.mjs";

const { values } = parseArgs({ options: {
  client: { type: "string", default: "blen" },
  state: { type: "string", default: ".growth-state" },
  file: { type: "string" },
} });
if (!values.file) throw new Error("Provide --file with a private aggregate signal JSON record");
const { profile } = await loadConfig(values.client);
const raw = signalSchema.parse(JSON.parse(await readFile(resolve(values.file), "utf8")));
const campaigns = values.client === "blen" ? await readJson("../campaigns/index.json") : [];
const task = routeSignal(raw, new Set(campaigns.map(campaign => campaign.id)));
const dir = resolve(values.state, profile.id, "full");
await mkdir(dir, { recursive: true });
const history = openHistory(join(dir, "history.sqlite"));
try {
  history.addSignal(raw, task);
  console.log(JSON.stringify({ client: profile.id, signal: raw.id, routedTo: task?.skill || null }));
} finally {
  history.close();
}
