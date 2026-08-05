A dot-and-line leader connecting a point on a screenshot to its SpecCallout — place inline between the screenshot region and the card, matching `tone` to the callout's `kind`.

```jsx
<div style={{display:'flex',alignItems:'center'}}>
  <div style={{width:200,height:120,background:'var(--wire-block)'}} />
  <CalloutLeader tone="interaction" />
  <SpecCallout kind="interaction">互動方式的說明</SpecCallout>
</div>
```
