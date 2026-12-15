# Acceptance

Negative control: A trip with unknown route cannot prove whether it crossed a charging zone.

`node tests/test.mjs` checks source/oracle agreement, exact integer cents, date and zone boundaries, unknown-route refusal and a deliberate oracle disagreement. It does not prove NYC tariff coverage or route reconstruction.
