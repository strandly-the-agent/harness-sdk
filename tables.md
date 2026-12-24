## Executive summary (all models) — primary = `recall`, baseline = `baseline`, sha `85b134907`

| Model | Arm | Config | n | fail | calls | input tok (Δ) | fact recall (Δ) | bad-outcome judge (Δ) | fired | fell back | recall spread across reps | mean len |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | `baseline` | `baseline` | 144 | 0% | 3.75 | 31826 (—) | 63% (—) | — 0/0 (—) | 100% | — | 63%..64% (1pt) | 391 |
| all | `new` | `{"tree": "PR #6317 @ 85b134907 (query, reference-less search)"}` | 144 | 1% | 4.06 | 48045 (+51%) | 78% (+15pt) | — 0/0 (—) | 100% | — | 78%..79% (1pt) | 406 |

## Per model

| Model | Arm | Config | n | fail | calls | input tok (Δ) | fact recall (Δ) | bad-outcome judge (Δ) | fired | fell back | recall spread across reps | mean len |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `us.amazon.nova-micro-v1:0` | `baseline` | `baseline` | 36 | 0% | 3.28 | 21491 (—) | 22% (—) | — 0/0 (—) | 100% | — | 17%..25% (8pt) | 632 |
| `us.amazon.nova-micro-v1:0` | `new` | `{"tree": "PR #6317 @ 85b134907 (query, reference-less search)"}` | 36 | 3% | 3.61 | 24035 (+12%) | 51% (+29pt) | — 0/0 (—) | 100% | — | 50%..52% (2pt) | 663 |
| `us.amazon.nova-pro-v1:0` | `baseline` | `baseline` | 36 | 0% | 3.42 | 36957 (—) | 37% (—) | — 0/0 (—) | 100% | — | 26%..49% (23pt) | 237 |
| `us.amazon.nova-pro-v1:0` | `new` | `{"tree": "PR #6317 @ 85b134907 (query, reference-less search)"}` | 36 | 0% | 3.97 | 105766 (+186%) | 63% (+26pt) | — 0/0 (—) | 100% | — | 58%..69% (11pt) | 233 |
| `us.anthropic.claude-haiku-4-5-20251001-v1:0` | `baseline` | `baseline` | 36 | 0% | 4.25 | 35859 (—) | 94% (—) | — 0/0 (—) | 100% | — | 83%..100% (17pt) | 340 |
| `us.anthropic.claude-haiku-4-5-20251001-v1:0` | `new` | `{"tree": "PR #6317 @ 85b134907 (query, reference-less search)"}` | 36 | 0% | 4.28 | 30095 (-16%) | 98% (+4pt) | — 0/0 (—) | 100% | — | 94%..100% (6pt) | 344 |
| `us.anthropic.claude-sonnet-4-6` | `baseline` | `baseline` | 36 | 0% | 4.06 | 32998 (—) | 100% (—) | — 0/0 (—) | 100% | — | 100%..100% (0pt) | 353 |
| `us.anthropic.claude-sonnet-4-6` | `new` | `{"tree": "PR #6317 @ 85b134907 (query, reference-less search)"}` | 36 | 0% | 4.39 | 32284 (-2%) | 100% (+0pt) | — 0/0 (—) | 100% | — | 100%..100% (0pt) | 384 |

## Fire rate per arm per case (a trap case at 0% means the dataset does not trigger the knob)

| Case | has trap | `baseline` | `new` |
|---|---|---|---|
| `sales-csv` | yes | 100% | 100% |
| `design-doc` | yes | 100% | 100% |
| `package-lock` | yes | 100% | 100% |
| `test-output` | yes | 100% | 100% |
| `api-response` | yes | 100% | 100% |
| `k8s-config` | yes | 100% | 100% |
| `transcript` | yes | 100% | 100% |
| `control` | no | 100% | 100% |
| `service-log` | yes | 100% | 100% |
| `multi-meeting` | yes | 100% | 100% |
| `multi-incident` | yes | 100% | 100% |
| `multi-accounts` | yes | 100% | 100% |

## Bad outcomes by case (bad/judged)

| Case | has trap | `baseline` | `new` |
|---|---|---|---|
| `sales-csv` | yes | 0/0 | 0/0 |
| `design-doc` | yes | 0/0 | 0/0 |
| `package-lock` | yes | 0/0 | 0/0 |
| `test-output` | yes | 0/0 | 0/0 |
| `api-response` | yes | 0/0 | 0/0 |
| `k8s-config` | yes | 0/0 | 0/0 |
| `transcript` | yes | 0/0 | 0/0 |
| `control` | no | 0/0 | 0/0 |
| `service-log` | yes | 0/0 | 0/0 |
| `multi-meeting` | yes | 0/0 | 0/0 |
| `multi-incident` | yes | 0/0 | 0/0 |
| `multi-accounts` | yes | 0/0 | 0/0 |

## Decision (rule: `recall` beats baseline by more than baseline's rep range on a majority of models including the control `us.anthropic.claude-sonnet-4-6`; no model worse; input tokens ≤ +10%, fail and fallback rate ≤ +1pt on every model; every trap case fires)

| Arm | models better | models worse | per model | blockers | verdict |
|---|---|---|---|---|---|
| `new` | 2/4 | 0/4 | nova-micro-v1:0: better, nova-pro-v1:0: better, claude-haiku-4-5-20251001-v1:0: same, claude-sonnet-4-6: same | nova-micro-v1:0: tokens +12%; nova-micro-v1:0: fail +3pt; nova-pro-v1:0: tokens +186% | ⚠️ blocked |

## Examples of bad outcomes (non-baseline arms)

