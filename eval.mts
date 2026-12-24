// A/B: retrieve_context on main (pattern / line_range, reference required) vs PR #6317 @ 85b134907 (query, reference-less search).
// Each arm imports the whole SDK from its own tree; everything else is identical.
// Usage: tsx eval.mts smoke | tsx eval.mts <reps> [out.jsonl]
import { appendFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { CASES, type Case } from './cases.ts'

const ARMS: Record<string, { tree: string; sha: string }> = {
  baseline: { tree: '/mnt/workspace/review-r3/main/strands-ts/src', sha: '72826a08b' },
  new: { tree: '/mnt/workspace/r5/strands-ts/src', sha: '85b134907' },
}
const MODELS = [
  'us.amazon.nova-micro-v1:0',
  'us.amazon.nova-pro-v1:0',
  'us.anthropic.claude-haiku-4-5-20251001-v1:0',
  'us.anthropic.claude-sonnet-4-6',
]
const CONTROL_MODEL = 'us.anthropic.claude-sonnet-4-6'
const CONCURRENCY = 6
const MAX_MODEL_CALLS = 14
const MAX_RUNS = 600

const SYSTEM = 'You are a precise assistant. Use your tools to read documents. Answer the question concisely and quote exact identifiers, names and numbers from the document.'

const sdks: Record<string, any> = {}
async function sdk(arm: string): Promise<any> {
  sdks[arm] ??= await import(`${ARMS[arm]!.tree}/index.ts`)
  return sdks[arm]
}

function recall(text: string, facts: string[]): [number, string[]] {
  const missed = facts.filter((fact) => !text.toLowerCase().includes(fact.toLowerCase()))
  return [(facts.length - missed.length) / facts.length, missed]
}

async function runOne(modelId: string, arm: string, c: Case, rep: number): Promise<Record<string, unknown>> {
  const { Agent, BedrockModel, tool } = await sdk(arm)
  const { z } = await import('zod')
  const docs: Record<string, string> = c.docs ? Object.fromEntries(c.docs.map((d) => [d.doc, d.content])) : { [c.doc]: c.content }
  const readDocument = tool({
    name: 'read_document',
    description: 'Read a document by name. Returns its full text.',
    inputSchema: z.object({ name: z.string() }),
    callback: ({ name }: { name: string }) => docs[name] ?? `no document named ${name}; available: ${Object.keys(docs).join(', ')}`,
  })
  const model = new BedrockModel({ modelId, region: 'us-west-2', maxTokens: 2048 })
  let calls = 0
  const stream = model.stream.bind(model)
  model.stream = (...args: unknown[]) => {
    if (++calls > MAX_MODEL_CALLS) throw new Error(`model call cap ${MAX_MODEL_CALLS} reached`)
    return stream(...args)
  }
  const agent = new Agent({ model, tools: [readDocument], systemPrompt: SYSTEM, contextManager: 'auto', printer: false })

  const started = Date.now()
  let text = ''
  let exception: string | null = null
  let usage = { inputTokens: 0, outputTokens: 0 }
  try {
    let result
    if (c.docs) {
      const first = await agent.invoke(`Read each of these documents with read_document, one by one: ${Object.keys(docs).join(', ')}. Reply only "done" when finished.`)
      const u = first.metrics?.accumulatedUsage
      result = await agent.invoke(c.question)
      const v = result.metrics?.accumulatedUsage
      usage = { inputTokens: (u?.inputTokens ?? 0) + (v?.inputTokens ?? 0), outputTokens: (u?.outputTokens ?? 0) + (v?.outputTokens ?? 0) }
    } else {
      result = await agent.invoke(`Read the document "${c.doc}" and answer: ${c.question}`)
      usage = result.metrics?.accumulatedUsage ?? usage
    }
    text = result.lastMessage.content.filter((b: any) => b.type === 'textBlock').map((b: any) => b.text).join('\n')
  } catch (error) {
    exception = String(error).slice(0, 400)
  }

  const uses: Array<{ name: string; input: any }> = []
  let retrievalChars = 0
  let fired = false
  for (const message of agent.messages) {
    for (const block of message.content as any[]) {
      if (block.type === 'toolUseBlock') uses.push({ name: block.name, input: block.input })
      if (block.type === 'toolResultBlock') {
        const body = JSON.stringify(block.content)
        if (body.includes('[ref: ')) fired = true
        if (uses.find((u) => u.name === 'retrieve_context')) retrievalChars += body.length
      }
    }
  }
  const retrievals = uses.filter((u) => u.name === 'retrieve_context')
  const [factRecall, missed] = recall(text, c.facts)
  const record = {
    model: modelId,
    arm,
    case: c.id,
    rep,
    trap: c.trap,
    exception,
    failed: !text,
    latency_s: (Date.now() - started) / 1000,
    output: text,
    calls,
    input_tokens: usage.inputTokens ?? 0,
    output_tokens: usage.outputTokens ?? 0,
    errors: exception ? [exception] : [],
    fact_recall: text ? factRecall : null,
    facts_missed: missed,
    length_chars: text.length,
    extra: {
      fired,
      retrieval_calls: retrievals.length,
      used_query: retrievals.some((u) => u.input?.query),
      used_noref: retrievals.some((u) => !u.input?.reference),
      used_pattern: retrievals.some((u) => u.input?.pattern),
      used_full: retrievals.some((u) => !u.input?.query && !u.input?.pattern && !u.input?.line_range),
      retrieval_chars: retrievalChars,
      retrieval_inputs: retrievals.map((u) => u.input),
    },
    judge: { verdict: null },
  }
  console.log(
    `  ${modelId.padEnd(46)} ${arm.padEnd(8)} ${c.id.padEnd(13)} recall=${record.fact_recall} calls=${calls} in_tok=${record.input_tokens} retr=${retrievals.length} q=${record.extra.used_query} p=${record.extra.used_pattern} fired=${fired}${exception ? ' EXC ' + exception.slice(0, 80) : ''}`
  )
  return record
}

async function main(): Promise<void> {
  if (process.argv[2] === 'smoke') {
    for (const arm of Object.keys(ARMS)) console.log(JSON.stringify(await runOne(MODELS[Number(process.env.M ?? 3)]!, arm, CASES.find((c) => c.id === (process.env.CASE ?? 'service-log'))!, 0), null, 1).slice(0, 1800))
    return
  }
  const reps = Number(process.argv[2] ?? 3)
  const sha = execSync('git -C /mnt/workspace/r5 rev-parse --short HEAD').toString().trim()
  const out = process.argv[3] ?? `results-${sha}-${new Date().toISOString().replace(/[:.]/g, '')}.jsonl`
  const tasks: Array<[string, string, Case, number]> = []
  for (let rep = 0; rep < reps; rep++) for (const m of MODELS) for (const a of Object.keys(ARMS)) for (const c of CASES) tasks.push([m, a, c, rep])
  if (tasks.length > MAX_RUNS) throw new Error(`${tasks.length} runs > ${MAX_RUNS}`)
  console.log(`${tasks.length} runs -> ${out}`)
  writeFileSync(out, JSON.stringify({ region: 'us-west-2', sha, baseline: 'baseline', arms: ARMS, models: MODELS, control_model: CONTROL_MODEL, judge_models: [], reps }) + '\n', { flag: 'wx' })
  let next = 0
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < tasks.length) {
        const task = tasks[next++]!
        try {
          appendFileSync(out, JSON.stringify(await runOne(...task)) + '\n')
        } catch (error) {
          console.log(`harness error (not recorded): ${error}`)
        }
      }
    })
  )
  console.log(`wrote ${out}`)
}
await main()
