# Meter Map: experiment

## Question and bounded contract

Replay historic NYC taxi fare rules by date and zone; surface insufficient route data.

Current scope is integer-cent `Number` arithmetic, two dated rules, zones A/B and an explicit unknown-route state. It does not reconstruct routes or claim NYC tariff coverage.

## Reference

Check dated official rules against sampled trips and independently calculated boundary fixtures.

## Negative control

A trip with unknown route cannot prove whether it crossed a charging zone.

Pin runtime, source, input hashes, tolerances and observable obligations before measurement. Retain all unresolved obligations in the denominator. Compare source evolution against generated PCD with independent references and a holdout. Record CLI/motor versions and per-case outcomes. No manually authored PCD or fallback to the original for claimed automated coverage. No universal claims. BigInt and external trip data remain separate profiles.
