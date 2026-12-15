const TABLE = new Map([
  ["2024-01-01", { base: 275, mile: 55, minute: 25, rush: 250 }],
  ["2025-01-01", { base: 300, mile: 60, minute: 25, rush: 250 }],
]);

export function referenceFare(input) {
  if (!input.routeKnown) return { status: "UNKNOWN", reason: "route geometry is not available" };
  const starts = [...TABLE.keys()].filter((start) => start <= input.date);
  if (starts.length === 0) throw new RangeError("no fare rule for date");
  const start = starts.at(-1);
  const r = TABLE.get(start);
  if (!Number.isInteger(input.miles) || !Number.isInteger(input.minutes)) throw new TypeError("distance and duration must be integers");
  return { status: "OK", cents: r.base + r.mile * input.miles + r.minute * input.minutes + (input.congestion && input.zone === "A" ? r.rush : 0), rule: start, zone: input.zone };
}
