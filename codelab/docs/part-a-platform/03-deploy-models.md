---
sidebar_position: 3
---

# 3. Deploy the council models

The Bicep template gave us an AI Services *account*. Now we need to **deploy the actual models** that the council will call. We do this through the Azure AI Foundry portal.

## Open the Foundry portal

Go to **[ai.azure.com](https://ai.azure.com)** and sign in with the same account you used for `az login`.

In the left nav, find your AI Services account (`llm-council-ai`, or whatever name you used). Click into it.

## Deploy four models

The council needs four model deployments — three council members and one Chairman. Deploy each from the **Model catalog**:

| Deployment name | Model | Role in the council |
|-----------------|-------|---------------------|
| `gpt-4.1` | gpt-4.1 | **Chairman** — synthesizes the final answer |
| `gpt-4.1-mini` | gpt-4.1-mini | Council member |
| `Mistral-Large-3` | Mistral Large 3 | Council member |
| `DeepSeek-V3.2` | DeepSeek V3.2 | Council member |

![Model Playground](../../static/img/10_model_ground.png)

1. Step 1: Click on "build" on the top right pannel
2. Step 2: Naviagate to the models playground by clicking on the "models" button on the left nav bar
3. Step 3: If no models are deployed, you see a blank screen. Now click on "Deploy a base model". This will redirect you to a model catalog page that has list of the different models available for deployment."
4. Step 4: Search for the exact model name by typing it in the search bar and then click on the correct model option.

![Model Search](../../static/img/11_model_found.png)

5. Step 5: Click on the model card and navigate to the top right cornner and click on "Deploy" drop down and further select the "Default Settings" option.

![Model Deploy](../../static/img/12_deploy_model.png)

6. Step 6: Once the model is deployed, it redirects you to a model chat itnerface. You can test by typing a query message to test the model deployment. Once done, naviaget back to the model playground page, to deploy other models

![Model Deploy](../../static/img/13_deployment_done.png)


Repated the steps for each model:

1. Click **Model catalog** in the left nav
2. Search for the model
3. Click **Use this model** → **Deploy**
4. Set the **Deployment name** to **exactly** the value in the table above (case-sensitive)
5. Leave other settings at defaults
6. Click **Deploy**



:::warning Deployment name matters
The deployment name is what the code uses to route calls. `backend/config.py` lists these exact names:

```python
COUNCIL_MODELS = [
    "Mistral-Large-3",
    "DeepSeek-V3.2",
    "gpt-4.1-mini",
]
CHAIRMAN_MODEL = "gpt-4.1"
```

If you name a deployment differently, either rename it in Foundry or update `config.py` to match. Otherwise the backend will get 404s.
:::

:::tip Model availability
If a model isn't available in your region, you have two options:

1. Pick a region where all four are available (commonly `eastus2`, `westus3`)
2. Substitute a similar model and update the deployment name in `backend/config.py`

You can also reduce the council to two models for testing — the code handles any number of `COUNCIL_MODELS`.
:::

## Confirm the deployments

Once all deployments are done, you should see the list of all deployed models,  you should see all four entries with status **Succeeded**, like this:

![All Models Deployed](../../static/img/14_all_models_deployed.png)

:::info Checkpoint
✅ Four model deployments, all Succeeded:
- `gpt-4.1`
- `gpt-4.1-mini`
- `Mistral-Large-3`
- `DeepSeek-V3.2`

If you're only doing **Task 1 (baseline LLM mode)**, you can skip the next page and head to Part B. If you want **Agents mode (Task 2)** later, set up the agents now while you're already in Foundry.
:::

Next: [Set up Foundry Agents (for Task 2) →](./foundry-agents)
