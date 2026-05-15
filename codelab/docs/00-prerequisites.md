---
sidebar_position: 2
---

# Prerequisites

Before you start, make sure you have these installed and ready.

## Accounts and access

- An **Azure subscription** where you can create resource groups and AI Services accounts.
- Permission to assign roles (the Bicep template grants your user the **Cognitive Services OpenAI User** role on the new account — this needs the **Owner** or **User Access Administrator** role on the subscription, or someone with that role to run the deploy for you).

## Tools

| Tool | Why | Check version |
|------|-----|---------------|
| **Azure CLI** | Deploy infra, log in for local Entra auth | `az version` |
| **Python 3.10+** | Backend runtime | `python --version` |
| **[uv](https://docs.astral.sh/uv/)** | Python project + dependency manager | `uv --version` |
| **Node.js 18+** | Frontend tooling | `node --version` |
| **npm** | Frontend deps | `npm --version` |
| **git** | Cloning the starter repo | `git --version` |

### Install hints

- **Azure CLI:** [Install guide](https://learn.microsoft.com/cli/azure/install-azure-cli)
- **uv:** `curl -LsSf https://astral.sh/uv/install.sh | sh` (macOS/Linux) or `powershell -c "irm https://astral.sh/uv/install.ps1 | iex"` (Windows)
- **Node:** [nodejs.org](https://nodejs.org/) — use the LTS build

## Sanity check

Run these and make sure they all succeed:

```bash
az --version
python --version
uv --version
node --version
git --version
```

Then log in to Azure:

```bash
az login
```

:::tip If you have multiple subscriptions
List them with `az account list -o table` and pin the right one with `az account set --subscription <subscription-id>`. The Bicep deploy in the next step targets whichever subscription is currently active.
:::

When all five commands print versions and `az login` lands you in the correct subscription, you're ready.

Next: [Part A · Clone the repo →](./part-a-platform/clone-repo)
