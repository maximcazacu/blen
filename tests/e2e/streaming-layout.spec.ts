import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("the loading fallback keeps the footer below the viewport until content arrives", async ({ page }) => {
  const [theme, loading] = await Promise.all([
    readFile("src/app/theme.css", "utf8"),
    readFile("src/app/[locale]/loading.css", "utf8"),
  ]);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.setContent(`
      <header style="height: 56px"></header>
      <main class="shell">
        <div class="blen-loading" role="status" aria-busy="true">
          <p class="sr-only">Se încarcă pagina</p><span aria-hidden></span><span aria-hidden></span>
        </div>
      </main>
      <footer>Informații despre blen.</footer>
    `);
    await page.addStyleTag({ content: theme });
    await page.addStyleTag({ content: loading });
    const footer = page.locator("footer");
    const fallbackTop = (await footer.boundingBox())?.y ?? 0;
    expect(fallbackTop, "the streamed shell must keep the footer off-screen").toBeGreaterThanOrEqual(viewport.height);

    await page.locator("main").evaluate(main => {
      const heading = document.createElement("h1");
      heading.textContent = "Servicii";
      main.replaceChildren(heading);
    });
    await expect(page.getByRole("heading", { name: "Servicii" })).toBeVisible();
    const loadedTop = (await footer.boundingBox())?.y ?? Infinity;
    expect(loadedTop, "a short resolved page should use its existing height").toBeLessThan(viewport.height);
  }
});
