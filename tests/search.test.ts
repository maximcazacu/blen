import test from "node:test";
import assert from "node:assert/strict";
import { publicPaths, searchCopy } from "../src/domain/search-copy.ts";
import { languageUrls } from "../src/domain/site-config.ts";
import { copy, services } from "../src/domain/catalog.ts";
import { pillars } from "../src/domain/service-pillars.ts";
import { advisoryServices } from "../src/domain/advisory.ts";

test("the public search inventory covers each service and excludes application routes", () => {
  const paths = new Set(publicPaths);
  assert.equal(paths.size, publicPaths.length);
  for (const {slug} of [...pillars, ...services]) assert.ok(paths.has("/services/" + slug));
  for (const slug of advisoryServices) assert.ok(paths.has("/consulting/" + slug));
  for (const path of ["/admin", "/login", "/dashboard", "/marketplace", "/checkout", "/builder", "/ops", "/provider"]) {
    assert.ok(!paths.has(path), path);
  }
});

test("marketing pages have distinct bilingual search copy and consistent alternates", () => {
  const urls = new Set<string>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of publicPaths) {
    const languages = languageUrls(path);
    assert.equal(languages["x-default"], languages.ro);
    for (const locale of ["en", "ro"] as const) {
      const url = languages[locale];
      assert.equal(new URL(url).pathname, "/" + locale + path);
      const title = copy(locale, searchCopy[path].title).trim();
      const description = copy(locale, searchCopy[path].description).trim();
      assert.ok(title && description, url);
      assert.ok(!urls.has(url) && !titles.has(title) && !descriptions.has(description), url);
      urls.add(url);
      titles.add(title);
      descriptions.add(description);
    }
  }
});
