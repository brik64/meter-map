import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { calculateFare } from "../src/fare.js";
import { referenceFare } from "../baseline/fare-reference.mjs";

const cases = JSON.parse(await readFile(new URL("../fixtures/cases.json", import.meta.url)));
for (const testCase of cases) {
  const actual = calculateFare(testCase.input);
  const oracle = referenceFare(testCase.input);
  assert.deepEqual(actual, testCase.expected, testCase.id);
  assert.deepEqual(actual, oracle, `${testCase.id}: source/oracle mismatch`);
}
assert.notDeepEqual(calculateFare(cases[0].input), { ...cases[0].expected, cents: 941 }, "deliberate disagreement must be visible");
assert.throws(() => calculateFare({ ...cases[0].input, date: "2023-12-31" }), /no fare rule/);
assert.throws(() => calculateFare({ ...cases[0].input, miles: 1.5 }), /miles/);
console.log(`meter-map: ${cases.length} labelled cases, source/oracle agreement, boundaries and negative controls PASS`);
