---
sidebar_position: 4
---

# 4. Try Agents mode

Time to actually exercise it.

## Restart the backend

In **Terminal 1**, stop the current backend (Ctrl+C) and restart it with the `llm-agents` flag:

```bash
uv run python -m backend.main llm-agents
```

You should see the banner update:

```text
┌─────────────────────────────────────────┐
│  LLM Council – mode: llm-agents         │
│  Agents:              ✓                 │
│  Instructions:        ✗                 │
└─────────────────────────────────────────┘
```

Frontend doesn't need restarting — Vite's still running and the only thing that changes there is what `/api/features` returns.

## Refresh the browser

Refresh `http://localhost:5173`. The **Mode** toggle should now appear in the sidebar with two buttons: **LLM** and **Agents**.

### Regression check — LLM mode still works

1. Click **+ New Conversation**
2. Confirm **LLM** is the active toggle (it's the default)
3. Ask a question

Behaviour should be identical to Task 1. If it's not, the `else:` branch in `main.py` got tangled — check `backend/main.py` against the snippets in [page 2](./backend-edits).

### Agents mode

1. Click **Agents** in the toggle
2. Click **+ New Conversation** (so the new mode applies to a fresh thread)
3. Ask a question

A few things to look at:

- **Backend logs.** You'll see calls to `query_agents_parallel` / `query_agent` instead of the OpenAI-compatible model client. Each call hits the Foundry Project endpoint.
- **Stage 1 tab labels.** They show **agent names** (`council-gpt4o`, `council-deepseek`, `council-gpt4-1-mini`), not model names. These are the names from `backend/config.py` → `COUNCIL_AGENTS`.
- **Stage 3 Chairman** is now labelled `chairman` (the agent), not `gpt-4.1` (the model).

:::info Checkpoint — Task 2 done
✅ Sidebar shows the **LLM / Agents** toggle
✅ LLM mode behaves identically to Task 1
✅ Agents mode produces all three stages, sourced from your Foundry agents
✅ Switching the toggle and starting a new conversation routes correctly
:::

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Toggle still missing after refresh | Browser cached `/api/features` response | Hard-refresh (Ctrl+Shift+R) or open DevTools → disable cache |
| Agents call hangs forever | `AZURE_PROJECT_ENDPOINT` not set or wrong | Check `.env` matches the Foundry project endpoint exactly |
| **`403` / "PrincipalDoesNotHavePermission"** on agent call | Missing **Azure AI User** role on the project (the Bicep template only grants you the OpenAI User role on the *account*) | Apply the role assignment in [Part A · Step 4 — Optional RBAC fix](../part-a-platform/foundry-agents#optional--fix-agent-call-permissions-only-if-needed), then wait ~2 minutes |
| `Agent not found: council-gpt4o` | Agent name mismatch with Foundry | Make sure published agent names match `backend/config.py` → `COUNCIL_AGENTS` |
| `Version 2 not found` on agent call | Agent on a different published version | Update `AGENT_VERSIONS` in `backend/agentrouter.py` |
| Got `Unknown mode 'llm-agent'` | Typo (singular) | The flag is `llm-agents` (plural) |

## What you've just unlocked

Same 3-stage council, now with two interchangeable execution paths:

- **Direct LLM calls** — fastest, simplest, model is "raw"
- **Foundry Agents** — slightly slower, but each agent encapsulates a system prompt, tools, and config you can change in the portal without redeploying

That's the foundation for Task 3, where we'll let the user **override** each agent's (or model's) instructions at request time.

Next: [Part D · Custom Instructions →](../part-d-task3/instructions-panel)
