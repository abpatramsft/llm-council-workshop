---
sidebar_position: 4
---

# 4. Run the baseline council

Time to run it. You'll need **two terminals** — one for the FastAPI backend, one for the Vite frontend.

## Terminal 1 — Backend

From the `llm-council/` project root, start the backend in **`llm` mode** — this is the Task 1 baseline (no agents, no custom instructions):

```bash
uv run python -m backend.main llm
```

You should see a feature-flag banner, then uvicorn:

```text
┌─────────────────────────────────────────┐
│  LLM Council – mode: llm                │
│  Agents:              ✗                 │
│  Instructions:        ✗                 │
└─────────────────────────────────────────┘
INFO:     Started server process [12345]
INFO:     Uvicorn running on http://0.0.0.0:8001
```

Both flags are `✗`. Leave this terminal running.

:::tip Other modes (for later)
- `uv run python -m backend.main llm-agents` → adds Task 2 (Part C)
- `uv run python -m backend.main` *(no arg)* → adds Task 3 too (Part D)

You don't need either yet. Stay in `llm` mode for the rest of Part B.
:::

## Terminal 2 — Frontend

From the `llm-council/frontend/` folder:

```bash
cd frontend
npm run dev
```

Vite will print:

```text
  VITE v5.x ready in 421 ms

  ➜  Local:   http://localhost:5173/
```

## Try it

Open **http://localhost:5173** in your browser.

1. Click **+ New Conversation**
2. Type a question (try something with multiple reasonable answers — *"What's the best way to learn Rust?"* works well)
3. Press **Enter**

You should see, in order:

1. **Task 1: Collecting individual responses…** spinner, then a tabbed view with one tab per council member.
2. **Task 2: Peer rankings…** spinner, then each model's evaluation, plus an aggregate ranking table.
3. **Task 3: Final synthesis…** spinner, then the Chairman's combined answer.

The whole flow takes ~15-30 seconds depending on model latency.

:::info Checkpoint — you've shipped Task 1
✅ Backend running on `:8001`
✅ Frontend running on `:5173`
✅ Submitting a question shows all three stages
✅ The Chairman's response references insights from the council
:::

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `401 Unauthorized` on model calls | Stale or missing Entra credentials | Run `az login`, confirm `az account show` |
| `404 deployment not found` | Deployment name mismatch | Check `backend/config.py` matches your Foundry deployment names |
| `Cannot connect to backend` in browser | Port 8001 not running, or CORS issue | Make sure backend terminal is still up; restart if not |
| Stage 2 hangs forever | One council model is timing out | Check backend logs; the slowest model gates Stage 2 |

## What the code is doing

When you hit Send, the flow we walked through on the previous page kicks off:

1. **`POST /api/conversations/:id/message/stream`** is called from `api.js`
2. `backend/main.py` runs `event_generator()` and streams SSE events
3. Each `stage*_complete` event updates `currentConversation.messages` in `App.jsx`
4. `ChatInterface.jsx` renders `<Stage1>`, `<Stage2>`, `<Stage3>` as data arrives

Conversations are persisted to `data/conversations/<uuid>.json`. Refresh the page and they reappear in the sidebar.

---

You're done with **Task 1**. If you want to stop here, that's a complete project. Otherwise:

- **Part C** restarts the backend with `llm-agents` to add an **LLM ↔ Agents** toggle that routes the council through Foundry Agents.
- **Part D** restarts the backend with no flag to add a **Custom Instructions** panel for steering each council member.

Next: [Part C · What changes in Task 2 →](../part-c-task2/what-changes)
