import { cp, mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Wrangler's dry run emits an ES module plus any WASM companions.
const output = ".pages-dist";
await rm(output, { recursive: true, force: true });
await mkdir(output);
await cp(".open-next/assets", output, { recursive: true });
const assets = await readdir(output);
const worker = join(output, "_worker.js");
await cp(".open-next/pages-bundle", worker, { recursive: true });
await rename(join(worker, "pages-entry.js"), join(worker, "application.mjs"));
// Pages compiles the entry with its own Wrangler. Additional ES modules are uploaded intact.
await writeFile(join(worker, "index.js"), 'export { default } from "./application.mjs";\n');
await rm(join(worker, "README.md"), { force: true });
await rm(join(worker, "pages-entry.js.map"), { force: true });
const exclude = assets.filter(name => !name.startsWith("_")).map(name => 
  name.includes(".") ? "/" + name : "/" + name + "/*");
await writeFile(join(output, "_routes.json"), JSON.stringify({
  version: 1, include: ["/*"], exclude: ["/_next/static/*", ...exclude]
}));

