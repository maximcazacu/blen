import { test, expect } from "@playwright/test";

test("structured data matches navigation and canonical URLs while preview stays private to search", async ({ page }) => {
  for (const path of ["/ro/services/excel-automation", "/en/consulting/process-audit"]) {
    const response = await page.goto(path + "?utm_source=test");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonical!).pathname).toBe(path);
    expect(new URL(canonical!).search).toBe("");
    const [site, data] = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())["@graph"];
    expect(site.name).toBe("blen.");
    expect(data.url).toBe(canonical);
    expect(data.mainEntity["@type"]).toBe("Service");
    expect(data.breadcrumb.itemListElement.map((item: {name: string}) => item.name))
      .toEqual(await page.locator(".breadcrumbs a, .breadcrumbs [aria-current]").allTextContents());
  }
  await page.goto("/ro/builder");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});
