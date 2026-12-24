"""Merge both batches, rescore recall with a looser match applied identically to both arms:
case/punctuation/whitespace-insensitive ("18,420.55" == "18420.55", "Maria Chen" == "maria.chen"),
and "test_tax.py:212" counted when both "test_tax.py" and "212" appear."""
import json, re, sys
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
FACTS = {'service-log': ['db-replica-04', 'ERR_POOL_EXHAUSTED', 'req-7f3a9c'], 'design-doc': ['37 days', 'Priya Raman', 'ARCH-2291'],
  'package-lock': ['4.2.17', 'BSD-3-Clause'], 'transcript': ['SOC2', 'March 14', 'Dana', 'Acme Logistics'], 'sales-csv': ['KX-5530', 'Nordics', '18420.55'],
  'test-output': ['test_checkout_tax_rounding', 'test_tax.py:212', '10.07', '10.06'], 'api-response': ['u_88213', 'chargeback_fraud', 'm.okafor@example.net'],
  'k8s-config': ['3584Mi', 'v2.14.9-hotfix2', 'pool-highmem-b'], 'control': ['maria.chen', 'r-5521', 'CHG-7730'],
  'multi-incident': ['db-replica-04', 'v2.14.9-hotfix2'], 'multi-accounts': ['u_88213', 'chargeback_fraud', '37 days'],
  'multi-meeting': ['Dana', 'Acme Logistics', 'test_checkout_tax_rounding']}
PARTS = {'test_tax.py:212': ['test_tax.py', '212']}
def hit(out, fact): return all(norm(p) in norm(out) for p in PARTS.get(fact, [fact]))
files = sys.argv[1:-1]; dst = open(sys.argv[-1], 'w')
meta = json.loads(open(files[0]).readline())
meta['arms'] = {'baseline': {'tree': 'main @ 72826a08b (pattern/line_range, reference required)'}, 'new': {'tree': 'PR #6317 @ 85b134907 (query, reference-less search)'}}
meta['reps'] = 3 * len(files); dst.write(json.dumps(meta) + '\n')
for i, f in enumerate(files):
    for line in list(open(f))[1:]:
        r = json.loads(line)
        r['model_id'] = r.pop('model'); r['case_id'] = r.pop('case'); r['has_trap'] = r.pop('trap'); r['rep'] += 3 * i
        facts = FACTS[r['case_id']]; missed = [x for x in facts if not hit(r['output'], x)]
        r['fact_recall_strict'] = r['fact_recall']
        r['fact_recall'] = None if not r['output'] else round((len(facts) - len(missed)) / len(facts), 3); r['facts_missed'] = missed
        dst.write(json.dumps(r) + '\n')
