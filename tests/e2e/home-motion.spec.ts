import { expect, test } from "@playwright/test";

test("the homepage illustration respects pause, visibility, and live motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const stack = page.locator(".automation-stack");
  const plate = stack.locator(".stack-top");
  const signal = stack.locator(".stack-signal").first();
  const state = () => stack.evaluate(element =>
    element.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length);

  await expect(stack).toHaveAttribute("data-running", "true");
  await expect.poll(state).toBeGreaterThan(0);
  await expect(signal).toHaveCSS("animation-name", "stack-transfer");
  await expect(plate).toHaveCSS("animation-name", /stack-float/);
  await stack.getByRole("button", { name: "Pause illustration" }).click();
  await expect.poll(state).toBe(0);
  await stack.getByRole("button", { name: "Resume illustration" }).press("Enter");
  await expect.poll(state).toBeGreaterThan(0);

  await page.getByRole("link", { name: "View prices", exact: true }).click();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(page.locator(".implementation-offer.home-arrived")).toHaveCount(3);
  await expect.poll(state).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(state).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stack.getByRole("button")).toHaveCount(0);
  await expect(plate).toHaveCSS("animation-name", "none");
  await expect(signal).toHaveCSS("animation-name", "none");
  await expect.poll(state).toBe(0);
});

test("phone layouts keep the example and prices reachable in both languages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const locale of ["ro", "en"]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/" + locale);
    const hero = page.locator(".blen-opening");
    await expect(hero.locator(".stack-toggle")).toBeInViewport();
    await expect(hero.locator(".button-primary")).toBeInViewport();
    await expect(hero.locator(".opening-links a")).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await hero.locator('a[href="#request-workflow"]').click();
    await expect(page.locator("#request-heading")).toBeInViewport();
    await expect(page.locator(".automation-stack")).toHaveAttribute("data-running", "false");
  }
});
