---
sidebar_position: 2
---

# 2. Deploy Azure infrastructure

The starter includes a Bicep template that creates exactly what you need: a resource group, an Azure AI Services account, and the role assignment so your user can call models on it. After Bicep runs, you'll create one more thing in the Foundry portal — a **project** — which will hold the Foundry Agents you set up later.

## What the template creates

```text
┌─ Subscription
│
├─ Resource group  (rg-llm-council, by default)
│   └─ Azure AI Services account  (kind: AIServices)
│       ├─ Custom subdomain (for OpenAI-compatible endpoint)
│       ├─ Local auth: disabled  (we use Entra ID instead of keys)
│       └─ Project management: enabled  (lets us create a Foundry project)
│
└─ Role assignment
    └─ "Cognitive Services OpenAI User" → YOUR user, scoped to the AI account
```

Two files in `infra/` define this:

- **`infra/main.bicep`** — subscription-scope wrapper that creates the RG and calls the module
- **`infra/ai-services.bicep`** — the AI Services account + role assignment

## Step 1 — Run the Bicep deploy

From the **repo root** (the `llm-council/` folder):

![Create RG](../../static/img/1_create_rg.png)

```bash
az login

az deployment sub create \
  --location eastus2 \
  --template-file infra/main.bicep \
  --parameters userPrincipalId=$(az ad signed-in-user show --query id -o tsv)
```

What this does:

- `--location eastus2` — where the deployment metadata lives (and the default location for the RG).
- `userPrincipalId=...` — your Entra Object ID, fetched inline so the template knows whom to grant the role to.

:::tip Windows / PowerShell
On PowerShell the inline expansion looks like:

```powershell
az deployment sub create `
  --location eastus2 `
  --template-file infra/main.bicep `
  --parameters userPrincipalId=$(az ad signed-in-user show --query id -o tsv)
```
:::

### Customize defaults (optional)

The template exposes three parameters with sensible defaults:

| Parameter | Default | Override when… |
|-----------|---------|----------------|
| `resourceGroupName` | `rg-llm-council` | You want a specific RG name |
| `accountName` | `llm-council-ai` | Globally unique subdomain needed |
| `location` | `eastus2` | Models you want aren't available in eastus2 |

Example override:

```bash
az deployment sub create \
  --location eastus2 \
  --template-file infra/main.bicep \
  --parameters \
    userPrincipalId=$(az ad signed-in-user show --query id -o tsv) \
    resourceGroupName=rg-llm-council-workshop \
    accountName=llm-council-ai-workshop \
    location=westus3
```

### Grab the AI Services endpoint

![Foundry Endpoint](../../static/img/2_rg_foundry_endpoint_note.png)

When the deploy finishes (~2 min), look for the `aiServicesEndpoint` value in the output. It looks like:

```text
"aiServicesEndpoint": "https://llm-council-ai-workshop.cognitiveservices.azure.com/"
```

**Copy this somewhere.** You'll paste it into a `.env` file in Part B as `AZURE_ENDPOINT`.

---

## Step 2 — Create a Foundry project

Foundry Agents (which you'll need for Task 2) live inside a **project**, which is a sub-resource of the AI Services account you just created. We create the project now so the project endpoint URL is ready for the `.env` file too.

1. Open **[ai.azure.com](https://ai.azure.com)** and sign in with the same account you used for `az login`.
2. Navigate to the resource groups to find the correct resource group created for the session using the bicep template.

![Resource Group Look Up](../../static/img/3_check_resource_groups.png)

3. Find the resrouce group that got created (`rg-llm-council-ai-workshop`, or whatever name you used).

![Resource Group Found](../../static/img/4_found_rg.png)

4. Find the Foundry resource created as a part of the resource group.

![Locate Foundry](../../static/img/5_foundry_in_rg.png)

5. Open the Foundry Resource and switch to the new Foundry Experience with the toggle button on the top.

![New Foundry Switch](../../static/img/6_foundry_portal_switch.png)

6. Click **+ Create project** (near the parent Foundry Resource) to create a foundry Project.

![Create Foundry Project](../../static/img/7_create_foundry_project.png)

4. Name it `llm-council-workshop-project`. You can pick a different name, but use it consistently — it's part of the endpoint URL.

![Foundry Project Naming](../../static/img/8_save_foundry_proj.png)

5. Confirm it's using the existing AI Services resource (the one Bicep just created).
6. Click **Create**.

### Grab the project endpoint

![Save Foundry Project Endpoint](../../static/img/9_copy_foundry_proj_endpoint.png)

After the project is created, open its **Overview** tab and copy the **project endpoint URL**. It looks like:

```text
https://llm-council-ai-workshop.services.ai.azure.com/api/projects/llm-council-workshop-project
```

**Copy this somewhere too.** It becomes `AZURE_PROJECT_ENDPOINT` in `.env`.

:::info Even if you're only doing Task 1
Create the project anyway. It's free until you actually publish an agent into it, and having it ready avoids a portal round-trip when you move on to Task 2.
:::

:::info Checkpoint
- ✅ Resource group exists in the Azure portal
- ✅ AI Services account provisioned with `aiServicesEndpoint` captured
- ✅ Your user has the "Cognitive Services OpenAI User" role on the account
- ✅ Foundry project exists and you've captured its endpoint URL

If `az` printed a permission error on the role assignment, you don't have rights to assign roles on the subscription. Ask an admin to run the deploy or to grant you **User Access Administrator** on the subscription.
:::

Next: [Deploy the models →](./deploy-models)
