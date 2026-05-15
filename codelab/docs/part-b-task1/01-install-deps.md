---
sidebar_position: 1
---

# 1. Install dependencies

You should still be inside the `llm-council/` folder from Part A. From here:

## Backend (Python + uv)

The project uses **[uv](https://docs.astral.sh/uv/)** to manage Python deps. From the repo root:

```bash
uv sync
```

This reads `pyproject.toml` + `uv.lock` and installs everything into a `.venv` folder. First run takes a minute; subsequent runs are instant.

:::tip What `uv sync` installs
The main runtime deps are FastAPI, uvicorn, `openai` (the SDK), `azure-identity` (for Entra auth), `azure-ai-projects` (for Foundry Agents), and `python-dotenv`. You don't need to install anything else.
:::

## Frontend (Node + npm)

```bash
cd frontend
npm install
cd ..
```

This installs React, Vite, react-markdown, and the few other packages the UI needs.

:::info Checkpoint
✅ A `.venv` folder appeared in the project root
✅ A `frontend/node_modules` folder exists
✅ No errors during install

If `uv sync` fails on Python version, you may have Python 3.9 or older — `pyproject.toml` requires 3.10+.
:::

Next: [Configure environment →](./configure-env)
