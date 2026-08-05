# Flowcraft IR

Flowcraft IR is the shared, framework-neutral handoff between Mermaid, React, HTML, wireframe planning, and Figma.

- `document.diagrams[]`: one Function Map, user flow, or system reference.
- `diagram.lanes[]`: user, system, evidence, error, or main responsibility lanes.
- `diagram.nodes[]`: label, source class, semantic kind, tone, lane, visibility, and UI candidacy.
- `diagram.edges[]`: source, target, label, style, handoff, recovery, and semantic tone.
- `document.wireframeMapping`: user-visible touchpoints plus explicitly excluded background behavior.

The compiler supports standard node definitions, quoted or unquoted labels, solid arrows, labelled arrows, dashed recovery/handoff arrows, invisible Mermaid alignment edges, subgraphs, and Flowcraft/user-flow class names.

Do not hand-edit generated coordinates. Layout is derived at render or Figma-import time so the same model can adapt to different output sizes.
