import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { readdir, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { Agent } from '../../agent/agent.js'
import { SessionManager } from '../../session/session-manager.js'
import { ContextManager } from '../context-manager.js'
import { InMemoryStorage } from '../../storage/in-memory-storage.js'
import { LocalFileStorage } from '../../storage/local-file-storage.js'
import { tool } from '../../tools/tool-factory.js'
import { TestModelProvider } from '../../__fixtures__/model-test-helpers.js'
import type { ModelStreamEvent } from '../../models/streaming.js'

async function* redactionTurn(): AsyncGenerator<ModelStreamEvent> {
  yield { type: 'modelMessageStartEvent', role: 'assistant' }
  yield { type: 'modelContentBlockStartEvent' }
  yield { type: 'modelContentBlockDeltaEvent', delta: { type: 'textDelta', text: 'Blocked.' } }
  yield { type: 'modelContentBlockStopEvent' }
  yield { type: 'modelMessageStopEvent', stopReason: 'guardrailIntervened' }
  yield { type: 'modelRedactionEvent', inputRedaction: { replaceContent: 'REDACTED' } }
}

async function filesUnder(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true })
  return entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name))
}

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8'))
}

describe('guardrail redaction of archived content', () => {
  let root: string

  beforeEach(() => {
    root = join(tmpdir(), `strands-test-${randomUUID()}`)
  })

  afterEach(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it.each([
    { name: 'inline', durable: false },
    { name: 'durable', durable: true },
  ])('redacts the archived prompt before the snapshot ($name)', async ({ durable }) => {
    const sessionRoot = join(root, 'sessions')
    const archiveRoot = join(root, 'archive')
    const agent = new Agent({
      model: new TestModelProvider(redactionTurn),
      sessionManager: new SessionManager({ sessionId: 's1', storage: new LocalFileStorage(sessionRoot) }),
      contextManager: durable ? { archive: { storage: new LocalFileStorage(archiveRoot) } } : 'auto',
      id: 'a1',
      printer: false,
    })

    const prompt = 'sensitive test prompt'
    await agent.invoke(prompt)

    for (const path of await filesUnder(root)) {
      expect(await readFile(path, 'utf8'), path).not.toContain(prompt)
    }

    const latest = (await filesUnder(sessionRoot)).find((path) => path.endsWith('snapshot_latest.json'))!
    const data = ((await readJson(latest)) as { data: Record<string, any> }).data
    const message = data.messages[0]
    expect(message.content).toStrictEqual([{ text: 'REDACTED' }])
    const key = `${message.trackingId}_0`
    if (durable) {
      expect(data.archive.location).toBe('external')
      const entry = (await filesUnder(archiveRoot)).find((path) => path.endsWith(key))!
      expect(await readJson(entry)).toStrictEqual({ text: 'REDACTED' })
    } else {
      expect(data.archive.entries[key]).toStrictEqual({ text: 'REDACTED' })
    }
  })

  it('redacts archived tool results', async () => {
    // A tool result is archived under its tool use id, so redacting its turn clears that key too.
    const toolOutput = 'sensitive tool output'
    const echo = tool({
      name: 'echo',
      description: 'Echo the value',
      inputSchema: z.object({ value: z.string() }),
      callback: (input) => input.value,
    })
    let calls = 0
    const agent = new Agent({
      model: new TestModelProvider(async function* () {
        if (calls++ > 0) {
          yield* redactionTurn()
          return
        }
        yield { type: 'modelMessageStartEvent', role: 'assistant' }
        yield { type: 'modelContentBlockStartEvent', start: { type: 'toolUseStart', name: 'echo', toolUseId: 'tu-1' } }
        yield {
          type: 'modelContentBlockDeltaEvent',
          delta: { type: 'toolUseInputDelta', input: JSON.stringify({ value: toolOutput }) },
        }
        yield { type: 'modelContentBlockStopEvent' }
        yield { type: 'modelMessageStopEvent', stopReason: 'toolUse' }
      }),
      tools: [echo],
      contextManager: { archive: { storage: new LocalFileStorage(root) } },
      id: 'a1',
      printer: false,
    })

    await agent.invoke('hello')

    for (const path of await filesUnder(root)) {
      expect(await readFile(path, 'utf8'), path).not.toContain(toolOutput)
    }

    const entry = (await filesUnder(root)).find((path) => path.endsWith('tu-1_0'))!
    expect(await readJson(entry)).toStrictEqual({ text: 'REDACTED' })
  })

  it('redacts the archive of the agent it fired on when the manager is shared', async () => {
    const shared = new ContextManager({ archive: { storage: new LocalFileStorage(root) } })
    const agentA = new Agent({
      model: new TestModelProvider(redactionTurn),
      contextManager: shared,
      id: 'a',
      printer: false,
    })
    await agentA.initialize()
    await new Agent({
      model: new TestModelProvider(redactionTurn),
      contextManager: shared,
      id: 'b',
      printer: false,
    }).initialize()

    const prompt = 'sensitive test prompt'
    await agentA.invoke(prompt)

    for (const path of await filesUnder(root)) {
      expect(await readFile(path, 'utf8'), path).not.toContain(prompt)
    }
  })
})

describe('shared ContextManager', () => {
  it("snapshots and restores each agent's own archive when the manager is shared", async () => {
    const storage = new InMemoryStorage()
    const shared = new ContextManager({ archive: { storage: new InMemoryStorage() } })
    const managerA = new SessionManager({ sessionId: 's1', storage })
    const agentA = new Agent({
      model: new TestModelProvider(redactionTurn),
      sessionManager: managerA,
      contextManager: shared,
      id: 'a',
      printer: false,
    })
    await agentA.initialize()
    const agentB = new Agent({
      model: new TestModelProvider(redactionTurn),
      sessionManager: new SessionManager({ sessionId: 's2', storage }),
      contextManager: shared,
      id: 'b',
      printer: false,
    })
    await agentB.initialize()
    await shared.archiveFor(agentA)!.loadSnapshot({ 'ref-a': { text: 'from a' } })
    await shared.archiveFor(agentB)!.loadSnapshot({ 'ref-b': { text: 'from b' } })
    await managerA.saveSnapshot({ target: agentA, isLatest: true })

    const restored = new Agent({
      model: new TestModelProvider(redactionTurn),
      sessionManager: new SessionManager({ sessionId: 's1', storage }),
      contextManager: shared,
      id: 'a',
      printer: false,
    })
    await restored.initialize()
    expect(await shared.archiveFor(restored)!.takeSnapshot()).toStrictEqual({ 'ref-a': { text: 'from a' } })
    expect(await shared.archiveFor(agentB)!.takeSnapshot()).toStrictEqual({ 'ref-b': { text: 'from b' } })
  })
})
