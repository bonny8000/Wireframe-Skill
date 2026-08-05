# User flow to formal visual and wireframe

Use this pipeline after `$user-flow` produces `user-flows.md`.

1. Compile Markdown and Mermaid into Flowcraft IR with `npm run compile:flow -- <user-flows.md> <output.flow.json>`.
2. Review lane classification, handoffs, recovery edges, and every `reviewRequired` item. The compiler preserves semantics but does not invent missing requirements.
3. Render formal HTML with `npm run render:flow -- <output.flow.json> <output.html>`, or pass a diagram from the JSON to `AutoFlowDiagram` in React.
4. Generate the UI handoff with `npm run plan:wireframes -- <output.flow.json> <output.wireframes.json>`.
5. Confirm screen boundaries and visible states. Background system/evidence nodes must remain excluded from wireframes.
6. Build HTML/React wireframes with Flowcraft components, or import the same Flowcraft IR through `figma/plugin` to create native Figma layers.

Formal visual output follows `formal-flow-visual-spec.md`. Generated wireframe reviews must show every required state directly rather than hiding states behind tabs, and must preserve a stable expansion edge for later assistant-panel states.

For large diagrams, `AutoFlowDiagram` and the static renderer partition by rank at 18 nodes per page. Each page ends on a complete rank boundary and receives explicit `Continue on page…` / `From page…` nodes, so cross-page relationships are not silently dropped.

Treat generated component suggestions as a design brief, not a final UI decision. Resolve all `requiresDesignReview` flags before calling a wireframe formal.
