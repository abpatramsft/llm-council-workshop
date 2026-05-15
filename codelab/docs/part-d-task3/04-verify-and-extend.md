---
sidebar_position: 4
---

# 4. Verify and extend

## Restart the backend in `all` mode

If you haven't already:

```bash
# Terminal 1 — Ctrl+C, then
uv run python -m backend.main
```

Banner:

```text
┌─────────────────────────────────────────┐
│  LLM Council – mode: all                │
│  Agents:              ✓                 │
│  Instructions:        ✓                 │
└─────────────────────────────────────────┘
```

No change to Terminal 2 (frontend) — Vite will keep running. Hard-refresh the browser tab so it picks up the new `/api/features` response.

## Try it

1. Click **+ New Conversation**
2. Expand the **Custom Instructions** panel at the top of the chat area
3. Give each council member a different style. Examples:
   - `Mistral-Large-3` → *"Be extremely terse. One sentence per point. No preamble."*
   - `DeepSeek-V3.2` → *"Be exhaustive. Cover edge cases and counterarguments."*
   - `gpt-4.1-mini` → *"Respond in the voice of a skeptical reviewer."*
   - `gpt-4.1` (Chairman) → *"Open with the strongest disagreement, then synthesize."*
4. Ask the same question (try: *"Should a small team adopt microservices?"*)

You should see the styles take effect visibly in Stage 1, and the Chairman's synthesis in Stage 3 should reflect its own instruction.

## Switch to Agents mode

Click **Agents** in the sidebar toggle. The **Custom Instructions** panel now lists the **agent names** (`council-gpt4o`, `council-deepseek`, `council-gpt4-1-mini`, `chairman`) instead of model names. Same idea — type a few and rerun.

:::info Checkpoint — Task 3 done
✅ **Custom Instructions** panel appears at the top of the chat
✅ Field labels match the active mode (model names in LLM mode, agent names in Agents mode)
✅ Different instructions visibly change the Stage 1 outputs
✅ Empty fields are ignored (no system message injected — backend takes the fast path)
:::

## You shipped the whole tutorial

You now have:

- A **3-stage council** that gets multiple LLM opinions, has them peer-rank each other, and synthesizes a final answer
- A **toggle** between direct LLM calls and Foundry Agents
- A **per-member instructions** UI for steering each council member at runtime
- And the underlying pattern: **one CLI flag → one feature-flag boolean → conditional UI + conditional backend branching** — that you can copy to add Task 4, 5, … of your own.

## Where to go next

A few directions worth exploring:

### 1. Tune the council membership

Edit `backend/config.py`:

```python
COUNCIL_MODELS = [...]      # add a 4th, swap one out
CHAIRMAN_MODEL = "gpt-4o"   # change who synthesizes
```

Make sure each deployment exists in Foundry (or add it). No code changes needed elsewhere.

### 2. Tweak the prompts

The ranking and synthesis prompts in `backend/council.py` are plain f-strings. Try:

- Asking rankers for a **confidence score** per response
- Asking the Chairman to **flag disagreements** before synthesizing
- Switching to a **rubric** (accuracy / clarity / completeness) instead of a single ranking

### 3. Add a Task 4 — persist instructions per-conversation

Right now `customInstructions` is React state and resets on refresh. Add a `PATCH /api/conversations/:id` endpoint, then load + restore instructions when a conversation is opened. Use the same flag pattern: `ENABLE_PERSISTED_INSTRUCTIONS` in `features.py`.

### 4. Add tools to the Chairman

In Foundry, give your `chairman` agent access to a tool (web search, custom function). The `agentrouter.py` invocation path will pick that up automatically — Foundry handles tool calls server-side.

### 5. Stream tokens inside a stage

Today each stage streams as a unit. For long Chairman responses, swap `query_model` to a streaming variant and emit `stage3_token` events. The frontend SSE plumbing already exists — only the backend stage function changes.

---

If anything in this codelab was confusing, missing, or wrong, please file an issue on the repo. The fastest way to improve a tutorial is to hear where readers got stuck.

**Thanks for building with us!**
