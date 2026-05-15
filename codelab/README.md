# LLM Council Codelab (Docusaurus site)

This folder is the **codelab/tutorial site** for the LLM Council project. It's a Docusaurus 3 static site that gets deployed to GitHub Pages.

The actual application code lives in `../llm-council/`. This site teaches users how to build that app from scratch.

## Local development

```bash
# Install once
npm install

# Run the dev server (hot-reloads on save)
npm start

# Site opens at http://localhost:3000
```

## Build (what GH Pages publishes)

```bash
npm run build
npm run serve  # preview the production build locally
```

## Deploy to GitHub Pages

Deployment is automated by `.github/workflows/deploy-codelab.yml` at the repo root. Every push to `main` that touches `codelab/**` triggers a build + publish to GitHub Pages.

### One-time setup

Before the first deploy works, you need to:

1. Push this repo to GitHub.
2. Go to **Settings → Pages** on the repo.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Edit `codelab/docusaurus.config.js` and update three values:
   - `url`: `https://<your-github-username>.github.io`
   - `baseUrl`: `/<your-repo-name>/`
   - `organizationName` and `projectName` in the same file
5. Commit and push. The action will run and publish to GitHub Pages.

The published site will be at `https://<your-github-username>.github.io/<your-repo-name>/`.

## Site structure

```
codelab/
├── docs/
│   ├── intro.md
│   ├── 00-prerequisites.md
│   ├── part-a-platform/   # Bicep + Foundry setup
│   ├── part-b-task1/      # Run the baseline council
│   ├── part-c-task2/      # Enable Agents mode (CLI flag: llm-agents)
│   └── part-d-task3/      # Enable Custom Instructions (CLI flag: default)
├── src/
│   └── css/custom.css     # Theme tweaks
├── static/
│   └── img/               # Logo, screenshots
├── docusaurus.config.js
├── sidebars.js
└── package.json
```

## Adding screenshots

Drop images into `static/img/` and reference them in markdown as `/img/filename.png`. The Part A pages have placeholders where Foundry portal screenshots would help most:

- `part-a-platform/02-bicep-deploy.md` — terminal output of `az deployment sub create`
- `part-a-platform/03-deploy-models.md` — Foundry **Model catalog** and **Model deployments** views
- `part-a-platform/04-foundry-agents.md` — **+ New agent** form, agent list with versions
- `part-b-task1/04-run-it.md` — the running app showing all three stages

## Authoring tips

- **Admonitions:** use `:::tip`, `:::info`, `:::warning`, `:::danger` for callouts. The "Checkpoint" boxes at the end of each page use `:::info`.
- **Code blocks:** prefer `title="path/to/file.py"` so users always see which file is being referenced.
- **Sidebar order:** controlled by `sidebars.js` and the `sidebar_position` frontmatter on each page.

## Updating the codelab when the app changes

The codelab quotes code from `llm-council/` directly. If you change any of these files, double-check the corresponding page in `codelab/docs/`:

| Source file | Codelab pages that quote it |
|-------------|-----------------------------|
| `backend/features.py`        | Part B walkthrough; Parts C & D backend pages |
| `backend/__main__.py`        | Part C backend page |
| `backend/main.py`            | Part B walkthrough; Parts C & D backend pages |
| `backend/council.py`         | Part D backend page |
| `backend/agent_council.py`   | Part D backend page |
| `frontend/src/App.jsx`       | Parts C & D frontend pages |
| `frontend/src/components/Sidebar.jsx`        | Part C frontend page |
| `frontend/src/components/ChatInterface.jsx`  | Part D frontend page |
| `frontend/src/api.js`        | Parts C & D frontend pages |

The `TUTORIAL.md` inside `llm-council/` is the canonical "short version" — the codelab is the long, illustrated form.
