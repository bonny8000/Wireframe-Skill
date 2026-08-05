# Flowcraft Native Importer

This local Figma plugin imports a Flowcraft `.flow.json` as editable Figma frames, text layers, semantic lanes, nodes, and orthogonal line segments. It can also create starter `FlowNode`, `DecisionNode`, and `StartEndNode` component sets with semantic tone variants.

1. In Figma Desktop, create a new development plugin once so Figma assigns a real plugin ID.
2. Replace the placeholder `id` in `manifest.json` with that generated ID.
3. Choose Plugins → Development → Import plugin from manifest and select this folder's `manifest.json`.
4. Run `npm run compile:flow -- path/to/user-flows.md path/to/output.flow.json`.
5. Paste the generated JSON into the plugin and choose Import flow.

The plugin uses no network access. Imported diagrams are native layers, not screenshots. Component import creates local starter components; publish them as a team library only after design review.
