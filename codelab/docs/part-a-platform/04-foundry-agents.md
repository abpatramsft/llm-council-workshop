---
sidebar_position: 4
---

# 4. Set up Foundry Agents (for Task 2)

:::info Optional for Task 1
You only need this page if you plan to do **Task 2 (Agents mode)** or **Task 3 (Custom Instructions)**. If you're stopping after Task 1, skip ahead to [Part B](../part-b-task1/install-deps).
:::

In Task 2 you'll add a sidebar toggle that switches between two backends:

- **LLM mode** — direct calls to model deployments (what you set up on the previous page)
- **Agents mode** — calls to **Foundry Agents**, which wrap a model with a system prompt and configuration that can be managed independently from the code

Why bother? Agents let you change instructions, tools, and even the underlying model **without redeploying the app**.

The project that will hold these agents already exists — you created `llm-council-workshop-project` back in [Part A · Step 2](./bicep-deploy). Now you just need to add four prompt agents to it.

## Create four prompt agents

Open your project in **[ai.azure.com](https://ai.azure.com)**, then go to **Agents** → **+ New agent**. Create these four **prompt-type agents** (each backed by one of the models you deployed):

| Agent name | Backing model | Role |
|------------|---------------|------|
| `council-gpt4o` | `gpt-4o` (or `gpt-4.1-mini`) | Council member |
| `council-deepseek` | `DeepSeek-V3.2` | Council member |
| `council-gpt4-1-mini` | `gpt-4.1-mini` | Council member |
| `chairman` | `gpt-4.1` | Chairman |

Folow the steps for agent creation: 

1. Step 1: Navigate to the "agents" section on the left nav bar and you might see a blank window (assuming no agents have been deployed until now). Click on "Create agent". 

![Agent Creation](../../static/img/15_agent_creation.png)

2. Step 2: When prompted, enter the exact name of the agent from the config. In this case type "chairman".

![Chairman Agent Naming](../../static/img/16_chairman_agent_creation.png)


3. Step 3: You should see the "chariman" agent created. We go with the default llm model for chairman. We also see on the bottom left - that this has "web search" tool already enabaled. Just click on "save" or go back again to the "agents" page and you should see your agenbt already created.

![Agent Creation](../../static/img/17_agent_web_search_done.png)


4. Step 4: Important thing to note, while create other counncil agents you would need to change the default llm model before clicking on save. This will also upgrade your agent's version to 2.

![Council Agent Creation](../../static/img/18_council_agents.png)


For each agent:

1. Click **+ New agent**
2. Type: **Prompt agent**
3. **Name:** exactly as in the table above
4. **Model:** pick the corresponding deployment
5. **Instructions:** leave blank or use something neutral like *"You are a helpful AI assistant."* — Task 3 will show how to override this at runtime
6. Click **Save and publish**
7. Note the **version number** (default is `2` for council agents since we have updated the llm; for chairman it stays as `1`)

Once all the agents are created, you can check the agent list in the playground.

![All agents](../../static/img/19_all_agents.png)


:::warning Agent names + versions
Just like model deployments, the agent **name** must match the code. `backend/config.py` references:

```python
COUNCIL_AGENTS = [
    "council-gpt4o",
    "council-deepseek",
    "council-gpt4-1-mini",
]
CHAIRMAN_AGENT = "chairman"
```

And if any of your agents are on a version other than `2`, you'll need to update `AGENT_VERSIONS` in `backend/agentrouter.py`.
:::

## Confirm

:::info Checkpoint
✅ Four published agents in your project with the exact names listed above
✅ All three council agents show version `2` (or you've updated `AGENT_VERSIONS` to match) and chairman agent shows `1`
:::

---

## Optional — Fix agent-call permissions (only if needed)

The Bicep template already granted you **Cognitive Services OpenAI User** on the AI Services account, which is enough for **LLM mode**. **Agents mode** uses a different RBAC scope — the **project** sub-resource — and may need an extra role assignment: **Azure AI User**.

You don't need this *now*. If you complete Part C and your agent calls fail with a permission error, come back and apply one of the two procedures below. Then wait ~2 minutes for RBAC propagation before retrying.

### Option A — Azure Portal

This is the easier path if you're not comfortable with `az rest`.

1. Go to the [Azure Portal](https://portal.azure.com) and navigate to your resource group (e.g. `rg-llm-council-workshop`).
2. Click on the AI Services account (e.g. `llm-council-ai-workshop`).
3. In the left menu under **Resource Management**, click **Projects**, then click on your project (e.g. `llm-council-workshop-project`).
4. In the project blade, click **Access control (IAM)** in the left menu.
5. Click **+ Add** → **Add role assignment**.
6. Search for and select the **Azure AI User** role, click **Next**.
7. Choose **User, group, or service principal**, click **+ Select members**, search for your user, select it, and click **Select**.
8. Click **Review + assign** twice to confirm.
9. Wait ~2 minutes for the role to propagate before testing agent calls.

### Option B — Azure CLI (`az rest`)

The standard `az role assignment create` command may fail with a `MissingSubscription` error on project-scoped resources, so we go through the management API directly:

```bash
# Get your user object ID
USER_ID=$(az ad signed-in-user show --query id -o tsv)

# Assign "Azure AI User" on the project
az rest --method PUT \
  --url "https://management.azure.com/subscriptions/<SUB_ID>/resourceGroups/<RG>/providers/Microsoft.CognitiveServices/accounts/<ACCOUNT>/projects/<PROJECT>/providers/Microsoft.Authorization/roleAssignments/$(python -c 'import uuid; print(uuid.uuid4())')?api-version=2022-04-01" \
  --body "{
    \"properties\": {
      \"roleDefinitionId\": \"/subscriptions/<SUB_ID>/providers/Microsoft.Authorization/roleDefinitions/53ca6127-db72-4b80-b1b0-d745d6d5456d\",
      \"principalId\": \"$USER_ID\",
      \"principalType\": \"User\"
    }
  }"
```

Replace `<SUB_ID>`, `<RG>`, `<ACCOUNT>`, and `<PROJECT>` with your values. The hard-coded GUID `53ca6127-db72-4b80-b1b0-d745d6d5456d` is the **Azure AI User** role definition — don't change it.

Wait ~2 minutes after the call returns before retrying agent calls.

---

That's it for platform setup. Now we install the app and run Task 1.

Next: [Part B · Install dependencies →](../part-b-task1/install-deps)
