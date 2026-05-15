---
sidebar_position: 1
---

# 1. Clone the starter repo

The starter code lives in the **`llm-council/`** folder of this codelab's repo. Clone it once and we'll work inside that folder for the rest of the tutorial.

```bash
git clone https://github.com/abpatramsft/llm-council-demo.git
cd llm-council
```


## What's in the folder

```text
llm-council/
├── README.md          # Quick reference (you can skim this)
├── TUTORIAL.md        # The text version of this codelab
├── infra/             # Bicep template that provisions Azure infra
│   ├── main.bicep
│   └── ai-services.bicep
├── backend/           # FastAPI app — the council orchestration
│   ├── __main__.py    # CLI entry: parses the mode flag, prints banner
│   ├── features.py    # Feature flags + `configure(mode)`
│   ├── main.py        # FastAPI routes; branches on flags at request time
│   ├── council.py     # 3-stage orchestration via direct LLM calls
│   ├── agent_council.py  # 3-stage orchestration via Foundry Agents
│   ├── llmrouter.py
│   ├── agentrouter.py
│   └── config.py
├── frontend/          # React + Vite UI
│   └── src/
├── data/conversations/  # JSON conversation storage (created at runtime)
├── pyproject.toml     # Python deps (managed by uv)
└── start.sh           # Convenience script to launch backend + frontend
```

## Open it in your editor

```bash
code .
```

Take a minute to skim. The two files worth opening first are:

- **`backend/features.py`** — two booleans + a setter. That's the whole flag system.
- **`backend/main.py`** — the FastAPI routes; this is where the flags get consulted to decide which code path runs.

You won't need to edit either during the codelab — Tasks 2 and 3 are unlocked by a CLI flag, not code edits.

:::tip Skim `backend/features.py`
That's the on/off switch the rest of the app reads from. Two booleans + a `configure(mode)` function — that's the entire flag system. Part B's code walkthrough comes back to it.
:::

Next: [Deploy the Azure infrastructure →](./bicep-deploy)
