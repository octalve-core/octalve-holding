import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const source = readFileSync(
  new URL("../src/lib/world-clock.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { getWorldTimes, nextWorldClockIndex, WORLD_CLOCK_ROTATION_MS } =
  await import(
    `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
  );

function read(iso) {
  return getWorldTimes(Date.parse(iso) / 1000);
}

test("clock order and exact ten-second rotation", () => {
  assert.equal(WORLD_CLOCK_ROTATION_MS, 10_000);
  assert.deepEqual([0, 1, 2].map(nextWorldClockIndex), [1, 2, 0]);
  assert.deepEqual(
    getWorldTimes(null).map((city) => city.name),
    ["Lagos", "UK", "Qatar"],
  );
});

test("server placeholder is deterministic in every zone", () => {
  assert.ok(getWorldTimes(null).every((city) => city.time === "--:--:--"));
});

test("winter time, local midnight, and second rollover", () => {
  assert.deepEqual(read("2026-12-23T23:59:59Z"), [
    { name: "Lagos", time: "00:59:59", abbreviation: "WAT" },
    { name: "UK", time: "23:59:59", abbreviation: "GMT" },
    { name: "Qatar", time: "02:59:59", abbreviation: "AST" },
  ]);
  assert.deepEqual(
    read("2026-12-24T00:00:00Z").map((city) => city.time),
    ["01:00:00", "00:00:00", "03:00:00"],
  );
});

test("UK daylight saving; Lagos and Qatar remain fixed", () => {
  assert.deepEqual(read("2026-07-01T12:00:00Z"), [
    { name: "Lagos", time: "13:00:00", abbreviation: "WAT" },
    { name: "UK", time: "13:00:00", abbreviation: "BST" },
    { name: "Qatar", time: "15:00:00", abbreviation: "AST" },
  ]);
});

test("UK spring and autumn transitions use actual civil time", () => {
  const beforeSpring = read("2026-03-29T00:59:59Z")[1];
  const afterSpring = read("2026-03-29T01:00:00Z")[1];
  const beforeAutumn = read("2026-10-25T00:59:59Z")[1];
  const afterAutumn = read("2026-10-25T01:00:00Z")[1];
  assert.deepEqual(beforeSpring, {
    name: "UK",
    time: "00:59:59",
    abbreviation: "GMT",
  });
  assert.deepEqual(afterSpring, {
    name: "UK",
    time: "02:00:00",
    abbreviation: "BST",
  });
  assert.deepEqual(beforeAutumn, {
    name: "UK",
    time: "01:59:59",
    abbreviation: "BST",
  });
  assert.deepEqual(afterAutumn, {
    name: "UK",
    time: "01:00:00",
    abbreviation: "GMT",
  });
});
