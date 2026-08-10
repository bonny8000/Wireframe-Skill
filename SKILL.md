---
name: flowcraft-design
description: Create or revise readable user-flow diagrams, system/evidence swimlanes, screenshot redlines, and low/mid-fi wireframes with Flowcraft. Use when generating HTML/React artifacts or preparing native Figma diagrams that must keep user actions separate from background system work. Works for any product — the shipped examples cover an AI assistant, a plain CRUD form, and a superseded design kept for comparison.
---

Read `readme.md`, then select the closest composition from `templates/README.md`.

When the input is a `$user-flow` `user-flows.md`, follow `references/pipeline.md`. Compile it to Flowcraft IR before rendering. Use `references/flow-ir.md` when inspecting or repairing the generated model.

Starting on a product Flowcraft has not drawn before: read `references/new-project-checklist.md` first. It lists what belongs to the project (every visible word, the screens, whether there is a side panel at all) and what the system supplies.

Before drawing, identify the artifact's locale, density, main reading direction, actors, and whether background work needs a separate system or evidence lane. Read `references/layout-and-localization.md` for these decisions and `references/component-selection.md` for component routing.

Use semantic tokens from `styles.css`. Default to sans-serif diagram typography. Keep wireframe placeholders neutral gray; reserve accent colors for active touchpoints, success, failure, categories, and the single highlighted item.

Place only visible actions and feedback in the user lane. Put automatic routing, retrieval, validation, and answer assembly in system or evidence lanes. Connect lanes only where a visible event triggers or receives system work.

For wireframes, follow `references/formal-wireframe-visual-spec.md`. Show every required state directly on one left-to-right board, label each state with the condition that produced it and the flow node it came from, outline fail modes in black, and anchor contextual triggers to the content they act on rather than to the frame.

Low fidelity is the default. When the product has a shipped design system and the question is whether the flow belongs in that product at all, set `fidelity: "hi"` on the board and read `references/hifi-wireframe.md` first. Draw only from the product's tokens and its closed icon list — never invent a colour or an icon to complete a picture, and record any gap you hit in a `UX Note` instead of smoothing it over.

Never write project copy into the renderer. A board supplies its own words under `copy` — the context label, the panel title, the composer placeholder, and any standing disclaimer. A message that sets `disclaimer: true` with no `copy.disclaimer` is an error, not a cue to reuse another product's sentence.

A board's `page` is the default screen; any state may override it to draw a different one. Products with no side panel set `page.rail: false` so no edge is reserved — reserving one silently proposes a panel the product does not have.

Every specification note gets an owner chip: `Interaction` for behavior to build, `Content` for copy requests, `UX Note` for the reasoning behind a decision. Do not write a note without one.

For Figma delivery, read `references/figma-output.md` and `figma/README.md`. Build native editable components with Auto Layout and variables; do not paste a diagram screenshot.

Validate the repository with `npm run validate`; it fails if the committed examples no longer match what the pipeline produces. Regenerate them with `npm run build:examples`. Rebuild `_ds_bundle.js` with `npm run build` after changing components.
