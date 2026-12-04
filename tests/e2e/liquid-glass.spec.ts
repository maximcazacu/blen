import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("language switch shows and announces the destination language in both locales", async ({ page }) => {
  for (const [locale, other] of [["ro", "en"], ["en", "ro"]]) {
    await page.goto("/" + locale + "/contact");
    const switcher = page.locator('a[hreflang="' + other + '"].locale');
    await expect(switcher).toHaveText(other.toUpperCase());
    await expect(switcher).toHaveAccessibleName(new RegExp("^" + other.toUpperCase() + " · "));
    const audit = await new AxeBuilder({ page }).withRules(["label-content-name-mismatch"]).analyze();
    expect(audit.violations).toEqual([]);
    await switcher.click();
    await expect(page).toHaveURL(new RegExp("/" + other + "/contact$"));
  }
});

test("mobile steps, canvas and preview share edits with a keyboard-accessible inspector",async({page})=>{
  await page.setViewportSize({width:390,height:900});
  await page.goto("/en/builder");
  const steps=page.getByRole("tab",{name:"Steps"});
  const canvas=page.getByRole("tab",{name:"Canvas"});
  const preview=page.getByRole("tab",{name:"Preview",exact:true});
  await expect(steps).toHaveAttribute("aria-selected","true");
  const edit=page.getByRole("tabpanel",{name:"Steps"}).getByRole("button",{name:"Edit step"}).first();
  await edit.click();
  const inspector=page.getByRole("dialog",{name:"Step inspector"});
  await expect(inspector).toBeVisible();
  await inspector.getByLabel("Worksheet name").fill("Inventory");
  await inspector.getByRole("button",{name:"Move right"}).click();
  await page.keyboard.press("Escape");
  await expect(inspector).toBeHidden();
  await expect(edit).toBeFocused();
  await expect(page.getByRole("tabpanel",{name:"Steps"})).toContainText("Inventory");
  await steps.focus();
  await page.keyboard.press("ArrowRight");
  await expect(canvas).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".react-flow__node").filter({hasText:"Inventory"})).toBeVisible();
  await preview.click();
  await expect(page.getByRole("heading",{name:"Synthetic data preview"})).toBeVisible();
  await expect(page.locator("pre")).toContainText("Inventory");
});

test("diagnostic warns before switching language with unsaved answers and preserves edits",async({page})=>{
  await page.goto("/en/consulting/business-diagnostic");
  await page.getByLabel("Industry",{exact:true}).fill("Small manufacturer");
  page.once("dialog",dialog=>dialog.dismiss());
  await page.getByRole("link",{name:"Switch to Romanian"}).click();
  await expect(page).toHaveURL(/\/en\/consulting\/business-diagnostic$/);
  await expect(page.getByLabel("Industry",{exact:true})).toHaveValue("Small manufacturer");
});
