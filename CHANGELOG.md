# Changelog

## v0.6.0 — Product-agnostic

Flowcraft was written while drawing one product, a text-selection AI assistant,
and its assumptions had settled into the system itself. This release separates
what belongs to the system from what belongs to whatever is being drawn.

### Project copy left the renderer

The approved disclaimer sentence for one product was a constant in
`render-wireframe-board.mjs`, and the context label, panel title and composer
placeholder were literals beside it. A board now declares its own `copy`.

`disclaimer: true` renders `copy.disclaimer` and throws when the board has not
set one. Falling back to a default would put another product's legally reviewed
sentence into a deliverable, which is worse than failing the build.

### A board can cross screens

`board.page` was a single screen shared by every state, so a board could only
show one screen in several states — a narrow subset of the flows worth
reviewing. Any state may now override `page`, wholly or partly.

### Products without a side panel

The frame always reserved a 43 px edge for a panel. `page.rail: false` removes
it. Reserving an edge for a panel a product does not have is not a neutral
default; it proposes one.

### Invalid fields

`invalid: ["bar-id"]` outlines fields the product has flagged. Before this, a
board could only describe field errors in a note — and a fail mode described
rather than shown is the failure a wireframe review exists to prevent.

### Surface inference stopped assuming an assistant

`suggestWireframeComponent` routed every error to `ChatPanel + MessageBubble`,
every `submit` to a chat composer and every `顯示` to a message bubble. Panel
suggestions are now gated on the flow actually being conversational.

`surfaceFor` matched `WireInput`, which sent every form field in every product
into a side panel it did not have. The `assistant-panel` surface is now
`side-panel`.

### Other

- `sku` on a context chip became `meta` — the record, account or version an
  entry belongs to.
- The rule-coverage check derives its file list from the example registry rather
  than a hand-kept list, so a new example extends the check automatically.
- Added `references/new-project-checklist.md`.
- `formal-wireframe-visual-spec.md` marks its conversational-only sections, and
  gained a Screens section.
- Added `examples/expense-claim.*`: a CRUD form with no assistant, no panel and
  no selection, crossing three screens, with field errors. A change that only
  suits the assistant project breaks this example first.
- Added `examples/selection-explain-flows.*` and its two boards — the current
  one-click Selection-to-AIA scope, alongside the superseded framing already
  shipped.

## 0.5.0

- Fixed annotation leaders on the assistant panel pointing at fixed spots near the frame edge rather than at the component each note was about. The panel's furniture sits at known positions, so leaders now anchor to the header, the composer, the suggestion row and the conversation column directly.
- Added a halo behind branch and transition labels so a label crossing a connector stays readable, and changed the fallback position to the least-covered candidate rather than the first tried.

- Added `examples/flow-3-ask-about-this.board.json` and its generated board: seven states covering suggestion questions, choosing one into the composer, submitting, the answer, a clarification, and the send failure. This is the first board to exercise the suggestion chips, which had been styled and never rendered.
- Added a typed-input state to the composer, so a chosen suggestion reads as editable text with a caret rather than as a placeholder.
- Fixed branch labels laid over lane headings, with an invariant covering it.

- Fixed connector arrowheads disappearing outside a browser. Their fill was a `var()` in a presentation attribute, which only resolves where presentation attributes are treated as CSS; the markers also had no `viewBox` and defaulted to stroke-width units, putting the tip exactly on the clip edge. Arrowheads are now filled by a stylesheet rule with an explicit `viewBox` and absolute marker units, and `npm run validate` fails on a custom property in any paint attribute.

- Fixed composer and send-button offsets that were out by up to 1.3px. Both are positioned inside a border-box element with a 0.76px border, so each inset had to be the reference gap minus that border. The panel now matches the supplied frame on all 22 measured values, worst delta 0.22px.

- Changed the frame surface to white so the 9px between the page column and the assistant edge reads as the white divider it is. It had been tinted to the page colour, which turned the divider into a pale smear across the darker bands.

- Fixed the wireframe frame losing its edge behind its own contents. The 1px border was an inset outline, which belongs to the frame's own box and is therefore painted under every positioned child — so the edge disappeared exactly where there was content to bound. It is now drawn above.

- Fixed connectors drawn on top of one another. Handoffs arriving at one node now offset their approach within its width, and every route reserves the vertical column and horizontal row it occupies so a later connector picks a free one. A `npm test` invariant fails on any two connectors sharing a vertical line; it caught two more cases in the function map and Flow 3 as soon as it was added.
- Changed board transitions to leave a frame by whichever edge crosses the least, instead of always going right — with the assistant open, going right dragged the line across the whole conversation.
- Changed `閱讀回答／限制` to `閱讀 AI 給出的回答`.

- Added transitions between wireframe states along the main path only: a dot on the exact control that causes the move — one button of a trigger, not the pair — an arrowhead on the frame it produces, and a label naming the action. Alternate outcomes and fail modes stay on the board as states without arrows; the flow chart above already carries the branches.

- Changed the selection component to two lines — the label and the selected text at 11px in the secondary colour. The product/SKU line was removed; it resolves the selection but is not something the user chose or can act on.

- Fixed message bubbles and the avatar rendering with no fill at all: their rules had been destroyed by an earlier edit, leaving the answer floating on the panel background. Bubble fills now sit between the panel and the ink so a bubble reads as a bubble and its copy still clears 9:1.
- Added a `npm run validate` guard for classes rendered with no rule behind them, and a report for rules no example exercises. An unstyled element is invisible rather than obviously broken, which is why this one survived review.

- Changed the selection to one component shown identically in the composer and the thread, matching the supplied Frame 4 spec, rather than a second look-alike for the same idea.
- Added two annotation writing rules to the wireframe spec: write what a thing is rather than what it is not, and keep internal codes out of visible copy. Node ids are now data attributes only.

- Changed the assistant bubbles to a light surface: body text now clears 9.1:1 against its own fill instead of grey-on-grey. Secondary context lines, the placeholder and the next-step link were raised to 4.5:1 or better; `--flow-formal-blue-ink` is a darker blue for text, since the 1px outline blue lands near 2:1 as body copy.
- Changed a submitted question to carry its selection into the thread, so the conversation records what each answer was about.
- Changed answers to hydrated fact plus the model's explanation of what it means, read as one continuous answer. Removed the numbered verification checklist; an unconfirmed result states its condition and where to check in one sentence.

- Added a bounded-confidence section to the wireframe spec: official fact / category judgment / individualized prediction, exactly one verification step, no "the official specs don't say" copy, exact product and SKU visible alongside the selected text, and one closing next step.
- Fixed annotation leaders that shared an anchor: two notes about the same element now fan along its edge instead of drawing one line where there are two.

- Changed the assistant panel so message bubbles, chips and the composer are laid out by the browser instead of pre-measured. Sizing a box from an estimated glyph width and then verifying it against that same estimate always looks correct while the browser draws the copy outside the box.
- Changed action cards to grow to the number of lines their label needs, so a long step name no longer spills over the diagram.
- Changed recovery routes to run inside the last lane card rather than in the white space beneath it, and grew that lane to hold the channel.
- Changed annotation leaders to touch the edge of what they describe rather than its centre, each turning in its own vertical channel so two leaders cannot overlap.
- Removed every scroll container: the flow canvas, the board, and the page wrapper are all `width:max-content`.
- Added invariants for connectors leaving the lane band and for node boxes too short for their labels.

- Added the expanded assistant panel: header, neutral message bubbles with avatar, stacked suggestion chips, and a composer that carries the Context (`From your selection →`, struck through when expired). Opening the panel grows the frame from 619 px to 851 px and leaves the host page pixel-identical, so a selection trigger never moves between flows.
- Added `examples/flow-2-explain-this.board.json` and its generated board — all six Flow 2 states including both fail modes, with 查證步驟 rendered as a separated numbered list.
- Changed error routing: failures now arrive inline in the panel as assistant messages rather than defaulting to `WireModal`. An answer and a failure are outcomes of the same request and belong in the same place.
- Changed `ChatPanel`, `MessageBubble`, and `SuggestionChip` to the panel language and moved their appearance into `styles/formal-wireframe.css`.

- Added `npm run build:tokens`, compiling `tokens/*.css` into `figma/tokens.generated.json` and `figma/variables.json`. `figma/variables.json` was previously a hand-written description of which collections ought to exist, carrying no values.
- Changed the Figma plugin to bundle from `figma/plugin/src/main.js` and import `lib/flow-layout.js`. It had carried its own fork of the layout engine, which had fallen behind: no cycle handling, no connector-corridor clamping, fixed-size decision diamonds, and recovery routes inside the lane — so anything imported into Figma reproduced every bug the other renderers had fixed. It also hardcoded 15 colors that were already tokens, two of which had drifted.
- Changed `npm run validate` to fail on raw colors outside `tokens/` and on stale generated token artifacts. The rule lives in validate rather than `_adherence.oxlintrc.json`, which has sat in the repository wired to nothing.

- Added a formal wireframe visual contract in `references/formal-wireframe-visual-spec.md`, derived from the production Selection-to-AIA board, plus `styles/formal-wireframe.css` and wireframe board tokens.
- Added `WireStateBoard`, `WireState`, `AnnotationCard`, and `AnnotationRail`. UX specification notes now carry an owner chip (`Interaction`, `Content`, `UX Note`).
- Changed `SelectionHighlight` and `FloatingTrigger` to the real selection/trigger language: bleeding selection fill, 13 px collapsed trigger dot anchored to the selection's upper-right, and joined actions expanding from the same anchor.
- Added `examples/aia-user-flows.md` and `examples/flow-1-selection-trigger.board.json` as the committed sources for every generated example, plus `npm run build:examples`.
- Changed `npm run validate` to rebuild the examples and fail when the committed output no longer matches the pipeline.
- Changed the static renderer to inline the design system stylesheet instead of restating it, and `AutoFlowDiagram` to select appearance through `data-role`/`data-tone` rather than inline styles. The two renderers previously disagreed about a success node inside the user lane.
- Fixed rank collapse on cyclic flows: back edges are excluded from ranking, so a resubmission loop no longer pushes every node into one column.
- Fixed connector routing: channels are clamped to the corridor between rank columns, handoffs and rank-skipping edges detour around blocking nodes, and recovery routes travel below every lane in inter-rank gutters.
- Fixed decision diamonds sized smaller than their own labels, and lane heights that ignored the nodes actually placed in them.
- Fixed `laneType` reading "User Action" inside a system lane label as a user lane, and function maps inheriting the user-action treatment.
- Fixed wireframe plans that lost flow order; plans now emit a `sequence`, distinguish `blocked-state` from `error-state`, and record whether each surface was derived or assumed.
- Added anchored annotations: each note names the element it describes, its card is placed at that element's height, and a leader runs from a dot on the target to the card's chip. Previously the leader rules were styled but never emitted.
- Added the `downstream-journey` surface and rules for contextual-action clicks, clarification, and journey handoffs, so every state in the shipped example now classifies as `derived` rather than `assumed`.
- Added layout invariants to `npm test` — canvas containment, connector/node collisions, lane containment, recovery placement — checked on the fixture and on every diagram in the shipped example.

## 0.4.0

- Added a formal flow visual contract derived from the supplied review reference.
- Added framed section titles and numbered, independently bordered responsibility lanes.
- Changed formal user/system nodes, decision diamonds, semantic outcomes, handoffs, and recovery routing to a consistent visual grammar.
- Aligned cross-lane handoffs in the same rank and added dynamic lane heights for branches.
- Added flow-to-wireframe continuity rules for directly visible states, contextual trigger placement, and future assistant-panel expansion.
- Updated React, static HTML, Figma specifications, templates, and pipeline tests to share the same rules.

## 0.3.0

- Added Flowcraft IR and a `$user-flow` Markdown/Mermaid compiler.
- Added automatic layered layout, orthogonal routing, large-flow pagination, React output, and static HTML rendering.
- Added explicit flow-to-wireframe planning and review gates.
- Added a native Figma importer and starter component-set generator.
- Added deterministic pipeline tests and an AIA end-to-end example.

## 0.2.0

- Added locale and density modes.
- Changed diagram typography to a sans-serif default and removed remote font loading.
- Added flow canvases, groups, swimlanes, phases, start/end nodes, step cards, branch connectors, evidence panels, and comparison helpers.
- Added browser, side-panel, chat, selection, trigger, modal, and annotation wireframe components.
- Added seven composition templates and native Figma authoring specifications.
- Added package exports, TypeScript declarations, build scripts, and validation.
