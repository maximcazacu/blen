import { expect, test, type Locator } from "@playwright/test";

function ribbonFrame(ribbon: Locator) {
  return ribbon.evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    let sum = 0;
    for (let i = 3; i < pixels.length; i += 28) sum += pixels[i];
    return sum;
  });
}

async function expectFrozen(ribbon: Locator) {
  const snapshot = await ribbonFrame(ribbon);
  await ribbon.evaluate(() => new Promise<void>(resolve => {
    const start = performance.now();
    const check = () => performance.now() - start > 100 ? resolve() : requestAnimationFrame(check);
    requestAnimationFrame(check);
  }));
  expect(await ribbonFrame(ribbon)).toBe(snapshot);
}

test("the homepage illustration respects pause, visibility, and live motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const stack = page.locator(".automation-stack");
  const ribbon = page.locator("canvas.pulse-ribbon");
  const frame = () => ribbonFrame(ribbon);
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
  await expectFrozen(ribbon);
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

test("the Pulse wave animates behind pricing and the footer while the hero sleeps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [locale, width] of [["ro", 1440], ["en", 390]] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/" + locale);
    const stack = page.locator(".automation-stack");
    const ribbon = page.locator(".pulse-ribbon");
    await expect(stack).toHaveAttribute("data-running", "true");
    await expect(ribbon).toHaveCSS("pointer-events", "none");
    for (const selector of ["#pricing", "footer"]) {
      await page.locator(selector).first().evaluate(el => el.scrollIntoView());
      await expect(stack).toHaveAttribute("data-running", "false");
      await expect(ribbon).toBeInViewport({ ratio: .99 });
      await expect(ribbon).toHaveCSS("opacity", "0.3");
      const sample = await ribbonFrame(ribbon);
      await expect.poll(() => ribbonFrame(ribbon)).not.toBe(sample);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(stack.getByRole("button")).toHaveCount(0);
    await expect.poll(() => ribbonFrame(ribbon)).toBeGreaterThan(0);
    await expectFrozen(ribbon);
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("one Pulse background follows navigation and shares the homepage pause control", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto("/en");
  const ribbon = page.locator("canvas.pulse-ribbon");
  const toggle = page.locator("footer .wave-toggle");
  await page.getByRole("button", { name: "Pause illustration" }).click();
  await page.locator("header").getByRole("link", { name: "Services", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/services$/);
  await expect(ribbon).toHaveCount(1);
  await expect(ribbon).toHaveCSS("opacity", "0.3");
  await expect(toggle).toHaveText("Resume background waves");
  await expect.poll(() => ribbonFrame(ribbon)).toBeGreaterThan(0);
  await expectFrozen(ribbon);
  await toggle.click();
  const frame = await ribbonFrame(ribbon);
  await expect.poll(() => ribbonFrame(ribbon)).not.toBe(frame);
  await page.locator("header .brand").click();
  await expect(page.locator(".automation-stack")).toHaveAttribute("data-running", "true");
  await expect(ribbon).toHaveCount(1);
  await expect(ribbon).toHaveCSS("opacity", "1");
});

test("mobile pages animate the shared wave and honor reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/ro/contact", "/en/builder", "/ro/terms", "/en/dashboard"]) {
    await page.goto(route);
    const ribbon = page.locator("canvas.pulse-ribbon");
    await expect(ribbon).toHaveCount(1);
    await expect(ribbon).toHaveCSS("pointer-events", "none");
    const toggle = page.locator(".wave-toggle");
    await expect(toggle).toHaveText(route.startsWith("/ro") ? "Oprește animația de fundal" : "Pause background waves");
    const sample = await ribbonFrame(ribbon);
    await expect.poll(() => ribbonFrame(ribbon)).not.toBe(sample);
    await toggle.scrollIntoViewIfNeeded();
    await expect(ribbon).toBeInViewport({ ratio: .99 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(toggle).toHaveCount(0);
    await expect.poll(() => ribbonFrame(ribbon)).toBeGreaterThan(0);
    await expectFrozen(ribbon);
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});
