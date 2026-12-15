import { expect, test } from "@playwright/test";

test("the homepage illustration respects pause, visibility, and live motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const stack = page.locator(".automation-stack");
  const ribbon = stack.locator("canvas.pulse-ribbon");
  const frame = () => ribbon.evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    let sum = 0;
    for (let i = 3; i < pixels.length; i += 28) sum += pixels[i];
    return sum;
  });
  const plate = stack.locator(".stack-top");
  const signal = stack.locator(".stack-signal").first();
  const state = () => stack.evaluate(element =>
    element.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length);

  await expect(stack).toHaveAttribute("data-running", "true");
  await expect.poll(state).toBeGreaterThan(0);
  await expect(signal).toHaveCSS("animation-name", "stack-transfer");
  await expect(plate).toHaveCSS("animation-name", /stack-float/);
  await expect.poll(frame).toBeGreaterThan(0);
  const firstFrame = await frame();
  await expect.poll(frame).not.toBe(firstFrame);
  await stack.getByRole("button", { name: "Pause illustration" }).click();
  await expect.poll(state).toBe(0);
  const pausedFrame = await frame();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
  expect(await frame()).toBe(pausedFrame);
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
