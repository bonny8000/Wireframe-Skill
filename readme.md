# Flowcraft Design System

Flowcraft is a reusable visual system for readable user flows, system/evidence swimlanes, screenshot redlines, and low/mid-fi wireframes. It supports HTML/React output and provides the specifications needed to recreate the same components natively in Figma.

It is product-agnostic. The visual contract, the layout engine and the pipeline belong to the system; every visible word, every screen and the question of whether there is a side panel at all belong to the board being drawn. Starting on a product Flowcraft has not seen before, read `references/new-project-checklist.md`.

## Worked examples

Three, kept buildable so that a change which only suits one shape of product breaks another first:

- **`examples/expense-claim.html`** — a plain CRUD form: no assistant, no side panel, no text selection, crossing three screens, with field-level errors. The generic case.
- **`examples/flow-1-one-click-explain.html`, `flow-2-next-selection.html`** — the current Selection-to-AIA scope: a contextual action anchored to selected text, answers in a side panel, a standing disclaimer under every reply.
- **`examples/flow-1-selection-trigger.html`, `flow-2-explain-this.html`, `flow-3-ask-about-this.html`** — an earlier, superseded design for the same product, kept because it exercises components the current one does not (a collapsed dot trigger, two entry points, suggestion chips, a composer).

## What changed in v0.6

- Project copy left the renderer. A board declares its own `copy`; `disclaimer: true` renders `copy.disclaimer` and fails loudly when the project has not supplied one, rather than reusing another product's approved sentence.
- A state may override `page`, so one board can walk across several screens instead of showing a single screen in several states.
- `page.rail: false` removes the reserved side-panel edge for products that have none.
- Added `invalid: [...]` for fields the product marks as needing correction — a fail mode a board could previously only describe in prose.
- Component suggestions only propose panel components for flows that are actually conversational; `WireInput` no longer routes every form field in every product into a side panel it does not have. The `assistant-panel` surface is now `side-panel`.
- The rule-coverage check derives its file list from the example registry, so a new example extends the check automatically.
- `sku` on a context chip became `meta`: the record, account or version an entry belongs to.

## What changed in v0.5

- Added Flow 3 (`examples/flow-3-ask-about-this.html`): suggestion questions before typing, a chosen suggestion editable in the composer, submission carrying the selection into the thread, and the clarification and failure states.
- Added the expanded AI assistant panel and a full Flow 2 board (`examples/flow-2-explain-this.html`): six states, both fail modes, and 查證步驟 shown as a separated numbered list. Opening the panel leaves the host page pixel-identical, which is what keeps a selection trigger anchored across flows.

- `tokens/*.css` is now the single source for every tool. `npm run build:tokens` compiles it into `figma/tokens.generated.json` and `figma/variables.json`, and the Figma plugin is bundled from `lib/`, so Figma no longer keeps a hand-maintained copy of either the palette or the layout engine.
- `npm run validate` enforces it: raw colors outside `tokens/` fail, and so do stale generated artifacts.

- Wireframes now have a formal visual contract of their own in `references/formal-wireframe-visual-spec.md`, derived from the production Selection-to-AIA board: a left-to-right state board, state labels that reuse the flow's section-title anatomy, blue for the happy path and black for fail modes, a reserved assistant rail on every state, and selection-anchored contextual triggers.
- UX specification is a first-class part of the system. `AnnotationCard` carries an owner chip — `Interaction`, `Content`, or `UX Note` — because the three are acted on by different people. A note with no owner does not get built.
- `SelectionHighlight` and `FloatingTrigger` now match the real design language: a selection that bleeds past the bar it covers, a 13 px collapsed trigger dot at the selection's upper-right, and joined actions that expand from that same anchor.
- Every example is generated from a committed source and checked by `npm run validate`, so the repository can no longer ship a showcase that its own code does not produce.
- Layout correctness is now enforced rather than assumed: nodes and connectors must fit the canvas, connectors may not cross nodes, lanes must contain their nodes, and recovery routes must stay outside the node field. Fixing the resulting failures uncovered a rank-collapse bug on cyclic flows, connector channels escaping into adjacent columns, and decision diamonds too small for their own labels.

## Earlier v0.4 formal flow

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

1. Separate user flow from system flow. The user lane contains only actions users take and feedback they can perceive. Routing, context resolution, retrieval, validation and response assembly belong in system or evidence lanes.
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

Wireframe: `WireStateBoard`, `WireState`, `BrowserFrame`, `SidePanel`, `WireModal`, `ChatPanel`, `MessageBubble`, `SuggestionChip`, `SelectionHighlight`, `FloatingTrigger`, `AnnotationCard`, `AnnotationRail`, `AnnotationOverlay`, `WireBlock`, `WireText`, `WireButton`, `WireInput`, `WireAvatar`, `WireNavBar`.

Frame: `DeviceFrame`.

## Choose a template

Open `templates/README.md` and select one of the declarative starting points: linear, branching, swimlane, vertical pipeline, comparison, screenshot redline, or desktop website with AI side panel. These JSON files record the intended components, structure, and validation rules.

## React usage

Install React in the consuming project, import `styles.css`, then import components from `index.js`.

Example composition: `FlowCanvas` → multiple `Swimlane` components → `FlowNode` and connectors. Use `BrowserFrame` → `SidePanel` → `ChatPanel` for website concepts with a side panel, and `BrowserFrame` alone for products without one.

For generated flows, compile `user-flows.md` and pass one `document.diagrams[]` entry to `AutoFlowDiagram`. It automatically assigns ranks, separates semantic lanes, routes orthogonal connections, and partitions large diagrams at rank boundaries.

## Figma usage

Follow `figma/README.md`. `figma/variables.json` defines collections and modes; `figma/component-specs.json` defines Auto Layout behavior and component properties. Real Code Connect mappings must wait until the native library has actual Figma component node IDs.

The local importer in `figma/plugin/` converts the same Flowcraft IR into editable Figma frames, text, lane backgrounds, nodes, and connector segments. It is not a screenshot exporter. It is bundled from `figma/plugin/src/main.js` and imports `lib/flow-layout.js`, so a diagram imported into Figma is laid out identically to the rendered page.

## User-flow conversion pipeline

1. `npm run compile:flow -- user-flows.md output.flow.json`
2. `npm run render:flow -- output.flow.json output.html`
3. `npm run plan:wireframes -- output.flow.json output.wireframes.json`
4. Resolve every review flag before producing final wireframes.
5. Use the React renderer, static HTML, Flowcraft wireframe components, or the Figma importer.

Detailed rules are in `references/pipeline.md` and `references/flow-ir.md`.

The default review-ready compositions are specified in `references/formal-flow-visual-spec.md` (flows) and `references/formal-wireframe-visual-spec.md` (wireframe state boards).

## Repository commands

- `npm install` installs the local build tool.
- `npm run build:examples` regenerates everything in `examples/` from its committed sources.
- `npm run build:tokens` compiles `tokens/*.css` into the Figma-readable token artifacts.
- `npm run sync:manifest` updates the component and template inventory.
- `npm run build` rebuilds `_ds_bundle.js` for the HTML UI kit.
- `npm run validate` checks files, exports, foundations, manifest coverage, raw colors outside `tokens/`, and that every generated artifact still matches its source.
- `npm test` validates parsing, lane/handoff/recovery semantics, canvas containment, connector/node collisions, lane containment, pagination, flow-ordered wireframe planning, and lane typing — on the fixture and on every diagram in the shipped example.

## Source and publishing notes

The visual structure was informed by the reference screenshots in `refs/`: numbered process cards, branch/merge diagrams, technical detail rails, comparisons, redlines, and dark wireframes. The wireframe contract was derived from `refs/selection-board-reference.png` and the three annotation-card references (`refs/annotation-interaction.png`, `refs/annotation-content.png`, `refs/annotation-ux-note.png`). It was drawn from one product's board but is not specific to it; where a rule only makes sense for a conversational product, the spec says so. Do not publish the bundled Queens or TeX Gyre Pagella files until their redistribution licenses are confirmed. Choose and add an open-source license before making the repository public.
