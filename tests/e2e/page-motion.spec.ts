import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

test("homepage sections animate on entry and respect a change to reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/ro");
  await expect(page.locator(".stack-toggle")).toBeVisible();

  const groups = [
    [".request-board", ".record-symbol", "blen-pop"],
    [".orbit-stage", ".orbit-card img", "blen-pop"],
    [".implementation-offer", ".report-column", "blen-draw-y"],
    [".service-artifact", "li", "detail-slide"],
    [".methodology-grid li", ".method-index", "blen-pop"],
    [".example-feature", ".journey-step", "blen-pop"],
    [".final-cta", ".closing-waves path", "blen-wave"],
    ["footer nav.footer-group", "a", "blen-fade-in"],
  ];
  for (const [selector, child, animation] of groups) {
    const group = page.locator(selector).first();
    await group.evaluate(el => el.scrollIntoView({ block: "center" }));
    await expect(group).toHaveClass(/home-arrived/);
    await expect(group.locator(child).first()).toHaveCSS("animation-name", animation);
  }
  await expect(page.locator(".orbit-stage")).toHaveAttribute("data-paused", "true");
  await expect(page.locator(".implementation-offer.home-arrived")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("#pricing").evaluate(el => el.scrollIntoView());
  await expect(page.locator(".implementation-offer.home-arrived")).toHaveCount(3);
  await expect(page.locator(".report-column").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".offer-scene").first()).toBeVisible();
  expect(await page.locator(".blen-home").evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0);
});

test("preview selection follows keyboard and touch across breakpoints without clipping", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const list = page.locator(".explore-items");
  const buttons = list.getByRole("button");
  const indicator = list.locator(".fluid-selection-indicator");
  await expect(indicator).toBeVisible();
  await buttons.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".explore-excerpt a")).toHaveAttribute("href", "/en/marketplace");
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await buttons.nth(width === 768 || width === 320 ? 0 : 2).tap();
    await expect.poll(() => list.evaluate(el => {
      const current = el.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
      const bounds = el.querySelector('.fluid-selection-indicator')!.getBoundingClientRect();
      return Math.max(Math.abs(current.top - bounds.top), Math.abs(current.bottom - bounds.bottom));
    })).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
