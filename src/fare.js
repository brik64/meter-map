/**
 * Meter Map is a deliberately small, integer-cent based fare calculator.
 * It models dated rules and refuses to guess when the route is unknown.
 * No network, filesystem or clock access is used by this module.
 */
const RULES = [
  { from: "2024-01-01", base: 275, perMile: 55, perMinute: 25, congestion: 250 },
  { from: "2025-01-01", base: 300, perMile: 60, perMinute: 25, congestion: 250 },
];

function ruleFor(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new TypeError("date must be YYYY-MM-DD");
  let selected = null;
  for (const rule of RULES) if (date >= rule.from) selected = rule;
  if (!selected) throw new RangeError(`no fare rule for ${date}`);
  return selected;
}

function integer(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name} must be a non-negative safe integer`);
  return value;
}

/** @returns {{status:"OK", cents:number, rule:string, zone:string}|{status:"UNKNOWN", reason:string}} */
export function calculateFare({ date, zone, miles, minutes, congestion = false, routeKnown = true }) {
  if (!routeKnown) return { status: "UNKNOWN", reason: "route geometry is not available" };
  if (!['A', 'B'].includes(zone)) throw new RangeError("zone must be A or B");
  const rule = ruleFor(date);
  integer(miles, "miles");
  integer(minutes, "minutes");
  const cents = rule.base + miles * rule.perMile + minutes * rule.perMinute + (congestion && zone === 'A' ? rule.congestion : 0);
  return { status: "OK", cents, rule: rule.from, zone };
}

export const protocol = Object.freeze({ name: "meter-map-fare-v1", currency: "USD", unit: "cent" });
