# Flowcraft Design System

Flowcraft is a reusable visual system for readable user flows, system/evidence swimlanes, screenshot redlines, and low/mid-fi wireframes. It supports HTML/React output and provides the specifications needed to recreate the same components natively in Figma.

## What changed in v0.4

- Formal flow output now follows a documented review-ready visual contract: framed title, numbered responsibility lanes, 66 px nodes, diamond decisions, semantic outcome outlines, orthogonal handoffs, and dashed recovery routes.
- User and system lanes are separate rounded cards, and cross-lane handoffs remain in the same visual column.
- Static HTML, React components, templates, Figma specifications, and flow-to-wireframe guidance now use the same visual hierarchy.
- Wireframe reviews show all required states directly, keep contextual actions anchored to their source content, and reserve a stable assistant-panel expansion edge.

## Earlier v0.3 pipeline

- Added Flowcraft IR as a shared semantic model between Mermaid, React, HTML, wireframe planning, and Figma.
- Added a deterministic compiler for `$user-flow` Markdown and Mermaid output.
- Added automatic rank layout, semantic lanes, orthogonal connector channels, and rank-boundary pagination for large flows.
- Added `AutoFlowDiagram` for formal React output and a static HTML renderer using the same layout model.
- Added a flow-to-wireframe planner that includes only visible actions and feedback, explicitly excludes background behavior, and emits review flags instead of inventing screen boundaries.
- Added a local Figma importer that creates editable native layers and starter component sets.

## Earlier v0.2 foundations

- Diagram typography now defaults to a clean sans-serif stack that better matches the reference images. Editorial serif fonts remain optional for covers and narrative pages.
- Locale is configurable: `zh-TW`, `en`, or `bilingual`. Bilingual labels are no longer forced into every diagram.
- Density is configurable: `compact`, `comfortable`, or `spacious`.
- Flow primitives now include canvases, groups, phases, swimlanes, start/end nodes, detailed step cards, branch/merge connectors, code/evidence panels, checklists, comparison markers, and source tags.
- Wireframe primitives now include browser frames, side panels, modals, AI chat panels, messages, suggestion chips, selection highlights, floating triggers, and annotation overlays.
- Seven reusable composition templates and native Figma authoring specifications are included.
- The repository now has exports, TypeScript declarations, build/validation scripts, and a synchronized manifest.

## Principles

1. Separate user flow from system flow. The user lane contains only actions users take and feedback they can perceive. Automatic intent routing, context resolution, retrieval, validation, and answer assembly belong in system or evidence lanes.
2. Preserve relationships. Align related events across lanes and use cross-lane connectors only at trigger or response points.
3. Use one reading direction. A canvas may be horizontal or vertical, but avoid switching direction inside the primary path.
4. Keep text readable. Labels wrap by default; use compact density instead of shrinking type.
5. Use color semantically. Blue is the active path, green is success or confirmed evidence, red is failure or blocked state, purple is category, and lime is the single strongest highlight.
6. Distinguish facts from inference. Use `SourceTag` and evidence lanes when a recommendation depends on official data or uncertain external knowledge.

## Foundations

Import `styles.css` to load color, typography, spacing, layout, and effect tokens. Light and dark colors live in `tokens/colors.css`. Locale and density are set on `FlowCanvas` through data attributes, with broad-browser CSS fallbacks and progressive container-query behavior.

Remote font loading has been removed. The default diagram stack is Inter → Noto Sans TC → PingFang TC → Microsoft JhengHei → system sans. Bundled Queens and TeX Gyre Pagella are available through `data-type-style="editorial"`; verify their distribution rights before publishing the repository.

## Component inventory

Flow: `FlowCanvas`, `FlowSectionHeader`, `FlowGroup`, `Swimlane`, `PhaseHeader`, `StartEndNode`, `FlowNode`, `StepCard`, `DecisionNode`, `FlowConnector`, `BranchConnector`, `ChecklistGroup`, `CompareCard`, `VSBadge`, `CodePanel`, `SourceTag`, `AnnotationTag`, `SpecCallout`, `CalloutLeader`.

Wireframe: `BrowserFrame`, `SidePanel`, `WireModal`, `ChatPanel`, `MessageBubble`, `SuggestionChip`, `SelectionHighlight`, `FloatingTrigger`, `AnnotationOverlay`, `WireBlock`, `WireText`, `WireButton`, `WireInput`, `WireAvatar`, `WireNavBar`.

Frame: `DeviceFrame`.

## Choose a template

Open `templates/README.md` and select one of the declarative starting points: linear, branching, swimlane, vertical pipeline, comparison, screenshot redline, or desktop website with AI side panel. These JSON files record the intended components, structure, and validation rules.

## React usage

Install React in the consuming project, import `styles.css`, then import components from `index.js`.

Example composition: `FlowCanvas` → multiple `Swimlane` components → `FlowNode` and connectors. Use `BrowserFrame` → `SidePanel` → `ChatPanel` for Selection-to-AIA website concepts.

For generated flows, compile `user-flows.md` and pass one `document.diagrams[]` entry to `AutoFlowDiagram`. It automatically assigns ranks, separates semantic lanes, routes orthogonal connections, and partitions large diagrams at rank boundaries.

## Figma usage

Follow `figma/README.md`. `figma/variables.json` defines collections and modes; `figma/component-specs.json` defines Auto Layout behavior and component properties. Real Code Connect mappings must wait until the native library has actual Figma component node IDs.

The local importer in `figma/plugin/` converts the same Flowcraft IR into editable Figma frames, text, lane backgrounds, nodes, and connector segments. It is not a screenshot exporter.

## User-flow conversion pipeline

1. `npm run compile:flow -- user-flows.md output.flow.json`
2. `npm run render:flow -- output.flow.json output.html`
3. `npm run plan:wireframes -- output.flow.json output.wireframes.json`
4. Resolve every review flag before producing final wireframes.
5. Use the React renderer, static HTML, Flowcraft wireframe components, or the Figma importer.

Detailed rules are in `references/pipeline.md` and `references/flow-ir.md`.

The default review-ready composition is specified in `references/formal-flow-visual-spec.md`.

## Repository commands

- `npm install` installs the local build tool.
- `npm run sync:manifest` updates the component and template inventory.
- `npm run build` rebuilds `_ds_bundle.js` for the HTML UI kit.
- `npm run validate` checks files, exports, foundations, and manifest coverage.
- `npm test` validates parsing, lane/handoff/recovery semantics, non-overlapping layout, pagination, and wireframe planning.

## Source and publishing notes

The visual structure was informed by the reference screenshots in `refs/`: numbered process cards, branch/merge diagrams, technical detail rails, comparisons, redlines, and dark wireframes. Do not publish the bundled Queens or TeX Gyre Pagella files until their redistribution licenses are confirmed. Choose and add an open-source license before making the repository public.
