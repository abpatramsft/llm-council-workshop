---
sidebar_position: 1
---

# 1. What Task 3 unlocks

Task 3 adds a **collapsible "Custom Instructions" panel** at the top of the chat area. Users can type a per-member instruction, and that instruction is injected into every request to that model (or agent).

## Why it's interesting

Up to now, every council member sees only the user's question. With custom instructions, you can:

- Tell `Mistral-Large-3` to be terse, and `gpt-4.1-mini` to be detailed
- Give the Chairman a specific persona ("respond as if writing for an executive audience")
- Pin a research framework to the whole council ("always consider failure modes first")

## The one-line change you'll make

Stop the backend again and restart it with **no arg** — the default mode enables everything:

```bash
uv run python -m backend.main
```

Banner now shows both flags lit:

```text
┌─────────────────────────────────────────┐
│  LLM Council – mode: all                │
│  Agents:              ✓                 │
│  Instructions:        ✓                 │
└─────────────────────────────────────────┘
```

Refresh the browser. The **Custom Instructions** panel is now above the chat area, and the sidebar still has the LLM/Agents toggle from Task 2.

## What flipped

Only one thing changed compared to Task 2's `llm-agents` mode: `ENABLE_INSTRUCTIONS` is now `True`. That single boolean controls two paths:

1. **Backend** — `request.instructions` is no longer discarded; it gets passed into every council stage, where helpers (`_build_messages`, `_prepend_instruction`) inject it as a system message.
2. **Frontend** — `/api/features` now returns `{ agents: true, instructions: true }`, which lights up the `<InstructionsPanel>` component.

The next two pages walk through both halves.

Next: [How the instructions flag flows in the backend →](./backend-edits)
