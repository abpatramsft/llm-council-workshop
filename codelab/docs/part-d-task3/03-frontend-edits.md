---
sidebar_position: 3
---

# 3. How the instructions flag flows through the frontend

Same pattern as the agents flag: **no edits**, just conditional rendering keyed off `features.instructions`.

## Step 1 — `App.jsx` holds the instructions state

```jsx title="frontend/src/App.jsx"
const [customInstructions, setCustomInstructions] = useState({});
// shape: { "Mistral-Large-3": "Be terse.", "gpt-4.1": "Synthesize." }
```

The state exists regardless of the flag — it just sits unused (and unfilled) when the panel isn't rendered.

## Step 2 — Build the payload, drop empty entries

Right before sending, empty strings are filtered out so the backend only sees instructions the user actually typed:

```jsx title="frontend/src/App.jsx — handleSendMessage"
const instructions = Object.fromEntries(
  Object.entries(customInstructions).filter(([, v]) => v)
);

await api.sendMessageStream(
  currentConversationId, content, mode, instructions,
  /* onEvent callback */
);
```

If the user typed nothing, this evaluates to `{}` — and `api.js` skips adding `instructions` to the request body entirely:

```js title="frontend/src/api.js"
if (instructions && Object.keys(instructions).length > 0) {
  body.instructions = instructions;
}
```

The backend then sees `request.instructions == None` and takes the fast path even with `ENABLE_INSTRUCTIONS = True`.

## Step 3 — `ChatInterface.jsx` renders the panel conditionally

The whole `InstructionsPanel` is gated on `features?.instructions`:

```jsx title="frontend/src/components/ChatInterface.jsx"
return (
  <div className="chat-interface">
    {features?.instructions && (
      <InstructionsPanel
        mode={mode}
        instructions={instructions}
        onInstructionsChange={onInstructionsChange}
      />
    )}

    <div className="messages-container">
      ...
    </div>
  </div>
);
```

When `ENABLE_INSTRUCTIONS = False`, the panel isn't in the DOM — same shape as the Sidebar's mode toggle.

## Step 4 — `InstructionsPanel` adapts to the current mode

Look inside `frontend/src/components/InstructionsPanel.jsx`. The panel reads the `mode` prop (LLM vs. Agents) and shows the **right set of labels**:

- In **LLM mode** it lists the model names from `COUNCIL_MODELS` + `CHAIRMAN_MODEL`
- In **Agents mode** it lists the agent names from `COUNCIL_AGENTS` + `CHAIRMAN_AGENT`

This is why `App.jsx` passes `mode` into ChatInterface and onward into InstructionsPanel — the same panel works for both backends, the labels just swap.

## The full picture, end-to-end

```text
CLI: (no arg) → "all"
   │
   ▼
features.configure("all")
   ├─ ENABLE_AGENTS       = True
   └─ ENABLE_INSTRUCTIONS = True
        │
        ▼
/api/features  →  { agents: true, instructions: true }
        │                                │
        ▼                                ▼
Sidebar.mode-toggle              ChatInterface.<InstructionsPanel>
   renders                                renders
        │                                │
        ▼                                ▼
user picks "Agents"          user types per-agent instructions
        │                                │
        └──────────┬─────────────────────┘
                   ▼
POST /message/stream { content, mode: "web-agents",
                      instructions: { "council-gpt4o": "..." } }
                   │
                   ▼
main.py: use_agents=True, instructions=request.instructions
                   │
                   ▼
agent_council.py: stage1 fan-out with _prepend_instruction per agent
```

Two flags, one consistent pattern, zero code edits required to flip between any of the three task states.

Next: [Try it + extend →](./verify-and-extend)
