---
sidebar_position: 2
---

# 2. How the instructions flag flows through the backend

Again — **no edits**. Read along to understand what `ENABLE_INSTRUCTIONS = True` actually does.

## Step 1 — The flag gates whether instructions reach the council

In `backend/main.py`, every council call uses this guard:

```python title="backend/main.py — send_message_stream"
use_agents = features.ENABLE_AGENTS and request.mode == "web-agents"
instructions = request.instructions if features.ENABLE_INSTRUCTIONS else None
```

When `ENABLE_INSTRUCTIONS` is `False` (Tasks 1 and 2), `instructions` is **always** `None` regardless of what the frontend sent. The council functions accept the parameter but skip the per-model branching.

When `ENABLE_INSTRUCTIONS` is `True` (the default `all` mode), the user's `request.instructions` dict — e.g. `{"Mistral-Large-3": "Be terse.", "gpt-4.1": "Synthesize, then disagree."}` — flows into every stage.

## Step 2 — `council.py` injects them as a system message

For **direct LLM mode**, instructions are prepended as a `system` role message:

```python title="backend/council.py"
def _build_messages(user_content, model=None, instructions=None):
    msgs = []
    if instructions and model and instructions.get(model):
        msgs.append({"role": "system", "content": instructions[model]})
    msgs.append({"role": "user", "content": user_content})
    return msgs
```

Each stage decides between two paths based on whether *any* instructions are set:

```python title="backend/council.py — stage1_collect_responses"
if instructions and any(instructions.get(m) for m in COUNCIL_MODELS):
    # Per-model messages — each model gets its own (optional) system prompt
    tasks = [
        query_model(m, _build_messages(user_query, m, instructions))
        for m in COUNCIL_MODELS
    ]
    raw = await asyncio.gather(*tasks)
    responses = {m: r for m, r in zip(COUNCIL_MODELS, raw)}
else:
    # Broadcast the same message to all models (the fast path)
    messages = [{"role": "user", "content": user_query}]
    responses = await query_models_parallel(COUNCIL_MODELS, messages)
```

The `else` branch is the original Task 1 path — preserved verbatim so that the "no instructions set" case stays maximally efficient.

## Step 3 — `agent_council.py` does the same thing differently

Foundry Agents don't accept a separate `system` role over the API, so for agent mode we inline the instruction into the user message:

```python title="backend/agent_council.py"
def _prepend_instruction(message, agent_name, instructions=None):
    if instructions and instructions.get(agent_name):
        return f"[System Instruction: {instructions[agent_name]}]\n\n{message}"
    return message
```

And in the agent stages:

```python title="backend/agent_council.py — agent_stage1_collect_responses"
if instructions and any(instructions.get(a) for a in COUNCIL_AGENTS):
    tasks = [
        query_agent(a, _prepend_instruction(user_query, a, instructions))
        for a in COUNCIL_AGENTS
    ]
    raw = await asyncio.gather(*tasks)
    responses = {a: r for a, r in zip(COUNCIL_AGENTS, raw)}
else:
    responses = await query_agents_parallel(COUNCIL_AGENTS, user_query)
```

Same shape, different injection mechanism — the agent sees the instruction as part of its prompt instead of as a separate system message.

## Step 4 — Chairman gets the same treatment

The Chairman stage uses `_build_messages` (LLM mode) or `_prepend_instruction` (agent mode) too — so the Chairman can have its own steering instruction independent of the council members.

## Why split the if/else like that?

You might wonder why the code doesn't just always call `_build_messages` and let the empty-instructions case fall through. Two reasons:

1. **`query_models_parallel` is a single `asyncio.gather` over a shared messages list.** The per-model path needs each model to see different messages, so it has to fan out manually. Different code shape, kept separate for clarity.
2. **The fast path is the common case.** Most requests won't have any instructions set; keeping the simpler call alive avoids paying the per-model construction cost for nothing.

## Mental model

```text
ENABLE_INSTRUCTIONS = True
        │
        ▼
POST /message/stream  { content, mode, instructions: { model_a: "...", model_b: "..." } }
        │
        ▼
instructions = request.instructions     (not None anymore)
        │
        ├──► (LLM path)    council.py    →  _build_messages prepends "system" message
        └──► (Agent path)  agent_council →  _prepend_instruction inlines into user message
```

Next: [How the flag flows in the frontend →](./frontend-edits)
