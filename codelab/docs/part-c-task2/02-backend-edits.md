---
sidebar_position: 2
---

# 2. How the agents flag flows through the backend

There are **no edits to make in this page** — read it to understand what the `llm-agents` flag is actually doing on the server side.

## Step 1 — CLI parses the mode

When you run `uv run python -m backend.main llm-agents`, the entry point picks up `sys.argv[1]` and hands it to `features.configure(mode)` *before* any FastAPI route is registered.

```python title="backend/__main__.py"
mode = sys.argv[1] if len(sys.argv) > 1 else "all"

if mode not in ("llm", "llm-agents", "all"):
    print(f"Unknown mode '{mode}'. Use: llm | llm-agents | (no arg for all)")
    sys.exit(1)

features.configure(mode)
# ... pretty banner ...

# Import app *after* configuring features so all modules see the flags
from .main import app
uvicorn.run(app, host="0.0.0.0", port=8001)
```

The comment *"Import app **after** configuring features"* is the load-bearing line — if `main.py` were imported first, its module-level code would close over the wrong flag values.

## Step 2 — `features.configure` flips the booleans

```python title="backend/features.py"
ENABLE_AGENTS: bool = False
ENABLE_INSTRUCTIONS: bool = False

def configure(mode: str) -> None:
    global ENABLE_AGENTS, ENABLE_INSTRUCTIONS
    if mode == "llm":
        ENABLE_AGENTS = False
        ENABLE_INSTRUCTIONS = False
    elif mode == "llm-agents":
        ENABLE_AGENTS = True
        ENABLE_INSTRUCTIONS = False
    else:  # "all"
        ENABLE_AGENTS = True
        ENABLE_INSTRUCTIONS = True
```

That's the whole flag store: two booleans + a setter.

## Step 3 — `/api/features` exposes them to the frontend

```python title="backend/main.py"
@app.get("/api/features")
async def get_features():
    """Return active feature flags so the frontend can adapt its UI."""
    return features.as_dict()  # {"agents": bool, "instructions": bool}
```

The frontend hits this once on mount (see the next page) and decides which UI bits to render.

## Step 4 — The request handler branches on the flag

This is the line that actually routes a request through agents vs. direct LLM calls:

```python title="backend/main.py — send_message_stream"
use_agents = features.ENABLE_AGENTS and request.mode == "web-agents"
instructions = request.instructions if features.ENABLE_INSTRUCTIONS else None
```

Read the `and` carefully — **both** must be true to flip into agent mode:

- `features.ENABLE_AGENTS` — server-side flag, set once at startup
- `request.mode == "web-agents"` — per-request, picked from the sidebar toggle

This double-gate means the frontend can't escalate. Even if a malicious or stale client sets `mode: "web-agents"` while the server is in `llm` mode, `use_agents` stays `False` and the request takes the LLM path.

Inside each of the three stages, the same pattern repeats:

```python title="backend/main.py — stage 1, repeats for 2 and 3"
if use_agents:
    stage1_results = await agent_stage1_collect_responses(
        request.content, instructions=instructions
    )
else:
    stage1_results = await stage1_collect_responses(
        request.content, instructions=instructions
    )
```

`agent_stage1_collect_responses` lives in `backend/agent_council.py` and uses the Azure AI Projects SDK (`AIProjectClient`) to invoke the published Foundry agents — that's why you set up the agents in Part A.

## Quick mental model

```text
CLI: "llm-agents"
   │
   ▼
features.configure()
   │
   ├─ ENABLE_AGENTS       = True
   └─ ENABLE_INSTRUCTIONS = False
        │
        ▼
GET /api/features  →  { agents: true, instructions: false }
        │                             │
        ▼                             ▼
Sidebar renders toggle        ChatInterface keeps panel hidden
        │
        ▼ (user picks "Agents", sends message)
POST /message/stream  { content, mode: "web-agents" }
        │
        ▼
use_agents = True AND "web-agents" == "web-agents" → True
        │
        ▼
agent_council.py  →  Foundry Agents
```

Next: [How the flag flows in the frontend →](./frontend-edits)
