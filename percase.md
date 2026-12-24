| Case | nova-micro base→new | nova-pro base→new | haiku-4-5-20 base→new | sonnet-4-6 base→new |
|---|---|---|---|---|
| `service-log` | 0%→0% | 0%→67% | 100%→100% | 100%→100% |
| `design-doc` | 100%→100% | 100%→100% | 100%→100% | 100%→100% |
| `package-lock` | 33%→67% | 0%→33% | 100%→100% | 100%→100% |
| `transcript` | 0%→67% | 0%→67% | 67%→100% | 100%→100% |
| `sales-csv` | 0%→0% | 0%→0% | 100%→100% | 100%→100% |
| `test-output` | 25%→67% | 92%→100% | 100%→100% | 100%→100% |
| `api-response` | 0%→0% | 0%→0% | 100%→100% | 100%→100% |
| `k8s-config` | 0%→89% | 33%→56% | 100%→100% | 100%→100% |
| `control` | 100%→100% | 100%→100% | 100%→100% | 100%→100% |
| `multi-incident` | 0%→50% | 33%→100% | 100%→100% | 100%→100% |
| `multi-accounts` | 0%→0% | 33%→33% | 67%→78% | 100%→100% |
| `multi-meeting` | 0%→56% | 56%→100% | 100%→100% | 100%→100% |

| Model | Arm | query | no-reference | pattern | full dump | no retrieval | retrievals/run | chars returned/run | in-tok/run |
|---|---|---|---|---|---|---|---|---|---|
| nova-micro | baseline | 0/36 | 0/36 | 11/36 | 7/36 | 18/36 | 0.64 | 11,810 | 21,491 |
| nova-micro | new | 21/36 | 13/36 | 5/36 | 8/36 | 10/36 | 1.11 | 12,307 | 24,035 |
| nova-pro | baseline | 0/36 | 0/36 | 11/36 | 23/36 | 6/36 | 1.22 | 32,964 | 36,957 |
| nova-pro | new | 19/36 | 13/36 | 5/36 | 14/36 | 4/36 | 1.89 | 44,492 | 105,766 |
| haiku-4-5-20 | baseline | 0/36 | 0/36 | 32/36 | 3/36 | 4/36 | 1.61 | 6,606 | 35,859 |
| haiku-4-5-20 | new | 28/36 | 1/36 | 15/36 | 0/36 | 3/36 | 1.64 | 7,017 | 30,095 |
| sonnet-4-6 | baseline | 0/36 | 0/36 | 33/36 | 0/36 | 3/36 | 1.47 | 10,594 | 32,998 |
| sonnet-4-6 | new | 30/36 | 6/36 | 19/36 | 1/36 | 3/36 | 1.64 | 7,464 | 32,284 |

New-arm runs with a no-reference call: 33, mean recall 79%
nova-pro new test-output 1388907 14 [{}, {}, {'max_tokens': 5000}, {'max_tokens': 10000}]
nova-pro new test-output 1380809 14 [{}, {'max_tokens': 5000}, {'max_tokens': 10000}, {'max_tokens': 20000}]
nova-pro new multi-accounts 91364 7 [{'query': 'Which account is suspended and for what reason?'}, {'query': 'How long are audit records kept before being purged?'}]
nova-pro new multi-meeting 63118 4 [{'query': 'who is telling which customer about the launch'}, {'query': 'which test failed in CI'}]
nova-pro new multi-meeting 62278 4 [{'query': 'Who is telling which customer about the launch?'}, {'query': 'Which test failed in CI?'}]
