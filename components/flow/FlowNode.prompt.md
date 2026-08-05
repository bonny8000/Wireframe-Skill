A step card for user-flow diagrams — a numbered badge plus label, with an optional divider and description line.

```jsx
<FlowNode index={1} label="Enter memo" sublabel="Freeform note in, structured draft out" tone="primary" active />
```

Variants: `variant="solid"` renders a filled terminal block (flow start/end) instead of a bordered card — pair with `tone="neutral"` for a start node and `tone="primary"`/`"success"` for an end node. Use `tone` only for the step that is the key touchpoint or outcome of the flow; leave the rest `neutral` so the accent stays meaningful.
