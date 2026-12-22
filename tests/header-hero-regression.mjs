// Run against a local Next server or an authenticated preview:
// BASE_URL=http://localhost:3000 node tests/header-hero-regression.mjs
// Playwright may be installed separately; no production dependency is required.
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
const immersive = [
  "/", "/models/lab", "/models/leap", "/models/node", "/models/one",
  "/models/consult", "/models/cloud", "/models/vault", "/models",
  "/who-we-are", "/iamimpact", "/career", "/portfolio", "/trends",
];
const secondary = [
  "/models/suite", "/suite/launch-suite", "/suite/impact-suite", "/suite/pricing",
  "/cloud/domain-registration", "/cloud/email", "/cloud/migration", "/cloud/server",
  "/cloud/ssl-security", "/cloud/web-hosting", "/cloud/wordpress-hosting",
  "/leadership", "/leadership/olamide-ismail", "/vault/shop", "/vault/cart", "/vault/checkout",
];
const standard = ["/contact", "/start-project", "/privacy-policy"];
const routes = process.env.LAYOUT_FIXTURE
  ? [...immersive, "/models/suite", "/cloud/domain-registration", "/contact"]
  : [...immersive, ...secondary, ...standard];
const views = [
  [1920, 1080], [1536, 864], [1440, 900], [1366, 768], [1024, 768],
  [768, 1024], [430, 932], [375, 812], [320, 568], [844, 390],
];
const failures = [];
let passed = 0;
try {
  for (const [width, height] of views) {
    const check = async (route) => {
      const page = await browser.newPage({ viewport: { width, height } });
      const label = route + " " + width + "x" + height;
      try {
        if (process.env.LAYOUT_FIXTURE)
          await page.route(/https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
        await page.goto(base + route, { waitUntil: "domcontentloaded" });
        await page.waitForFunction(() =>
          document.querySelector("[data-holding-header]") &&
          document.documentElement.style.getPropertyValue("--holding-header-height"),
        );
        await page.locator("main h1").first().waitFor({ timeout: 5000 });
        const metrics = await page.evaluate(() => {
          const header = document.querySelector("[data-holding-header]");
          const main = document.querySelector("[data-holding-layout] > main");
          const hero = main.querySelector(".holding-hero") || main;
          const heading = main.querySelector("h1");
          const h = header.getBoundingClientRect();
          const first = hero.getBoundingClientRect();
          return {
            mode: main.parentElement.dataset.holdingLayout,
            headerBottom: h.bottom, heroTop: first.top,
            headingTop: heading.getBoundingClientRect().top,
            pageOverflow: document.documentElement.scrollWidth - innerWidth,
            measure: parseFloat(document.documentElement.style.getPropertyValue("--holding-header-height")),
            heroHeight: first.height,
            screenHero: hero.classList.contains("holding-hero-screen"),
            headerHeight: h.height,
          };
        });
        const mode = immersive.includes(route) ? "immersive" : secondary.includes(route) ? "secondary" : "standard";
        assert.equal(metrics.mode, mode, "Wrong layout mode");
        assert.ok(Math.abs(metrics.measure - metrics.headerHeight) <= 1, "Header measurement mismatch");
        assert.ok(metrics.headingTop >= metrics.headerBottom - 1, "Heading hidden under header");
        if (mode === "immersive") {
          assert.ok(Math.abs(metrics.heroTop) <= 1, "Hero does not start at viewport top: " + metrics.heroTop);
          if (metrics.screenHero) assert.ok(metrics.heroHeight >= height - 1, "Immersive hero too short");
        } else {
          assert.ok(metrics.heroTop >= metrics.headerBottom - 1, "Standard/secondary content overlaps header");
          if (mode === "secondary") assert.ok(metrics.heroTop > metrics.headerBottom + 5, "Secondary navigation missing");
        }
        assert.ok(metrics.pageOverflow <= 1, "Horizontal document overflow: " + metrics.pageOverflow);
        if (process.env.LAYOUT_FIXTURE && route !== "/models/cloud" && route !== "/models/vault") {
          await page.evaluate(() => document.querySelector("#anchor-check").scrollIntoView({ behavior: "instant" }));
          const scrolled = await page.evaluate(() => ({
            head: document.querySelector("[data-holding-header]").getBoundingClientRect(),
            target: document.querySelector("#anchor-check").getBoundingClientRect(),
          }));
          assert.ok(Math.abs(scrolled.head.top) <= 1, "Header no longer sticky");
          assert.ok(scrolled.target.top >= scrolled.head.bottom - 1, "Anchor hidden under header");
        }
        console.log("PASS", label); passed++;
      } catch (e) {
        failures.push(label + ": " + e.message.split("\n")[0]);
        console.error("FAIL", failures.at(-1));
      } finally { await page.close(); }
    };
    // Cap concurrent pages to keep browser memory predictable.
    for (let i = 0; i < routes.length; i += 4)
      await Promise.all(routes.slice(i, i + 4).map(check));
  }
} finally { await browser.close(); }
console.log(passed + " passed, " + failures.length + " failed");
assert.equal(failures.length, 0);
