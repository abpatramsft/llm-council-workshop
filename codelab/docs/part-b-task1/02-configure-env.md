---
sidebar_position: 2
---

# 2. Configure the environment

The backend reads two endpoints from a `.env` file at the **project root** (next to `pyproject.toml`).

## Create `.env`

```bash
# from the llm-council/ folder
touch .env
```

Open it in your editor and paste:

```bash title=".env"
AZURE_ENDPOINT=https://<your-account-name>.cognitiveservices.azure.com
AZURE_PROJECT_ENDPOINT=https://<your-account-name>.services.ai.azure.com/api/projects/<your-project-name>
```

Replace:

- `<your-account-name>` — the AI Services account name (default `llm-council-ai`). Use the **`aiServicesEndpoint`** value from your Bicep deploy output for `AZURE_ENDPOINT`.
- `<your-project-name>` — the Foundry project you created in [Part A · Step 2](../part-a-platform/bicep-deploy) (`llm-council-workshop-project` by default). For `AZURE_PROJECT_ENDPOINT`, paste the project endpoint URL you captured from the project's Overview tab. Only needed if you'll do Task 2/3.

:::tip Where each variable is used
- **`AZURE_ENDPOINT`** — used by `backend/llmrouter.py` to make direct OpenAI-compatible calls (Task 1 needs this).
- **`AZURE_PROJECT_ENDPOINT`** — used by `backend/agentrouter.py` to invoke Foundry Agents (Task 2+ needs this).

If you're only doing Task 1, you can leave `AZURE_PROJECT_ENDPOINT` blank or set to a placeholder.
:::

## How authentication works

There are **no API keys** in this app. The backend uses `DefaultAzureCredential` from `azure-identity`, which picks up the credentials of the user that ran `az login`. That's why we ran `az login` in prerequisites and why the Bicep template granted your user the **Cognitive Services OpenAI User** role.

If you ever see a `401 Unauthorized` from a model call:

1. Re-run `az login`
2. Confirm you're in the right subscription with `az account show`
3. Confirm the role assignment in the portal (AI Services account → Access control (IAM))

## Verify

Quick sanity check that the file is being read:

```bash
uv run python -c "from dotenv import load_dotenv; import os; load_dotenv(); print('endpoint:', os.getenv('AZURE_ENDPOINT'))"
```

You should see your endpoint URL printed back.

:::info Checkpoint
✅ `.env` exists at the project root
✅ `AZURE_ENDPOINT` matches the Bicep output
✅ The verify command prints your endpoint
:::

Next: [Walk through the code →](./walkthrough-code)
