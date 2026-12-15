import { expect, test, type Locator } from "@playwright/test";

async function expectAligned(group: Locator, selector: string) {
  await expect(group.locator(".fluid-selection-indicator")).toBeVisible();
  await expect.poll(() => group.evaluate((element, activeSelector) => {
    const active = element.querySelector(activeSelector)?.getBoundingClientRect();
    const pill = element.querySelector(".fluid-selection-indicator")?.getBoundingClientRect();
    if (!active || !pill) return Infinity;
    return Math.max(...(["top", "right", "bottom", "left"] as const)
      .map(edge => Math.abs(active[edge] - pill[edge])));
  }, selector)).toBeLessThan(1);
}

test("the workflow indicator stretches in both directions and continues from its visible position", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  const track = page.locator(".request-track");
  const selected = 'button[aria-pressed="true"]';
  await expectAligned(track, selected);
  await track.getByRole("button", { name: "Request", exact: true }).click();
  await expectAligned(track, selected);

  const motion = await track.evaluate(async element => {
    const buttons = element.querySelectorAll("button");
    const layer = element.querySelector(".fluid-selection-layer")!;
    const pill = element.querySelector(".fluid-selection-indicator")!;
    const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    function edges() {
      return Object.fromEntries(pill.getAnimations().map(animation => {
        const effect = animation.effect as KeyframeEffect;
        const first = effect.getKeyframes()[0];
        const edge = first.left === undefined ? "right" : "left";
        return [edge, { first: Number.parseFloat(String(first[edge])), duration: effect.getTiming().duration, animation }];
      }));
    }

    buttons[3].click();
    await frame();
    const forward = edges();
    for (const { animation } of Object.values(forward)) {
      animation.pause();
      animation.currentTime = 125;
    }
    const expanded = pill.getBoundingClientRect();
    const destination = buttons[3].getBoundingClientRect();
    const layerBox = layer.getBoundingClientRect();

    buttons[0].click();
    await frame();
    const reverse = edges();
    return {
      forward: [forward.left?.duration, forward.right?.duration],
      reverse: [reverse.left?.duration, reverse.right?.duration],
      stretch: expanded.width - destination.width,
      restartLeft: (reverse.left?.first ?? Infinity) - (expanded.left - layerBox.left),
      restartRight: (reverse.right?.first ?? Infinity) - (layerBox.right - expanded.right),
    };
  });
  expect(motion.forward).toEqual([550, 360]);
  expect(motion.reverse).toEqual([360, 550]);
  expect(motion.stretch).toBeGreaterThan(20);
  expect(Math.abs(motion.restartLeft)).toBeLessThan(1);
  expect(Math.abs(motion.restartRight)).toBeLessThan(1);
  await expect(track.getByRole("button", { name: "Request", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expectAligned(track, selected);

  await track.getByRole("button", { name: "Record", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".request-paper")).toContainText("The decision is traceable");
  await expectAligned(track, selected);
  expect(await track.locator(".fluid-selection-indicator").evaluate(element => element.getAnimations().length)).toBe(0);
  await expect(page.locator(".request-record")).toHaveCSS("transform", "none");
  expect(await page.locator(".request-paper").evaluate(paper => {
    const record = paper.querySelector(".request-record")!.getBoundingClientRect();
    const inspection = paper.querySelector(".request-inspection")!.getBoundingClientRect();
    return inspection.left - record.right;
  })).toBeGreaterThan(0);

  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/ro");
  await track.getByRole("button", { name: "Reguli", exact: true }).click();
  await expectAligned(track, selected);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("header and Copilot questions follow links, locale changes and narrow layouts", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error" && /hydrat|did not match/i.test(message.text())) errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/services");
  const header = page.locator("#main-nav");
  const navActive = ":scope > a.active";
  await expectAligned(header, navActive);
  await header.getByRole("link", { name: "Solutions" }).hover();
  await expect(header.getByRole("link", { name: "Services" })).toHaveAttribute("aria-current", "page");
  await expectAligned(header, navActive);
  await header.getByRole("link", { name: "Solutions" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(header.getByRole("link", { name: "Solutions" })).toBeFocused();
  expect(await header.getByRole("link", { name: "Solutions" }).evaluate(element => element.matches(":focus-visible"))).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/solutions$/);
  await expectAligned(header, navActive);

  await page.goto("/en/services/copilot-studio?scenariu=lucru-la-distanta");
  await expectAligned(header, navActive);
  const questions = page.locator(".fluid-questions");
  const currentQuestion = "a[aria-current]";
  await expect(questions.locator(currentQuestion)).toContainText("remote work");
  await expectAligned(questions, currentQuestion);
  await questions.getByRole("link", { name: /team budget/ }).click();
  await expect(page).toHaveURL(/scenariu=fara-sursa$/);
  await expect(page.locator(".copilot-answer")).toContainText("Source unavailable");
  await expectAligned(questions, currentQuestion);
  await page.screenshot({ path: info.outputPath("blen-copilot-desktop.png") });
  await page.goBack();
  await expect(questions.locator(currentQuestion)).toContainText("remote work");
  await expectAligned(questions, currentQuestion);

  await page.getByRole("link", { name: "Switch to Romanian" }).click();
  await expect(page).toHaveURL(/\/ro\/services\/copilot-studio\?scenariu=lucru-la-distanta$/);
  await expect(questions.locator(currentQuestion)).toContainText("lucru de la distanță");
  await expectAligned(questions, currentQuestion);
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(header).toBeHidden();
  await page.getByRole("button", { name: "Meniu" }).click();
  await expect(header.getByRole("link", { name: "Servicii" })).toBeVisible();
  await expect(header.locator(".fluid-selection-layer")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Meniu" })).toBeFocused();
  await expectAligned(questions, currentQuestion);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: info.outputPath("blen-copilot-mobile.png") });
  expect(errors).toEqual([]);
});
