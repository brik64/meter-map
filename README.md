# Meter Map

**JavaScript | Urban mobility | private reference experiment**

Meter Map is a small, reproducible fare-rule experiment. It calculates a synthetic taxi fare with integer cents, selects a rule by service date and preserves `UNKNOWN` when route geometry is unavailable. The route drawing below is an authored illustration of the fixture, not a city map.

![Synthetic fare route](docs/meter-map.svg)

## What is runnable

`src/fare.js` is the source candidate. `baseline/fare-reference.mjs` is an independently written oracle. `fixtures/cases.json` freezes three training-style cases and one reserved holdout. `node tests/test.mjs` compares source and oracle, checks a rule boundary, rejects unsafe numeric input and exercises the unknown-route negative control.

```bash
npm test
```

The current result is bounded local evidence for four synthetic cases. It is not a reconstruction of NYC routes, a complete tariff implementation or evidence for JavaScript generally. No passenger, GPS or external trip data is bundled.

## Layout

- Source entrypoint: `src/fare.js`
- `data/`: provenance and licensing boundary; `fixtures/`: labelled sample and holdout
- `baseline/`: independent reference; `pcd/`: reserved for generated artifacts
- `tests/`: negative control and acceptance; `docs/`: scope, protocol and visual

Tracking: [BRIK64-311](https://linear.app/brik64/issue/BRIK64-311/javascript-number-y-bigint-como-perfiles-distintos). This experiment uses integer `Number` values only; `BigInt` is a separate future profile.
