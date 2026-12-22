// Run against local Next or a preview. Uses mocked AI transport, no live provider cost.
// BASE_URL=http://localhost:3000 node tests/smart-widget-regression.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || "playwright",
);
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
    : {}),
});
const base = process.env.BASE_URL || "http://localhost:3000";
const frame = (event, data) =>
  `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

try {
  for (const [width, height] of [
    [1440, 900],
    [320, 568],
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      ...(width < 1000 ? { hasTouch: true, isMobile: true } : {}),
    });
    const calls = [];
    await page.route("**/api/chat", async (route) => {
      const body = route.request().postDataJSON();
      const question = body.messages.at(-1).content;
      calls.push(question);
      await pause(900);
      const interrupted =
        question === "Retry fixture" &&
        calls.filter((x) => x === question).length === 1;
      await route
        .fulfill({
          status: 200,
          contentType: "text/event-stream",
          body:
            frame("status", { phase: "generating" }) +
            frame("delta", { text: "Fixture answer to " + question }) +
            (interrupted ? "" : frame("done", { ok: true })),
        })
        .catch(() => {});
    });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    const chat = page.getByRole("dialog", { name: "Octalve Smart" });
    const open = () => page.locator("#octalve-smart-launcher").click();
    const minimise = () =>
      chat.getByRole("button", { name: "Minimise Octalve Smart" }).click();
    await open();
    await chat.waitFor();
    const rect = await chat.boundingBox();
    assert.ok(
      rect.x >= 0 &&
        rect.y >= 0 &&
        rect.x + rect.width <= width + 1 &&
        rect.y + rect.height <= height + 1 &&
        rect.height < height,
    );
    assert.equal(await page.evaluate(() => document.body.style.overflow), "");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    const input = chat.getByRole("textbox", { name: "Your message" });
    await input.fill("First fixture");
    if (width < 1000) {
      await input.press("Enter");
      assert.equal(await input.inputValue(), "First fixture\n");
    }
    await chat.getByRole("button", { name: "Send chat message" }).click();
    await chat.getByRole("button", { name: "Stop generating" }).waitFor();
    await minimise();
    await page
      .locator("#octalve-smart-launcher[aria-label*='new response']")
      .waitFor();
    await open();
    await chat.getByText("Fixture answer to First fixture").waitFor();
    await input.fill("Retry fixture");
    await chat.getByRole("button", { name: "Send chat message" }).click();
    await chat.getByText("Response interrupted.", { exact: false }).waitFor();
    await chat.getByRole("button", { name: "Retry response" }).click();
    await chat.getByRole("button", { name: "Send chat message" }).waitFor();
    assert.equal(
      await chat.getByText("Retry fixture", { exact: true }).count(),
      1,
    );
    await page.reload({ waitUntil: "domcontentloaded" });
    await open();
    await chat.getByText("Fixture answer to First fixture").waitFor();
    await chat.getByRole("button", { name: "Start new chat" }).click();
    await chat.getByRole("button", { name: "Start new", exact: true }).click();
    assert.equal(
      await chat.getByText("First fixture", { exact: true }).count(),
      0,
    );
    await page.keyboard.press("Escape");
    await chat.waitFor({ state: "detached" });
    assert.deepEqual(calls, [
      "First fixture",
      "Retry fixture",
      "Retry fixture",
    ]);
    console.log("PASS Smart widget", width, height);
    await page.close();
  }
} finally {
  await browser.close();
}
