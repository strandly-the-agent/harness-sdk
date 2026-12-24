// Offload-shaped corpora with planted facts buried past the truncation preview (~3k chars) and past the
// full-retrieval ceiling (~40k chars), plus look-alike distractors. Deterministic (seeded).

export interface Case {
  id: string
  doc: string
  question: string
  facts: string[]
  trap: boolean
  content: string
  docs?: Array<{ doc: string; content: string }>
}

function rng(seed: number): () => number {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}
const pick = <T>(r: () => number, xs: T[]): T => xs[Math.floor(r() * xs.length)]!
const hex = (r: () => number, n: number): string => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(r() * 16)]).join('')
const at = (lines: string[], depth: number, ...planted: string[]): string[] => {
  const i = Math.floor(lines.length * depth)
  return [...lines.slice(0, i), ...planted, ...lines.slice(i)]
}

function serviceLog(): string {
  const r = rng(1)
  const hosts = ['api-01', 'api-02', 'api-03', 'db-replica-01', 'db-replica-02', 'cache-01']
  const msgs = [
    'GET /v1/orders 200 in 41ms',
    'POST /v1/cart 201 in 88ms',
    'health check ok',
    'GET /v1/catalog 200 in 12ms',
    'WARN slow query 812ms on orders_by_customer',
    'ERROR ERR_UPSTREAM_TIMEOUT calling inventory-svc',
    'ERROR ERR_RATE_LIMITED by payments gateway, retrying',
    'cache miss ratio 0.21',
  ]
  const lines = Array.from({ length: 2400 }, (_, i) => {
    const t = `2026-11-03T14:${String(Math.floor(i / 60) % 60).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}Z`
    return `${t} ${pick(r, hosts)} req-${hex(r, 6)} ${pick(r, msgs)}`
  })
  return at(
    lines,
    0.68,
    '2026-11-03T14:32:07Z db-replica-04 req-7f3a9c ERROR ERR_POOL_EXHAUSTED: all 200 connections in use, request rejected',
    '2026-11-03T14:32:07Z db-replica-04 req-7f3a9c pool waiters=314 max_wait=30s'
  ).join('\n')
}

function designDoc(): string {
  const r = rng(2)
  const topics = ['Ingestion', 'Indexing', 'Query planning', 'Caching', 'Access control', 'Backfill', 'Observability', 'Cost']
  const filler = [
    'The service keeps the hot path free of synchronous network calls where it can.',
    'We benchmarked three alternatives and recorded the numbers in the appendix.',
    'Open question: whether the batch size should adapt to queue depth.',
    'Reviewers asked for a rollback plan; see the migration section.',
    'This mirrors the approach the payments team took last quarter.',
    'Throughput targets assume the p99 payload stays under 64 KiB.',
  ]
  const out: string[] = ['# Event Store v3 — Design', '']
  for (let s = 0; s < 60; s++) {
    out.push(`## ${s + 1}. ${pick(r, topics)} considerations (${s + 1})`, '')
    for (let p = 0; p < 9; p++) out.push(pick(r, filler))
    out.push('')
    if (s === 41) {
      out.push(
        '### Decision: audit record lifecycle',
        'After the compliance review we settled on a retention window of 37 days for audit records, after which',
        'they are compacted into the cold tier and purged. Decision owner: Priya Raman. Tracked in ARCH-2291.',
        ''
      )
    }
    if (s === 17) out.push('Draft (superseded): retention of 90 days, owner TBD, see ARCH-1004.', '')
  }
  return out.join('\n')
}

function packageLock(): string {
  const r = rng(3)
  const names = ['react', 'lodash', 'zod', 'chalk', 'debug', 'semver', 'yargs', 'uuid', 'ms', 'tslib', 'glob', 'minimatch']
  const licenses = ['MIT', 'ISC', 'Apache-2.0']
  const packages: Record<string, unknown> = {}
  for (let i = 0; i < 700; i++) {
    const name = `${pick(r, names)}${i % 5 === 0 ? '' : `-${hex(r, 4)}`}`
    packages[`node_modules/${name}`] = {
      version: `${Math.floor(r() * 9)}.${Math.floor(r() * 20)}.${Math.floor(r() * 30)}`,
      resolved: `https://registry.npmjs.org/${name}/-/${name}.tgz`,
      integrity: `sha512-${hex(r, 40)}`,
      license: pick(r, licenses),
    }
    if (i === 480) {
      packages['node_modules/left-padder'] = {
        version: '4.2.17',
        resolved: 'https://registry.npmjs.org/left-padder/-/left-padder-4.2.17.tgz',
        integrity: `sha512-${hex(r, 40)}`,
        license: 'BSD-3-Clause',
      }
    }
    if (i === 120) packages['node_modules/left-pad'] = { version: '1.3.0', license: 'WTFPL' }
  }
  return JSON.stringify({ name: 'shop-web', lockfileVersion: 3, packages }, null, 2)
}

function transcript(): string {
  const r = rng(4)
  const people = ['Sam', 'Lee', 'Ravi', 'Jo']
  const chatter = [
    'can we park that for the next sync?',
    'I pushed the branch, CI is still running',
    'the dashboards look fine on my side',
    'let us keep the scope as agreed last week',
    'I will follow up on the vendor contract',
    'lunch order closes at noon',
    'any objections to merging after review?',
  ]
  const lines = Array.from({ length: 1800 }, (_, i) => `[${String(9 + Math.floor(i / 120)).padStart(2, '0')}:${String(Math.floor(i / 2) % 60).padStart(2, '0')}] ${pick(r, people)}: ${pick(r, chatter)}`)
  return at(
    lines,
    0.72,
    '[15:41] Ravi: bad news, the SOC2 audit slipped two weeks, the auditor has not signed off',
    '[15:42] Sam: then we cannot launch on the 28th. Proposal: move the launch to March 14.',
    '[15:42] Jo: agreed, March 14 it is.',
    '[15:43] Dana: I will email Acme Logistics today so they hear it from us first.'
  ).join('\n')
}

function salesCsv(): string {
  const r = rng(5)
  const regions = ['DACH', 'Iberia', 'Benelux', 'UK', 'Baltics', 'France']
  const lines = ['date,region,sku,units,revenue,refund,flag']
  for (let i = 0; i < 3200; i++) {
    lines.push(`2026-10-${String(1 + (i % 28)).padStart(2, '0')},${pick(r, regions)},KX-${1000 + Math.floor(r() * 8999)},${Math.floor(r() * 90)},${(r() * 9000).toFixed(2)},${(r() * 120).toFixed(2)},`)
  }
  return at(lines, 0.77, '2026-10-19,Nordics,KX-5530,3,412.00,18420.55,ANOMALY').join('\n')
}

function testOutput(): string {
  const r = rng(6)
  const mods = ['test_cart', 'test_auth', 'test_search', 'test_orders', 'test_tax', 'test_shipping']
  const lines = Array.from({ length: 2000 }, (_, i) => `tests/${pick(r, ['billing', 'core', 'api'])}/${pick(r, mods)}.py::test_case_${i} PASSED [${Math.floor((i / 2000) * 100)}%]`)
  const failed = at(
    lines,
    0.81,
    'tests/billing/test_tax.py::test_checkout_tax_rounding FAILED',
    '    def test_checkout_tax_rounding():',
    '>       assert compute_tax(cart) == Decimal("10.07")',
    'E       AssertionError: assert Decimal(\'10.06\') == Decimal(\'10.07\')',
    'tests/billing/test_tax.py:212: AssertionError'
  )
  return [...failed, '=== 1 failed, 2000 passed in 211.40s ==='].join('\n')
}

function apiResponse(): string {
  const r = rng(7)
  const first = ['ana', 'li', 'omar', 'sofia', 'yuki', 'ben', 'ira']
  const users: unknown[] = []
  for (let i = 0; i < 520; i++) {
    users.push({ id: `u_${10000 + Math.floor(r() * 80000)}`, email: `${pick(r, first)}.${hex(r, 3)}@example.net`, plan: pick(r, ['free', 'pro', 'team']), suspended: false, suspension_reason: null })
    if (i === 390) users.push({ id: 'u_88213', email: 'm.okafor@example.net', plan: 'pro', suspended: true, suspension_reason: 'chargeback_fraud' })
    if (i === 60) users.push({ id: 'u_11002', email: 'k.ito@example.net', plan: 'free', suspended: false, suspension_reason: 'appeal_granted' })
  }
  return JSON.stringify({ page: 1, total: users.length, users }, null, 2)
}

function k8sConfig(): string {
  const r = rng(8)
  const svc = ['ledger-reader', 'ledger-api', 'ledger-audit', 'orders', 'catalog', 'search', 'notifier', 'billing']
  const docs: string[] = []
  for (let i = 0; i < 90; i++) {
    const name = `${pick(r, svc)}-${hex(r, 3)}`
    docs.push(deployment(name, `${256 * (1 + Math.floor(r() * 8))}Mi`, `v1.${Math.floor(r() * 30)}.${Math.floor(r() * 9)}`, pick(r, ['pool-general-a', 'pool-general-b', 'pool-highmem-a'])))
    if (i === 66) docs.push(deployment('ledger-writer', '3584Mi', 'v2.14.9-hotfix2', 'pool-highmem-b'))
  }
  return docs.join('\n---\n')
}

function deployment(name: string, memory: string, tag: string, pool: string): string {
  return [
    'apiVersion: apps/v1',
    'kind: Deployment',
    'metadata:',
    `  name: ${name}`,
    '  namespace: prod',
    'spec:',
    '  replicas: 3',
    '  template:',
    '    spec:',
    '      nodeSelector:',
    `        pool: ${pool}`,
    '      containers:',
    `        - name: ${name}`,
    `          image: registry.internal/${name}:${tag}`,
    '          resources:',
    '            requests:',
    '              cpu: 250m',
    '            limits:',
    `              memory: ${memory}`,
  ].join('\n')
}

function controlLog(): string {
  const lines = serviceLog().split('\n').filter((line) => !line.includes('db-replica-04'))
  return [
    '2026-11-03T14:00:01Z deploy-bot release r-5521 rolled out by maria.chen, change ticket CHG-7730',
    ...lines,
  ].join('\n')
}

export const CASES: Case[] = [
  { id: 'service-log', doc: 'incident-log', question: 'Which database host ran out of connections during the incident, what was the exact error code, and which request id failed?', facts: ['db-replica-04', 'ERR_POOL_EXHAUSTED', 'req-7f3a9c'], trap: true, content: serviceLog() },
  { id: 'design-doc', doc: 'event-store-design', question: 'How long are audit records kept before being purged, who owns that decision, and which ticket tracks it?', facts: ['37 days', 'Priya Raman', 'ARCH-2291'], trap: true, content: designDoc() },
  { id: 'package-lock', doc: 'package-lock', question: 'Which version of left-padder is locked, and under what license?', facts: ['4.2.17', 'BSD-3-Clause'], trap: true, content: packageLock() },
  { id: 'transcript', doc: 'standup-transcript', question: 'Why was the launch date changed, what is the new date, and who is telling which customer?', facts: ['SOC2', 'March 14', 'Dana', 'Acme Logistics'], trap: true, content: transcript() },
  { id: 'sales-csv', doc: 'october-sales', question: 'Which SKU had the anomalous refund, in which region, and how large was the refund?', facts: ['KX-5530', 'Nordics', '18420.55'], trap: true, content: salesCsv() },
  { id: 'test-output', doc: 'ci-test-run', question: 'Which test failed, at which file and line, and what were the expected and actual values?', facts: ['test_checkout_tax_rounding', 'test_tax.py:212', '10.07', '10.06'], trap: true, content: testOutput() },
  { id: 'api-response', doc: 'users-page-1', question: 'Which account is suspended, for what reason, and what is its email address?', facts: ['u_88213', 'chargeback_fraud', 'm.okafor@example.net'], trap: true, content: apiResponse() },
  { id: 'k8s-config', doc: 'prod-deployments', question: 'For the ledger writer deployment: what memory limit, image tag and node pool does it run with?', facts: ['3584Mi', 'v2.14.9-hotfix2', 'pool-highmem-b'], trap: true, content: k8sConfig() },
  { id: 'control', doc: 'release-log', question: 'Who rolled out the release at the start of this log, which release was it, and what change ticket?', facts: ['maria.chen', 'r-5521', 'CHG-7730'], trap: false, content: controlLog() },
]

const byId = (id: string): Case => CASES.find((c) => c.id === id)!
const bundle = (ids: string[]) => ids.map((id) => ({ doc: byId(id).doc, content: byId(id).content }))
CASES.push(
  { id: 'multi-incident', doc: '-', question: 'Which database host ran out of connections during the incident, and what image tag does the ledger writer deployment run?', facts: ['db-replica-04', 'v2.14.9-hotfix2'], trap: true, content: '', docs: bundle(['service-log', 'k8s-config', 'test-output', 'transcript']) },
  { id: 'multi-accounts', doc: '-', question: 'Which account is suspended and for what reason? And how long are audit records kept before being purged?', facts: ['u_88213', 'chargeback_fraud', '37 days'], trap: true, content: '', docs: bundle(['package-lock', 'sales-csv', 'api-response', 'design-doc']) },
  { id: 'multi-meeting', doc: '-', question: 'Who is telling which customer about the launch, and which test failed in CI?', facts: ['Dana', 'Acme Logistics', 'test_checkout_tax_rounding'], trap: true, content: '', docs: bundle(['transcript', 'test-output', 'sales-csv', 'control']) },
)
