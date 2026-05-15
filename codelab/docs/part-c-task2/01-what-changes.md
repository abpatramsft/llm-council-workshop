---
sidebar_position: 1
---

# 1. What Task 2 unlocks

In Task 2 you'll switch on **Agents mode**. The sidebar gains an **LLM / Agents** toggle, and when the user picks **Agents**, the council routes through **Azure AI Foundry Agents** instead of direct model calls.

## Prerequisites

- [x] [Part A · Step 4](../part-a-platform/foundry-agents) — the four agents are created in your Foundry project
- [x] `AZURE_PROJECT_ENDPOINT` is set in `.env`
- [x] Task 1 (Part B) works end-to-end

## The one-line change you'll make

Stop the backend (Ctrl+C in Terminal 1) and restart it with the `llm-agents` flag instead of `llm`:

```bash
uv run python -m backend.main llm-agents
```

The banner now shows:

```text
┌─────────────────────────────────────────┐
│  LLM Council – mode: llm-agents         │
│  Agents:              ✓                 │
│  Instructions:        ✗                 │
└─────────────────────────────────────────┘
```

Refresh the browser. The **LLM / Agents** toggle is now in the sidebar.

That's it. No code edits, no uncommented blocks. The next two pages explain *how* a single CLI argument can light up that whole UI affordance.

## What's happening underneath

Three things flip when you pass `llm-agents`:

1. **`features.ENABLE_AGENTS` becomes `True`** in `backend/features.py`.
2. **The frontend fetches `/api/features`** on mount and now sees `{ agents: true, instructions: false }`.
3. **The Sidebar renders the toggle** because its render is gated on `features?.agents`.

When the user picks **Agents** in the toggle and sends a message, the backend handler in `main.py` sees `request.mode == "web-agents"` *and* `features.ENABLE_AGENTS == True`, so `use_agents` evaluates to `True` and the request flows through `agent_council.py` (which talks to Foundry's Project SDK) instead of `council.py` (direct OpenAI-compatible calls).

In **`llm` mode**, even if a stale frontend somehow sent `mode: "web-agents"`, the backend ignores it because `features.ENABLE_AGENTS` is `False`. The flag is the source of truth.

Next: [How the flag flows in the backend →](./backend-edits)
