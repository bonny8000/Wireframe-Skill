# Component selection

- Use `FlowNode` for one action or state.
- Use `StepCard` when a stage contains substeps.
- Use `DecisionNode` only for a real condition with two or more outcomes.
- Use the default diamond shape for `DecisionNode`; use `shape="pill"` only for legacy diagrams.
- Use `BranchConnector` for split or merge geometry; label every non-obvious condition.
- Use `Swimlane` to separate user, system, evidence, and error responsibilities.
- Use `FlowSectionHeader` once per formal flow and number each `Swimlane` in reading order.
- Use `CodePanel` only for payloads, evidence, or implementation detail; keep it off the main user path.
- Use `ChecklistGroup` and `CompareCard` for structured evaluation.
- Use `BrowserFrame` plus `SidePanel` for website-and-assistant concepts.
- Use `SelectionHighlight` and `FloatingTrigger` to show the Selection-to-AIA touchpoint.
- In wireframes, anchor `FloatingTrigger` to the end or upper-right of `SelectionHighlight` and reserve the assistant-panel edge for future flow expansion.
- Use `AnnotationOverlay` and `CalloutLeader` for screenshot redlines.
