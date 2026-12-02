import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
function run(entry, args) {
  const result = spawnSync(process.execPath, [entry, ...args], {
    stdio: "inherit", env: { ...process.env, BLEN_CLOUDFLARE_BUILD: "1", NEXT_TELEMETRY_DISABLED: "1" }
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
function binary(pkg, name) {
  const manifest = require.resolve(pkg + "/package.json");
  const { bin } = JSON.parse(readFileSync(manifest, "utf8"));
  return resolve(dirname(manifest), typeof bin === "string" ? bin : bin[name]);
}
run(binary("@opennextjs/cloudflare", "opennextjs-cloudflare"), ["build", "--config", "wrangler.bundle.jsonc"]);
run(binary("wrangler", "wrangler"), ["deploy", "--config", "wrangler.bundle.jsonc", "--dry-run", "--outdir", ".open-next/pages-bundle"]);
run("scripts/package-pages.mjs", []);

