// Usage: with Octalve running, install Playwright locally (without changing
// production dependencies) and run: node tests/package-modal-regression.mjs.
// Set BASE_URL and PLAYWRIGHT_CHROMIUM_EXECUTABLE if needed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
    : {}),
});
const base = process.env.BASE_URL || "http://localhost:3000";
const failures = [];
try {
  for (const [width, height] of [
    [1440, 800],
    [390, 844],
    [844, 390],
  ]) {
    for (const model of ["lab", "leap"]) {
      const page = await browser.newPage({ viewport: { width, height } });
      const label = model + " " + width + "x" + height;
      try {
        await page.goto(base + "/models/" + model);
        if (model === "lab")
          await page
            .getByRole("button", { name: "Website Plans", exact: true })
            .click();
        const trigger = page
          .getByRole("button", { name: "See details", exact: true })
          .first();
        await trigger.click();
        const close = page.getByRole("button", { name: "Close", exact: true });
        await close.waitFor();
        const exposed = await close.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          );
        });
        assert.ok(exposed, "Close button is covered or outside the viewport");
        const dialog = page.locator("dialog[open]");
        assert.equal(
          await dialog.count(),
          1,
          "Open package must use a native modal",
        );
        assert.equal(
          await page.evaluate(() => document.body.style.overflow),
          "hidden",
          "Background scroll remains enabled",
        );
        assert.ok(
          await dialog.evaluate((el) => el.contains(document.activeElement)),
          "Focus is outside dialog",
        );
        for (let i = 0; i < 4; i++) {
          await page.keyboard.press("Tab");
          assert.ok(
            await dialog.evaluate(
              (el) =>
                el.contains(document.activeElement) ||
                document.activeElement === document.body,
            ),
            "Tab escaped to page",
          );
        }
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached" });
        assert.equal(
          await page.evaluate(() => document.body.style.overflow),
          "",
          "Body scroll not restored",
        );
        assert.ok(
          await trigger.evaluate((el) => document.activeElement === el),
          "Trigger focus not restored",
        );
        await trigger.click();
        await page.mouse.click(2, 2);
        await dialog.waitFor({ state: "detached" });
        await trigger.click();
        await dialog.evaluate((el) => {
          const scrollable = [...el.querySelectorAll("div")].find(
            (node) =>
              node.scrollHeight > node.clientHeight &&
              getComputedStyle(node).overflowY === "auto",
          );
          if (scrollable) scrollable.scrollTop = scrollable.scrollHeight;
        });
        await close.click({ timeout: 3000 });
        await dialog.waitFor({ state: "detached" });
        console.log("PASS", label);
      } catch (err) {
        failures.push(label + ": " + err.message);
        console.error("FAIL", failures.at(-1));
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
assert.equal(failures.length, 0, failures.join("\n"));
