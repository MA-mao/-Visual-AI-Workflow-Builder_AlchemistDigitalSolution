# FlowForge Studio: Visual AI Workflow Builder

A dark-themed, node-based workflow and AI agent builder (n8n / Zapier style) built with React, Vite, Tailwind CSS and `@xyflow/react`. Execution is simulated in the browser behind an API-ready service layer, so a backend team can swap in a real engine without touching the UI.

- **Live demo:** _add your Vercel / Netlify link here_
- **Screenshots / GIF:** _add them under `docs/` and link them here_

![Canvas](public/canvas.png)
![Test run](public/test-run.gif)
![Test run](public/test-run2.gif)
![Test run](public/test-run3.gif)

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Features

- Zoomable, pannable canvas with dot grid, mini-map, zoom and fit-view controls
- Node palette: Webhook Listener, Cron Schedule, New Form Submission, Gemini AI Prompt, If/Else Router, JSON Data Mapper, Send Email, HTTP REST Request, WhatsApp / Slack Alert
- Bezier edges; If/Else exposes separate **True** and **False** outputs
- Connection validation with toasts: self-links, inputs into triggers, duplicate edges, loops
- Context-aware inspector for every node type, with a clickable variable picker (`{{trigger.body.email}}`, `{{ai_node.output}}`)
- Toolbar: inline workflow name, Active toggle, Save, Export / Import JSON, Test Run
- Step-by-step playback: animated edges, running spinner, success and error badges
- Bottom logs drawer: per-node time (ms), input JSON, output JSON, and errors for empty required fields
- localStorage persistence plus two starter templates

## Folder structure

```
src/
  components/
    canvas/       Canvas.jsx, WorkflowNode.jsx
    console/      ConsoleDrawer.jsx
    inspector/    Inspector.jsx, NodeForms.jsx, VariableInput.jsx, fields.jsx
    layout/       Toolbar.jsx, NodePalette.jsx, WorkflowMenu.jsx
  constants/      nodeCatalog.js (node definitions, categories, required fields)
  context/        ToastContext.jsx, RunContext.js
  data/           templates.js (starter workflows)
  hooks/          useWorkflowEditor.js, useExecution.js
  services/       workflowService.js (persistence + execute), executionEngine.js (simulation)
  utils/          graph.js, connection.js, variables.js, download.js
```

## Workflow Graph JSON contract

```json
{
  "id": "wf_lx3k9a1b",
  "name": "AI Lead Qualifier & Email Responder",
  "isActive": false,
  "version": 1,
  "updatedAt": "2026-12-02T10:00:00.000Z",
  "nodes": [
    {
      "id": "gemini_1",
      "type": "gemini",
      "position": { "x": 360, "y": 140 },
      "data": {
        "label": "Qualify Lead",
        "alias": "ai_node",
        "config": {
          "model": "gemini-2.0-flash",
          "systemInstructions": "You are a sales assistant.",
          "userPrompt": "Qualify: {{trigger.body.message}}",
          "temperature": 0.3
        }
      }
    }
  ],
  "edges": [
    {
      "id": "e_condition_1_true_email_1",
      "source": "condition_1",
      "target": "email_1",
      "sourceHandle": "true",
      "targetHandle": null
    }
  ]
}
```

- `nodes[].type`: `webhook | cron | form | gemini | condition | mapper | email | http | alert`
- `nodes[].data.alias`: prefix used in templates, e.g. `{{alias.path}}`
- `edges[].sourceHandle`: `"true"` or `"false"` for `condition` nodes, otherwise `null`
- Config shapes per type are defined in `src/constants/nodeCatalog.js` (`defaults`)

### Execution result (returned by execute)

```json
{
  "id": "run_1764670000000",
  "status": "success",
  "startedAt": "2026-12-02T10:00:00.000Z",
  "durationMs": 4210,
  "logs": [
    {
      "id": "webhook_1_0",
      "nodeId": "webhook_1",
      "label": "Webhook Listener",
      "kind": "webhook",
      "status": "success",
      "durationMs": 612,
      "startedAt": "2026-12-02T10:00:00.500Z",
      "input": {},
      "output": {},
      "error": null
    }
  ]
}
```

## Backend handoff

All persistence and execution go through `src/services/workflowService.js`. Replace the method bodies with `fetch` calls and the UI stays unchanged.

| Service method | REST endpoint |
| --- | --- |
| `list()` | `GET /api/workflows` |
| `get(id)` | `GET /api/workflows/:id` |
| `save(workflow)` | `POST /api/workflows` (create) / `PUT /api/workflows/:id` (update) |
| `remove(id)` | `DELETE /api/workflows/:id` |
| `execute(workflow, handlers)` | `POST /api/workflows/:id/execute` |

For `execute`, the real backend can stream node events (SSE or WebSocket) and call `onNodeStatus`, `onEdgeState` and `onLog` with the same shapes the simulator uses.

## Deploy

1. Push to GitHub as a public repo named `Visual-AI-Workflow-Builder_AlchemistDigitalSolution`.
2. Import the repo on [vercel.com](https://vercel.com) 
3. Build command `npm run build`, output directory `dist`.
4. Paste the live URL at the top of this README.
