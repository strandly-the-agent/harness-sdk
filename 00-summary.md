# retrieve_context: `query` (PR #6317 + fixes) vs `pattern`/`line_range` only (main)

**Verdict: no signal by the pre-stated rule.** Across 432 runs the new arm is +6pt recall overall, but no
model clears its own baseline rep spread. The capable control (Sonnet 4.6) is at 100% on both arms
(ceiling). Nothing got worse beyond noise, and input tokens are 4% lower overall.

| Arm | n | fact recall (Δ) | input tok/run (Δ) | model calls/run | fail | spread across reps | verdict |
|---|---|---|---|---|---|---|---|
| `baseline` (main 4a7f0651e: pattern / line_range) | 216 | 67% | 17,623 | 3.16 | 0% | 64–69% (6pt) | — |
| `new` (7982de6cb~1 = 64bfc93ac: adds query) | 216 | 73% (+6pt) | 16,931 (−4%) | 3.09 | 0% | 69–82% (13pt) | — no signal |

Per model (recall base → new, input tokens Δ; baseline rep spread in brackets):

- nova-micro: 31% → 46% (+14pt) [22pt], tokens −11%
- nova-pro: 40% → 46% (+7pt) [22pt], tokens +9%
- haiku-4.5: 94% → 100% (+6pt) [11pt], tokens −23%
- sonnet-4.6 (control): 100% → 100% (0pt) [0pt], tokens +9%

Decision rule (written before the run): adopt when recall beats baseline by more than the baseline's
rep range on a majority of models, including the control; no model worse; tokens within +10%; every
trap case fires. **Not met**: the control is saturated and the small models are too noisy. The offload
fired in 100% of runs.

## Takeaways

1. **Models use `query` when they have it.** Sonnet used it in 42 of 54 runs and Haiku in 30 of 54, mostly
   instead of `pattern`. When the new arm used `query`, recall was 93% (97 runs).
2. **Where it helped: questions phrased differently from the text.** On the transcript ("why was the
   launch date changed"), Haiku went from 50% to 100%. On the baseline, Haiku's pattern guesses missed
   and it concluded twice that "the document contains no such information".
3. **Haiku also got cheaper:** −23% input tokens, because it stopped dumping the full content (11 → 1 runs)
   and results were smaller (9.9k → 6.1k chars returned per run).
4. **For Sonnet, `pattern` already finds everything** on this dataset, so `query` changes only cost: +9%
   tokens and 2.3k → 3.9k chars per run. A query result is a 2,400-token budget of sections; a precise
   grep is smaller.
5. **Nova models mostly don't search either way.** They dump the full content or answer from the preview,
   and their deltas sit inside a 22–33pt rep spread. One regression to note: nova-micro on k8s-config
   went 50% → 11%. In most of those runs it never called retrieval and answered from the preview, so this
   is model behaviour rather than a tool result.

## What would give a signal

Harder cases for capable models (paraphrased questions with no shared identifiers, several facts
spread across sections), and more reps on Haiku, the one model showing a consistent effect with low
spread.

## Setup

- **Arms.** Each arm imports the whole TS SDK from its own tree: main at `4a7f0651e` (the PR's merge-base),
  and the PR with fixes at `64bfc93ac`. The only later commit, `7982de6cb`, only moves the
  `context_lines` cap to query-only, and no run passed `context_lines > 20`.
- **Agent.** `new Agent({ contextManager: 'auto' })` with a `read_document` tool. The `auto` preset
  truncates tool results over 1,500 tokens to a 750-token preview plus `[ref: …]`, and registers
  `retrieve_context`. The system prompt asks for exact identifiers. The model-call cap was 14 and was
  never hit.
- **Dataset.** 9 cases (`cases.ts`): a service log, a design doc, a package-lock, a meeting transcript, a
  sales CSV, CI test output, an API JSON response and k8s YAML, with 2–4 planted facts each, buried at
  60–80% depth among look-alike distractors. Six cases are past the 40k-char full-retrieval ceiling.
  Control: the facts are in the preview.
- **Models.** `us.amazon.nova-micro-v1:0`, `us.amazon.nova-pro-v1:0`,
  `us.anthropic.claude-haiku-4-5-20251001-v1:0`, and `us.anthropic.claude-sonnet-4-6` as the control.
  us-west-2. 6 reps, run as 2 batches of 3.
- **Scoring.** Deterministic recall of planted facts, matched case-, punctuation- and space-insensitively
  (`18,420.55` = `18420.55`). `test_tax.py:212` counts when both `test_tax.py` and `212` appear. The
  same scorer is applied to both arms (`rescore.py`), and `fact_recall_strict` keeps the original exact
  substring score. No LLM judge.
