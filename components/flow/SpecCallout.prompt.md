A redline annotation card for marking up a real screenshot or hi-fi mock — not for flow diagrams. Three built-in kinds: `content` (copy needs a pass from PM/writer), `interaction` (explains how something behaves), `note` (design rationale / things to watch on change).

```jsx
<SpecCallout kind="content">請文案或是 PM 再將內容更正成更合適的文案</SpecCallout>
<SpecCallout kind="interaction">互動方式的說明</SpecCallout>
<SpecCallout kind="note" collapsed />
```

Pair with `CalloutLeader` to draw the line from the exact point on the screenshot to the card. Collapse a callout (`collapsed`) when several stack too close together — it shows as a slim color bar.
