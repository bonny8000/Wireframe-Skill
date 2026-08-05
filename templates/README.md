# Flow templates

Start with the template that matches the relationship you need to communicate. Keep the user lane limited to visible user actions; place automatic routing, retrieval, validation, and answer assembly in system or evidence lanes.

| Need | Template |
|---|---|
| One clear sequence | `linear-flow.json` |
| Decision with success and failure paths | `branching-flow.json` |
| User and system shown together but separated | `swimlane-flow.json` |
| Retrieval or validation stages with technical detail | `vertical-pipeline.json` |
| Two alternatives with criteria | `comparison-flow.json` |
| Explain a screenshot or existing UI | `screenshot-redline.json` |
| Website plus an AI assistant panel | `desktop-ai-panel.json` |

Each JSON file is a declarative composition brief. It records canvas settings, required components, layout, and validation rules so an AI agent, designer, or Figma plugin can recreate the same structure consistently.
