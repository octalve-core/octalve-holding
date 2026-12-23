/** Civil time in each market, independent of the visitor's local time zone. */
export const WORLD_CLOCK_ROTATION_MS = 10_000;

const locations = [
  { name: "Lagos", zone: "Africa/Lagos", abbreviation: "WAT" },
  { name: "UK", zone: "Europe/London", abbreviation: null },
  { name: "Qatar", zone: "Asia/Qatar", abbreviation: "AST" },
] as const;

const formatters = locations.map(
  ({ zone }) =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }),
);

const ukZone = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  timeZoneName: "short",
});

/** A null snapshot produces deterministic server markup, avoiding hydration drift. */
export function getWorldTimes(epochSecond: number | null) {
  const now = epochSecond === null ? null : new Date(epochSecond * 1000);

  return locations.map(({ name, abbreviation }, index) => ({
    name,
    time: now === null ? "--:--:--" : formatters[index].format(now),
    abbreviation:
      abbreviation ??
      (now === null
        ? "GMT/BST"
        : ukZone.formatToParts(now).find((part) => part.type === "timeZoneName")
              ?.value === "GMT"
          ? "GMT"
          : "BST"),
  }));
}

export function nextWorldClockIndex(index: number) {
  return (index + 1) % locations.length;
}
