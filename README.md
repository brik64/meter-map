![A yellow cab on a rain-soaked Manhattan avenue at dusk](brand/cover.jpg)

# Meter Map

**JavaScript · urban mobility · bounded reference experiment**

[Run the experiment](#contributing) · [Test cases](fixtures/cases.json) · [Protocol](docs/PROTOCOL.md) · [Silent Errors](https://github.com/brik64/silent-errors-ai-science) · [BRIK64](https://brik64.tech/)

Meter Map asks a small question with consequences that are easy to miss: when a fare rule depends on a date, a zone, a route, and a clock, what should a program say when one of those facts is missing?

The repository is a deliberately narrow experiment. It calculates a synthetic fare in integer cents, chooses one of two dated rules, and preserves `UNKNOWN` when route geometry is unavailable. The source and a separately written reference implementation are run against the same labelled cases. The aim is to make the decision visible and reproducible before a more capable system, a generated PCD, or an AI coding agent depends on it.

This is not a city-fare product. It does not reconstruct trips, identify passengers, query a map, or claim coverage of a public tariff. The fixtures are synthetic and contain no passenger, GPS, or external trip data. The experiment is a compact place to study one kind of software meaning and the evidence required to trust it.

## The scene

Imagine a cab leaving a wet avenue after the evening rush. The meter knows that the trip began on 10 June 2024. It has a route classified as zone A, three miles of distance, ten minutes of elapsed time, and congestion enabled. The fare rule in force on that date says:

```text
base       275 cents
per mile    55 cents
per minute  25 cents
congestion 250 cents in zone A
```

The calculation is explicit:

```text
275 + (3 × 55) + (10 × 25) + 250 = 940 cents
```

The useful part is not the arithmetic. The useful part is the boundary around it. If the route is unavailable, the program must not quietly decide that the cab was outside the charging zone. It returns:

```json
{
  "status": "UNKNOWN",
  "reason": "route geometry is not available"
}
```

An unknown route is a state in the protocol, not a zero-mile trip and not a guess. That distinction is the experiment.

![Evening traffic through the rain-streaked windshield of a taxi](docs/figures/field.jpg)

## What this repository tests

Meter Map freezes a small contract in `src/fare.js` and compares it with `baseline/fare-reference.mjs`, an independently written table-driven oracle. The two files do not call each other and do not share the fare calculation. Agreement is therefore a useful check on these labelled fixtures, while remaining bounded evidence.

The contract currently includes:

- integer, non-negative, safe `Number` values for miles and minutes;
- dates in `YYYY-MM-DD` form;
- two dated rules beginning on 2024-01-01 and 2025-01-01;
- zones `A` and `B`;
- a congestion surcharge in zone A;
- a deliberate `UNKNOWN` state when `routeKnown` is false;
- a declared protocol of USD cents, represented as the integer unit `cent`.

The rule table is part of the candidate source. The date lookup selects the latest rule whose start date is not later than the trip date. A date before the first rule is rejected. The source checks the shape of the date, so even `2025-02-31` passes that check. It rejects unsupported zones, fractional measurements, negative distances or durations, and unsafe input integers. It does not check the final sum for overflow beyond the safe integer range.

The implementation has no network, filesystem, clock, map, or database access. A call receives a plain object and returns a plain object or raises a typed error. That makes its inputs inspectable and keeps the experiment suitable for a later source-to-PCD comparison.

### What happens if the flag disappears?

All four cases set `routeKnown` explicitly. Remove just that field from the first record and the programs disagree. The source defaults it to true, while the reference treats the absent field as false. Try this from the repository root.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { calculateFare } from './src/fare.js'
import { referenceFare } from './baseline/fare-reference.mjs'
const [{ input }] = JSON.parse(readFileSync('fixtures/cases.json', 'utf8'))
delete input.routeKnown
console.log(calculateFare(input), referenceFare(input))
JS
```

One answer is 940 cents. The other is `UNKNOWN`. Should the caller have to supply evidence that the route was known? Decide that before choosing a default. Until then, supply the flag explicitly when comparing the implementations.

## A four-case story

The fixture file contains three checks and one reserved holdout. Each case is named, labelled, and checked against both implementations.

![A visual summary of the four Meter Map fixture outcomes, including the unknown-route negative control](docs/figures/results.svg)

### 1. Known route, peak zone

The 2024 case described above has a known route, zone A, congestion, three miles, and ten minutes. Both source and oracle return `OK`, `940` cents, the 2024 rule, and zone A.

### 2. A rule changes at midnight

At precisely `2025-01-01`, a trip in zone B with no distance, time, or congestion charge selects the new rule. The result is `300` cents. The boundary is important because a date comparison that uses the previous rule would still look plausible on an ordinary trip.

### 3. Route geometry is missing

The negative control has the same date, zone, distance, duration, and congestion as a known-route case, but `routeKnown` is false. It returns `UNKNOWN` with the reason that route geometry is unavailable. No fare is invented. This is a failure mode that a test expecting only numeric outputs would miss.

### 4. Reserved holdout

The holdout uses the 2025 rule with eight miles, twelve minutes, congestion, and zone A. Its expected result is `1330` cents. It remains in the fixture set so future source changes cannot be judged only against the examples that guided the implementation.

The complete inputs and expected outputs are in [`fixtures/cases.json`](fixtures/cases.json). The labels are part of the evidence record. They explain why a result exists and which boundary it exercises.

## The implementation

The public entrypoint is [`src/fare.js`](src/fare.js). It exposes `calculateFare` and a frozen protocol descriptor:

```js
{ name: "meter-map-fare-v1", currency: "USD", unit: "cent" }
```

The source is intentionally ordinary JavaScript. The experiment is interested in meaning and traceability, not in making a miniature framework.

The calculation follows this shape:

```mermaid
flowchart TD
  A[Input object] --> B{Route known?}
  B -- no --> U[UNKNOWN: route geometry unavailable]
  B -- yes --> C[Validate zone]
  C --> D[Select latest dated rule]
  D --> E[Check measurements and compute subtotal]
  E --> F{Congestion and zone A?}
  F -- yes --> G[Add surcharge]
  F -- no --> H[Keep subtotal]
  G --> I[Return OK with integer cents]
  H --> I
```

The order matters. A missing route is not allowed to flow into a numeric expression. A date is not allowed to select a rule until it has the required shape. Measurements are not rounded. These are small choices, yet each one changes what an operator could explain later.

## Independent reference and negative controls

[`baseline/fare-reference.mjs`](baseline/fare-reference.mjs) uses a separate `Map` of dated rules, its own date lookup, and independent arithmetic. It is not a copy of the source module with names changed. The test runner compares source output with both the fixture expectation and the oracle output.

The test suite also includes three deliberate break attempts:

1. A one-cent disagreement must be observable. The suite asserts that the correct result is not the same as a fabricated `941`-cent result.
2. A date before the first rule must throw a `RangeError` instead of selecting the first available rule.
3. A fractional distance must throw a `RangeError` instead of being rounded or silently accepted.

The unknown-route fixture is an additional negative control. It does not ask whether a numeric fare is close. It checks that the program refuses to claim knowledge it does not have.

Run the local evidence with:

```bash
npm test
```

The command runs the four labelled cases, source/oracle comparison, the boundary controls, the missing-route state, and the deliberate disagreement. It does not access a network or download a dataset.

## Data provenance and licensing boundary

The experiment was inspired by public taxi-fare data and rule documentation. The candidate source is recorded in [`experiment.json`](experiment.json) and [`data/README.md`](data/README.md):

<https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page>

No NYC trip record is included here. No passenger identifier, location trace, or external trip is needed to run the test. The link is a provenance lead for a future, separately reviewed data import. Before importing anything, the project must record the retrieval date, source revision, licence, content hash, and the separation between training material and a holdout.

The name “Meter Map” describes the experiment. It does not imply affiliation with a transport authority, a taxi operator, or a city tariff. The current rule values are synthetic fixtures selected for a deterministic test.

## How this relates to BRIK64

BRIK64 is building Logic Infrastructure for software decisions. A source file contains the decisions that a system will make. A Logic Blueprint is a way to make those decisions, their inputs, their evidence, and their unresolved boundaries visible to engineers and agents.

Meter Map is a small reference project for that workflow. The natural future path is:

```text
source JavaScript
      ↓
bounded extraction
      ↓
PCD describing fare decisions
      ↓
checks and evidence
      ↓
Logic Blueprint
```

The `pcd/` directory is reserved for generated artifacts and signed Blueprint metadata. It contains no hand-written PCD seed and no claimed generated result in this branch. That boundary is deliberate. A PCD generated later must retain a link to the source revision, input cases, compiler or CLI version, and content hashes. A generated artifact should be reviewed as an output of a reproducible process, not treated as an independent source of truth.

The current repository demonstrates the source contract and its independent reference. It does not claim that BRIK64 can extract arbitrary JavaScript, reconstruct a complete fare system, certify a route, or guarantee a correct fare under changing external data. `Number` arithmetic is the only numeric profile in scope. A future `BigInt` profile will need its own contract and evidence.

## A practical review protocol

If you are reviewing this project, start with the source and fixture together. Read the negative control before looking at the passing examples. Then run the tests from a clean checkout and compare the output with the expected values in the fixture.

For a source change, record:

- the commit and runtime version;
- the exact fixture file and its hash;
- the source and oracle results for every case;
- any new or removed input guard;
- whether the holdout was kept untouched;
- the reason for every `UNKNOWN`, error, or rejection.

The project protocol in [`docs/PROTOCOL.md`](docs/PROTOCOL.md) keeps unresolved obligations in the denominator. It asks future runs to pin the runtime, source, input hashes, tolerances, observable obligations, and CLI or engine versions. It also keeps external data, `BigInt`, and broader JavaScript coverage as separate profiles instead of silently expanding the claim.

## Contributing

Contributions are welcome when they preserve the experiment’s boundaries.

Good contributions include a new labelled fixture, an independently computed expectation, a negative control, a clearer provenance record, or a source change accompanied by an updated reference and evidence note. A proposed change should explain whether it changes the protocol, the source semantics, or only the presentation.

Please do not add real passenger records, GPS traces, credentials, or unlicensed datasets. Do not convert an `UNKNOWN` result to a guessed fare to make a chart look complete. Do not add a PCD by hand and describe it as generated. If a contribution broadens the source profile, give it a new profile name and new tests.

A minimal contribution loop is:

```bash
git clone --branch review/v0.1.8-reference https://github.com/brik64/meter-map.git
cd meter-map
npm test
```

Then inspect the source, fixture, oracle, and protocol together. The repository is small enough that the complete decision path should fit in one review.

## Status

The current branch is a private v0.1.8 reference experiment.

- Source/oracle agreement: local, labelled fixtures.
- Cases: three checks and one reserved holdout.
- Route data: synthetic only.
- PCDs: directory reserved for generated output; no prepared PCD claim.
- External validation: not part of this repository’s local test command.
- General JavaScript extraction: outside the current profile.

This status is intentionally narrower than a production claim. Reproducibility is useful only when the boundary of what was reproduced is visible.

## License and acknowledgements

This review branch has no standalone license file. Check permissions before reusing fixtures or visuals. The diagrams and fixture descriptions are authored for this experiment. If a future revision adds external material, its source, licence, retrieval date, and hash belong in the repository.

Meter Map is one small route into the larger BRIK64 question: when software makes a decision, can another engineer see what the decision meant, rebuild the artifact, and tell where the evidence stops?

---

*The cover and field scene are AI-generated illustrations. The chart uses the synthetic values in [the project fixtures](fixtures/cases.json).*
