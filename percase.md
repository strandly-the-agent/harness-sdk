| Case | nova-micro base→new | nova-pro base→new | haiku-4-5-2025 base→new | sonnet-4-6 base→new |
|---|---|---|---|---|
| `service-log` | 0%→33% | 0%→17% | 100%→100% | 100%→100% |
| `design-doc` | 100%→100% | 100%→100% | 100%→100% | 100%→100% |
| `package-lock` | 33%→67% | 0%→17% | 100%→100% | 100%→100% |
| `transcript` | 0%→50% | 0%→17% | 50%→100% | 100%→100% |
| `sales-csv` | 0%→0% | 0%→0% | 100%→100% | 100%→100% |
| `test-output` | 0%→50% | 67%→83% | 100%→100% | 100%→100% |
| `api-response` | 0%→0% | 0%→0% | 100%→100% | 100%→100% |
| `k8s-config` | 50%→11% | 83%→83% | 100%→100% | 100%→100% |
| `control` | 100%→100% | 100%→100% | 100%→100% | 100%→100% |

| Model | Arm | runs using query | pattern | full dump | no retrieval | retrieval calls/run | chars returned/run |
|---|---|---|---|---|---|---|---|
| nova-micro | baseline | 0/54 | 17/54 | 25/54 | 14/54 | 0.98 | 22,622 |
| nova-micro | new | 18/54 | 5/54 | 16/54 | 15/54 | 0.87 | 17,363 |
| nova-pro | baseline | 0/54 | 6/54 | 46/54 | 7/54 | 1.30 | 45,334 |
| nova-pro | new | 7/54 | 7/54 | 40/54 | 7/54 | 1.17 | 33,822 |
| haiku-4-5-2025 | baseline | 0/54 | 47/54 | 11/54 | 6/54 | 1.31 | 9,945 |
| haiku-4-5-2025 | new | 30/54 | 25/54 | 1/54 | 6/54 | 1.20 | 6,113 |
| sonnet-4-6 | baseline | 0/54 | 48/54 | 0/54 | 6/54 | 1.07 | 2,334 |
| sonnet-4-6 | new | 42/54 | 18/54 | 0/54 | 6/54 | 1.15 | 3,922 |

new-arm runs that used query: 97, mean recall 93%; ctx>20 with query: 0
