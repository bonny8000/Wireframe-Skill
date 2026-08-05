An arrow connecting two FlowNodes in sequence — place it directly between two nodes in a flex row/column.

```jsx
<div style={{display:'flex',alignItems:'center'}}>
  <FlowNode index={1} label="Question" />
  <FlowConnector label="always" />
  <FlowNode index={2} label="Intent routing" tone="primary" />
</div>
```

Use `dashed` for a conditional or inferred path (e.g. "if unclear"), solid for the default confirmed path. Keep `tone` neutral unless the connector itself is the thing to draw attention to.
