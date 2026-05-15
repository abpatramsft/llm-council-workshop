---
sidebar_position: 3
---

# 3. Walk through the baseline code

Before running anything, let's understand how the 3-stage council works in code. Open `backend/council.py` — this is the heart of the app.

## The three stages

### Stage 1 — Collect first opinions

`stage1_collect_responses` broadcasts the user's question to all `COUNCIL_MODELS` in parallel and gathers their replies.

```python title="backend/council.py"
async def stage1_collect_responses(user_query: str, *, instructions=None):
    messages = [{"role": "user", "content": user_query}]
    responses = await query_models_parallel(COUNCIL_MODELS, messages)

    stage1_results = []
    for model, response in responses.items():
        if response is not None:
            stage1_results.append({
                "model": model,
                "response": response.get('content', '')
            })
    return stage1_results
```

`query_models_parallel` lives in `backend/llmrouter.py` and uses `asyncio.gather` to fan out the calls. Each call uses `AsyncAzureOpenAI` with `DefaultAzureCredential`.

### Stage 2 — Peer rankings

`stage2_collect_rankings` shows every council member the *anonymized* answers from Stage 1 and asks each to rank them. Anonymization (Response A, B, C…) prevents models from playing favorites with their own outputs.

The prompt template is in the same function — search for `ranking_prompt = f"""...`. Note the strict "FINAL RANKING:" format requirement, which `parse_ranking_from_text` then extracts deterministically.

### Stage 3 — Chairman synthesis

`stage3_synthesize_final` packages Stages 1 + 2 into a single prompt for the `CHAIRMAN_MODEL` (gpt-4.1) and asks it to write the final answer.

```python title="backend/council.py"
chairman_prompt = f"""You are the Chairman of an LLM Council...
Original Question: {user_query}

STAGE 1 - Individual Responses:
{stage1_text}

STAGE 2 - Peer Rankings:
{stage2_text}

Your task as Chairman is to synthesize..."""
```

## How a request flows

When the user hits Send in the UI, this is the call chain:

```text
frontend/src/App.jsx
  └─ api.sendMessageStream(...)
       └─ POST /api/conversations/:id/message/stream
            └─ backend/main.py  → event_generator()
                 ├─ stage1_collect_responses()  → SSE 'stage1_complete'
                 ├─ stage2_collect_rankings()   → SSE 'stage2_complete'
                 └─ stage3_synthesize_final()   → SSE 'stage3_complete'
```

The backend streams **Server-Sent Events** (one per stage) so the UI can render each stage as soon as it finishes, instead of waiting for the whole council to complete.

## How features get progressively enabled

Open `backend/features.py` — that's the on/off switch for Tasks 2 and 3:

```python title="backend/features.py"
ENABLE_AGENTS: bool = False          # Task 2
ENABLE_INSTRUCTIONS: bool = False    # Task 3

def configure(mode: str) -> None:
    global ENABLE_AGENTS, ENABLE_INSTRUCTIONS
    if mode == "llm":
        ENABLE_AGENTS = False
        ENABLE_INSTRUCTIONS = False
    elif mode == "llm-agents":
        ENABLE_AGENTS = True
        ENABLE_INSTRUCTIONS = False
    else:  # "all" or default
        ENABLE_AGENTS = True
        ENABLE_INSTRUCTIONS = True
```

The CLI entry point in `backend/__main__.py` calls `features.configure(mode)` before starting uvicorn, so by the time any request arrives, the flags are set.

Every place the code branches on agents-vs-LLM or instructions-on-vs-off reads those flags:

```python title="backend/main.py — inside send_message_stream"
use_agents = features.ENABLE_AGENTS and request.mode == "web-agents"
instructions = request.instructions if features.ENABLE_INSTRUCTIONS else None
```

And the frontend learns the active flags by fetching a tiny `/api/features` endpoint on mount, then conditionally renders the UI bits that only make sense when those features are on.

You don't need to touch any of this for Task 1 — running with `llm` mode (next page) keeps both flags `False` and you get exactly the baseline.

## Configuration

The models the council uses are defined in one place, `backend/config.py`:

```python title="backend/config.py"
COUNCIL_MODELS = [
    "Mistral-Large-3",
    "DeepSeek-V3.2",
    "gpt-4.1-mini",
]
CHAIRMAN_MODEL = "gpt-4.1"
```

If your model deployments are named differently, edit this file. Otherwise, no changes needed.

Next: [Run it! →](./run-it)
