# Component selection

- Use `FlowNode` for one action or state.
- Use `StepCard` when a stage contains substeps.
- Use `DecisionNode` only for a real condition with two or more outcomes.
- Use `BranchConnector` for split or merge geometry; label every non-obvious condition.
- Use `Swimlane` to separate user, system, evidence, and error responsibilities.
- Use `CodePanel` only for payloads, evidence, or implementation detail; keep it off the main user path.
- Use `ChecklistGroup` and `CompareCard` for structured evaluation.
- Use `BrowserFrame` plus `SidePanel` for website-and-assistant concepts.
- Use `SelectionHighlight` and `FloatingTrigger` to show the Selection-to-AIA touchpoint.
- Use `AnnotationOverlay` and `CalloutLeader` for screenshot redlines.
