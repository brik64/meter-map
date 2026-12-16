# Release comparison · meter-map

## v0.1.8 · first extraction baseline

[Source](https://github.com/brik64/meter-map/tree/7fb068ca18d9520b023dd66e885dc18b937822e2) · [CLI](https://github.com/brik64/brik64/releases/tag/v0.1.8) · profile `js-fare-v1`

The signed macOS arm64 CLI and Workspace produced matching case hashes and outcomes for this profile. PASS means the observed integer matched the case expectation. A missing flag produces 940 cents where the reference expects UNKNOWN (encoded as 0). An explicit false flag and an absent property are different inputs.

| Case | Expected | Observed | Verdict | PCD SHA-256 |
| --- | ---: | ---: | --- | --- |
| normal_known_route | 940 | 940 | PASS | `4fc6d9f6332e8258d495e11e27e52b0ba79036ff7565f0f396866fd4e54cd12c` |
| rule_boundary | 300 | 300 | PASS | `3a8ad7dd7ffacb6073e25ef95096684df5ba381acb600e3c447c9a3915ddaec4` |
| unknown_route | 0 | 0 | PASS | `464b21cbf9e989a4411e5a018094ed28f62c935f9e57245ef1f9f6936732fe15` |
| holdout_peak | 1330 | 1330 | PASS | `e49ed3032380f8778aa24a851fc27da18430640cedb3263cfd3a4f9b27f6af20` |
| missing_route_flag_reject | 0 | 940 | REJECT | `4fc6d9f6332e8258d495e11e27e52b0ba79036ff7565f0f396866fd4e54cd12c` |

Source digest `5347dc177795fc7af44aad7cb59bb0446891cbad9917075c60835057c7f59126`

Case contract digest `856b9b67e6c26eae08642f03f105c77ebf208c6317ef9325821566465a7ad87b`

## Next run

Append the date, release, engine identity, source commit, profile, unsupported paths and per-case CLI and Workspace evidence. Keep the table above intact. Repeat both versions on identical inputs if the source or contract changes. Record unchanged results explicitly. Investigate any changed hash, lost case or new decision before classifying a regression or improvement.

For each available emission target, keep the PCD digest, compiler and runtime versions, generated code digest and independent tests. Report unsupported paths, build errors, runtime failures and counterexamples. A match on a closed case only establishes that case.
