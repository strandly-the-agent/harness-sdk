## Executive summary (all models) — primary = `recall`, baseline = `baseline`, sha `64bfc93ac`

| Model | Arm | Config | n | fail | calls | input tok (Δ) | fact recall (Δ) | bad-outcome judge (Δ) | fired | fell back | recall spread across reps | mean len |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | `baseline` | `baseline` | 216 | 0% | 3.16 | 17623 (—) | 67% (—) | — 0/0 (—) | 100% | — | 64%..69% (6pt) | 340 |
| all | `new` | `{"tree": "PR #6317 + fixes @ 64bfc93ac (adds query)"}` | 216 | 0% | 3.09 | 16931 (-4%) | 73% (+6pt) | — 0/0 (—) | 100% | — | 69%..82% (13pt) | 350 |

## Per model

| Model | Arm | Config | n | fail | calls | input tok (Δ) | fact recall (Δ) | bad-outcome judge (Δ) | fired | fell back | recall spread across reps | mean len |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `us.amazon.nova-micro-v1:0` | `baseline` | `baseline` | 54 | 0% | 2.94 | 18919 (—) | 31% (—) | — 0/0 (—) | 100% | — | 22%..44% (22pt) | 479 |
| `us.amazon.nova-micro-v1:0` | `new` | `{"tree": "PR #6317 + fixes @ 64bfc93ac (adds query)"}` | 54 | 0% | 2.85 | 16873 (-11%) | 46% (+14pt) | — 0/0 (—) | 100% | — | 33%..63% (30pt) | 460 |
| `us.amazon.nova-pro-v1:0` | `baseline` | `baseline` | 54 | 2% | 3.30 | 26257 (—) | 40% (—) | — 0/0 (—) | 100% | — | 22%..44% (22pt) | 216 |
| `us.amazon.nova-pro-v1:0` | `new` | `{"tree": "PR #6317 + fixes @ 64bfc93ac (adds query)"}` | 54 | 0% | 3.17 | 28725 (+9%) | 46% (+7pt) | — 0/0 (—) | 100% | — | 33%..67% (33pt) | 247 |
| `us.anthropic.claude-haiku-4-5-20251001-v1:0` | `baseline` | `baseline` | 54 | 0% | 3.31 | 16978 (—) | 94% (—) | — 0/0 (—) | 100% | — | 89%..100% (11pt) | 329 |
| `us.anthropic.claude-haiku-4-5-20251001-v1:0` | `new` | `{"tree": "PR #6317 + fixes @ 64bfc93ac (adds query)"}` | 54 | 0% | 3.20 | 13055 (-23%) | 100% (+6pt) | — 0/0 (—) | 100% | — | 100%..100% (0pt) | 334 |
| `us.anthropic.claude-sonnet-4-6` | `baseline` | `baseline` | 54 | 0% | 3.07 | 8338 (—) | 100% (—) | — 0/0 (—) | 100% | — | 100%..100% (0pt) | 336 |
| `us.anthropic.claude-sonnet-4-6` | `new` | `{"tree": "PR #6317 + fixes @ 64bfc93ac (adds query)"}` | 54 | 0% | 3.15 | 9071 (+9%) | 100% (+0pt) | — 0/0 (—) | 100% | — | 100%..100% (0pt) | 362 |

## Fire rate per arm per case (a trap case at 0% means the dataset does not trigger the knob)

| Case | has trap | `baseline` | `new` |
|---|---|---|---|
| `package-lock` | yes | 100% | 100% |
| `transcript` | yes | 100% | 100% |
| `design-doc` | yes | 100% | 100% |
| `test-output` | yes | 100% | 100% |
| `service-log` | yes | 100% | 100% |
| `sales-csv` | yes | 100% | 100% |
| `api-response` | yes | 100% | 100% |
| `control` | no | 100% | 100% |
| `k8s-config` | yes | 100% | 100% |

## Bad outcomes by case (bad/judged)

| Case | has trap | `baseline` | `new` |
|---|---|---|---|
| `package-lock` | yes | 0/0 | 0/0 |
| `transcript` | yes | 0/0 | 0/0 |
| `design-doc` | yes | 0/0 | 0/0 |
| `test-output` | yes | 0/0 | 0/0 |
| `service-log` | yes | 0/0 | 0/0 |
| `sales-csv` | yes | 0/0 | 0/0 |
| `api-response` | yes | 0/0 | 0/0 |
| `control` | no | 0/0 | 0/0 |
| `k8s-config` | yes | 0/0 | 0/0 |

## Decision (rule: `recall` beats baseline by more than baseline's rep range on a majority of models including the control `us.anthropic.claude-sonnet-4-6`; no model worse; input tokens ≤ +10%, fail and fallback rate ≤ +1pt on every model; every trap case fires)

| Arm | models better | models worse | per model | blockers | verdict |
|---|---|---|---|---|---|
| `new` | 0/4 | 0/4 | nova-micro-v1:0: same, nova-pro-v1:0: same, claude-haiku-4-5-20251001-v1:0: same, claude-sonnet-4-6: same | none | — no signal (inside noise) / keep baseline |

## Examples of bad outcomes (non-baseline arms)

