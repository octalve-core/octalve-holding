// Run against the local application or a preview deployment.
// See docs/modal-regression.md for installing Playwright outside this repo.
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

const cases = [
  {
    id: "featured",
    path: "/",
    open: "Open Featured Project 1",
    close: "Close image preview",
  },
  {
    id: "branding",
    path: "/models/lab",
    open: "Open Featured Project 1",
    close: "Close image preview",
  },
  {
    id: "proof",
    path: "/models/leap",
    open: "View proof image 1",
    close: "Close image preview",
  },
  {
    id: "portfolio",
    path: "/portfolio",
    open: /Open .* project preview/,
    close: "Close modal",
  },
  {
    id: "contact",
    path: "/contact",
    open: "Book a meeting instead",
    close: "Close modal",
  },
  {
    id: "consult",
    path: "/models/consult",
    open: "Book a Session",
    close: "Close",
  },
  {
    id: "cta",
    path: "/models/consult",
    open: "Book a Clarity Session",
    close: "Close",
  },
  {
    id: "suite",
    path: "/models/suite",
    open: /Start with Suite/,
    close: "Close",
  },
  {
    id: "vault",
    path: "/vault/shop",
    open: "See details",
    close: "Close product details",
  },
  { id: "chat", path: "/", open: "Open Octalve Smart", close: "Close chat" },
];

// Overrides allow the same assertions to run in a component-test fixture.
const overrides = JSON.parse(process.env.MODAL_TEST_OVERRIDES || "{}");
if (overrides.welcome) {
  cases.push({
    id: "welcome",
    path: "/",
    open: null,
    close: "Close welcome popup",
  });
}
const failures = [];
try {
  for (const viewport of [
    { width: 1440, height: 800 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    for (const original of cases) {
      const test = { ...original, ...overrides[original.id] };
      const label = test.id + " " + viewport.width + "x" + viewport.height;
      const page = await browser.newPage({ viewport });
      try {
        // Do not submit or interact with third-party booking systems in this test.
        await page.route(
          /https:\/\/(www\.)?(calendly\.com|tally\.so)\//,
          (route) =>
            route.fulfill({
              status: 200,
              contentType: "text/html",
              body: "<p>External embed fixture</p>",
            }),
        );
        await page.goto(base + test.path, { waitUntil: "domcontentloaded" });
        if (test.id === "proof") {
          await page.addStyleTag({
            content:
              ".leap-proof-track { animation-play-state: paused !important; }",
          });
        }
        const trigger = test.open
          ? page
              .getByRole("button", {
                name: test.open,
                exact: typeof test.open === "string",
              })
              .first()
          : null;
        if (trigger) await trigger.click({ timeout: 12000 });
        const dialog = page.locator("dialog[open]");
        const close = page.getByRole("button", {
          name: test.close,
          exact: true,
        });
        await close.waitFor({ timeout: 10000 });
        assert.equal(
          await dialog.count(),
          1,
          "Modal is not in native top layer",
        );
        assert.ok(
          await close.evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return el.contains(
              document.elementFromPoint(
                rect.x + rect.width / 2,
                rect.y + rect.height / 2,
              ),
            );
          }),
          "Close is covered or outside viewport",
        );
        assert.ok(
          await dialog.evaluate((el) => el.contains(document.activeElement)),
          "Focus outside modal",
        );
        assert.equal(
          await page.evaluate(() => document.body.style.overflow),
          "hidden",
        );
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached", timeout: 5000 });
        assert.equal(
          await page.evaluate(() => document.body.style.overflow),
          "",
        );
        if (trigger)
          assert.ok(
            await trigger.evaluate((el) => document.activeElement === el),
            "Trigger focus not restored",
          );
        console.log("PASS", label);
      } catch (error) {
        failures.push(label + ": " + error.message);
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
