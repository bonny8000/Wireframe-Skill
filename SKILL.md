---
name: flowcraft-design
description: Create or revise readable user-flow diagrams, system/evidence swimlanes, screenshot redlines, and low/mid-fi wireframes with Flowcraft. Use when generating HTML/React artifacts or preparing native Figma diagrams that must keep user actions separate from background system work.
---

Read `readme.md`, then select the closest composition from `templates/README.md`.

When the input is a `$user-flow` `user-flows.md`, follow `references/pipeline.md`. Compile it to Flowcraft IR before rendering. Use `references/flow-ir.md` when inspecting or repairing the generated model.

Before drawing, identify the artifact's locale, density, main reading direction, actors, and whether background work needs a separate system or evidence lane. Read `references/layout-and-localization.md` for these decisions and `references/component-selection.md` for component routing.

Use semantic tokens from `styles.css`. Default to sans-serif diagram typography. Keep wireframe placeholders neutral gray; reserve accent colors for active touchpoints, success, failure, categories, and the single highlighted item.

Place only visible actions and feedback in the user lane. Put automatic routing, retrieval, validation, and answer assembly in system or evidence lanes. Connect lanes only where a visible event triggers or receives system work.

For wireframes, follow `references/formal-wireframe-visual-spec.md`. Show every required state directly on one left-to-right board, label each state with the condition that produced it and the flow node it came from, outline fail modes in black, reserve the assistant rail on every state, and anchor contextual triggers to the selection rather than the frame.

Every specification note gets an owner chip: `Interaction` for behavior to build, `Content` for copy requests, `UX Note` for the reasoning behind a decision. Do not write a note without one.

For Figma delivery, read `references/figma-output.md` and `figma/README.md`. Build native editable components with Auto Layout and variables; do not paste a diagram screenshot.

Validate the repository with `npm run validate`; it fails if the committed examples no longer match what the pipeline produces. Regenerate them with `npm run build:examples`. Rebuild `_ds_bundle.js` with `npm run build` after changing components.
