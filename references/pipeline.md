# User flow to formal visual and wireframe

Use this pipeline after `$user-flow` produces `user-flows.md`.

1. Compile Markdown and Mermaid into Flowcraft IR with `npm run compile:flow -- <user-flows.md> <output.flow.json>`.
2. Review lane classification, handoffs, recovery edges, and every `reviewRequired` item. The compiler preserves semantics but does not invent missing requirements.
3. Render formal HTML with `npm run render:flow -- <output.flow.json> <output.html>`, or pass a diagram from the JSON to `AutoFlowDiagram` in React.
4. Generate the UI handoff with `npm run plan:wireframes -- <output.flow.json> <output.wireframes.json>`.
5. Confirm screen boundaries and visible states. Background system/evidence nodes must remain excluded from wireframes.
6. Build HTML/React wireframes with Flowcraft components, or import the same Flowcraft IR through `figma/plugin` to create native Figma layers.

Formal flow output follows `formal-flow-visual-spec.md`; wireframe boards follow `formal-wireframe-visual-spec.md`. Boards are described by a `*.board.json` and rendered with `node scripts/render-wireframe-board.mjs <board.json> <flow.html> <output.html>`, which lifts the matching diagram out of the generated flow page so the chart beside the wireframes is the same artifact the pipeline produced. Generated wireframe reviews must show every required state directly rather than hiding states behind tabs, and must preserve a stable expansion edge for later assistant-panel states.

For large diagrams, `AutoFlowDiagram` and the static renderer partition by rank at 18 nodes per page. Each page ends on a complete rank boundary and receives explicit `Continue on page…` / `From page…` nodes, so cross-page relationships are not silently dropped.

The plan emits `sequence` (states in the order the flow reaches them) alongside `surfaces` (the same states grouped for build planning). Review `sequence`; `surfaces` is a convenience view. Each state records `surfaceConfidence`: `derived` means the state's own component hint named the surface, `continues-previous` means a blocked state stayed where the user already was, and `assumed` means nothing named a surface and the planner carried the previous one forward. Every `assumed` state is a question for a designer, not an answer — and once answered, the answer belongs in `suggestWireframeComponent` as a rule rather than in one project's output. A state that hands context to another journey is classified `downstream-journey`: the exit stays visible without inventing screens that belong to a different flow.

Treat generated component suggestions as a design brief, not a final UI decision. Resolve all `requiresDesignReview` flags before calling a wireframe formal.
