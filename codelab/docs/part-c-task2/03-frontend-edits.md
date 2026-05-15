---
sidebar_position: 3
---

# 3. How the agents flag flows through the frontend

Like the previous page, this is **read-only** — there's nothing to edit. The frontend already has all the wiring; the flag just controls which parts of the UI it shows.

## Step 1 — Fetch features on mount

When the app loads, it asks the backend what's enabled:

```jsx title="frontend/src/App.jsx"
const [features, setFeatures] = useState({ agents: false, instructions: false });

useEffect(() => {
  fetch('http://localhost:8001/api/features')
    .then(r => r.json())
    .then(setFeatures)
    .catch(err => console.error('Failed to load features:', err));
}, []);
```

In `llm-agents` mode, this returns `{ agents: true, instructions: false }`.

## Step 2 — `App.jsx` passes the features down

The `features` object becomes a prop on the two components that change shape based on it:

```jsx title="frontend/src/App.jsx"
<Sidebar
  ...
  features={features}
  mode={mode}
  onModeChange={setMode}
/>
<ChatInterface
  ...
  features={features}
  mode={mode}
  instructions={customInstructions}
  onInstructionsChange={setCustomInstructions}
/>
```

`mode` (the LLM/Agents selection) is just regular React state. The `features` prop tells each component whether to *show* the controls that flip that state.

## Step 3 — Sidebar conditionally renders the toggle

```jsx title="frontend/src/components/Sidebar.jsx"
{features?.agents && (
  <div className="mode-toggle">
    <label className="toggle-label">Mode:</label>
    <div className="toggle-buttons">
      <button
        className={`toggle-btn ${mode === 'llm' ? 'active' : ''}`}
        onClick={() => onModeChange('llm')}
      >
        LLM
      </button>
      <button
        className={`toggle-btn ${mode === 'web-agents' ? 'active' : ''}`}
        onClick={() => onModeChange('web-agents')}
      >
        Agents
      </button>
    </div>
  </div>
)}
```

The whole `<div className="mode-toggle">` is wrapped in `{features?.agents && ...}`. In `llm` mode the entire block is `null` and the sidebar renders without it. No extra CSS hiding, no disabled buttons — the toggle simply isn't in the DOM.

## Step 4 — The chosen mode goes on the wire

`api.js` always sends `mode` in the request body, regardless of feature flag state. The backend ignores it when `ENABLE_AGENTS` is false, so it's safe to always send:

```js title="frontend/src/api.js"
async sendMessageStream(conversationId, content, mode, instructions, onEvent) {
  const body = { content };
  body.mode = mode;
  if (instructions && Object.keys(instructions).length > 0) {
    body.instructions = instructions;
  }
  // ... POST and read SSE stream ...
}
```

## Why this design is nice

- **One source of truth.** The CLI flag is the only thing that decides whether the toggle exists. There's no second knob in `.env` or in the frontend code.
- **No half-states.** You can't accidentally have the toggle visible but the backend ignoring it (or vice versa) — both check the same flag, set in the same place.
- **Easy to evolve.** Adding Task 3's "Custom Instructions" panel uses the exact same pattern: one flag, one render gate. We'll see that in Part D.

Next: [Try Agents mode →](./test-agents-mode)
