// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  codelabSidebar: [
    'intro',
    'prerequisites',
    {
      type: 'category',
      label: 'Part A · Platform Setup',
      collapsed: false,
      items: [
        'part-a-platform/clone-repo',
        'part-a-platform/bicep-deploy',
        'part-a-platform/deploy-models',
        'part-a-platform/foundry-agents',
      ],
    },
    {
      type: 'category',
      label: 'Part B · Task 1 — Baseline Council',
      collapsed: false,
      items: [
        'part-b-task1/install-deps',
        'part-b-task1/configure-env',
        'part-b-task1/walkthrough-code',
        'part-b-task1/run-it',
      ],
    },
    {
      type: 'category',
      label: 'Part C · Task 2 — Agents Mode',
      collapsed: false,
      items: [
        'part-c-task2/what-changes',
        'part-c-task2/backend-edits',
        'part-c-task2/frontend-edits',
        'part-c-task2/test-agents-mode',
      ],
    },
    {
      type: 'category',
      label: 'Part D · Task 3 — Custom Instructions',
      collapsed: false,
      items: [
        'part-d-task3/instructions-panel',
        'part-d-task3/backend-edits',
        'part-d-task3/frontend-edits',
        'part-d-task3/verify-and-extend',
      ],
    },
  ],
};

export default sidebars;
