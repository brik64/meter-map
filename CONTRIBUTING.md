# Forking and experimenting

This repository is a bounded BRIK64 reference experiment. Forks are welcome for learning, comparison and Logic Blueprint experiments. It is not a general-purpose library or a promise of upstream integration.

## Before changing anything

1. Read the README and [docs/PROTOCOL.md](docs/PROTOCOL.md).
2. Keep the synthetic fixtures, the independent reference and the source contract identifiable.
3. Keep holdouts and negative controls intact. Do not edit an expected result merely to make a run pass.
4. Do not add credentials, personal data, operational telemetry or material with an unknown licence.
5. Keep generated PCDs and Blueprint output in a separate review directory. Never describe a hand-written PCD as generated.

## Run the experiment

```bash
npm test
```

Record the source revision, runtime, fixture hash and the exact observed result when comparing a fork with another version.

## Scope of changes

A useful fork may add a labelled fixture, a negative control, an independent reference check, provenance notes or a clearly bounded extraction experiment. Changes to semantics must explain the input, expected output, units and failure state. New language or domain support requires a new profile and new evidence.

This repository does not run an open collaboration programme. An upstream pull request is optional and is reviewed only when it fits the reference scope. A fork may keep its own experimental direction without waiting for or implying an upstream merge.

## AI-assisted work

If an agent changes the source or fixtures, review the diff, run the commands above and record which claims are supported by the result. Do not present BRIK64 extraction, validation or code generation as broader than the evidence in the repository.

## Reporting

For a reproducibility issue, include the commit, operating system, runtime, command, input case and complete observed output. Security reports should follow [SECURITY.md](SECURITY.md).
