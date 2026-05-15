---
sidebar_position: 1
slug: /
---

# Welcome — Build Your Own LLM Council

In this codelab you'll build a small web app where, instead of asking your favorite LLM, you ask a **council** of LLMs. They each answer, then critique and rank each other's answers, and finally a designated **Chairman** model synthesizes a single best response.

![LLM Council header](/img/header.jpg)

## What you'll build

A local web app (React + FastAPI) that talks to **Azure AI Foundry**:

- **Stage 1 — First opinions:** the question is broadcast to all council models in parallel.
- **Stage 2 — Peer review:** each model sees the others' (anonymized) answers and ranks them.
- **Stage 3 — Synthesis:** the Chairman compiles everything into one final response.

You'll progress through three tasks. Each task **unlocks more features by passing a different CLI flag to the backend** — no code edits required. The flag flips a few feature-flag booleans, which the rest of the app reads at runtime.

| Task | Command | What it adds |
|------|---------|--------------|
| **Task 1** | `uv run python -m backend.main llm` | The 3-stage council using direct LLM calls |
| **Task 2** | `uv run python -m backend.main llm-agents` | A toggle between "LLM mode" and "Agents mode" (Azure AI Foundry Agents) |
| **Task 3** | `uv run python -m backend.main` *(no arg)* | A "Custom Instructions" panel so users can steer each council member |

## How this codelab is structured

- **Part A — Platform Setup.** Clone the repo, deploy the Azure infra with a Bicep template, and deploy the models & agents in Foundry.
- **Part B — Task 1.** Install dependencies, configure `.env`, walk through the baseline code, and run it with the `llm` flag.
- **Part C — Task 2.** Restart with the `llm-agents` flag and learn how it flows through backend + frontend to enable Agents mode.
- **Part D — Task 3.** Restart with no flag to unlock custom instructions, and see how the same conditional-render pattern handles it.

:::tip Why CLI flags instead of code edits?
An earlier version of this tutorial asked you to comment / uncomment blocks of code per task. That's fragile — easy to miss a line, easy to accidentally break the baseline. The CLI-flag approach keeps the code one-shape and lets you turn features on or off just by restarting the backend.

Look at `backend/features.py` and `backend/__main__.py` to see how it's wired.
:::

## What you'll need

- An **Azure subscription** with permission to create resource groups and AI services
- **Azure CLI** logged in (`az login`)
- **Python 3.10+** and **[uv](https://docs.astral.sh/uv/)**
- **Node.js 18+** and **npm**
- A code editor (VS Code recommended)

Estimated time: **60–90 minutes** end-to-end, depending on how fast model deployments come up in Foundry.

Ready? Head to [Prerequisites →](./prerequisites)
