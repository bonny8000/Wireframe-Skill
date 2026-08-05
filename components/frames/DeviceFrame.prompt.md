A plain schematic device bezel (not photorealistic) to show a wireframe screen in context.

```jsx
<DeviceFrame variant="mobile">
  <WireNavBar title="Product info" />
  <div style={{ padding: 16 }}><WireBlock aspect="wide" /></div>
</DeviceFrame>
<DeviceFrame variant="mac">
  <WireNavBar title="Product info" />
</DeviceFrame>
```

Use `mac` (alias `desktop`) for a Mac window — title bar with 3 gray traffic-light dots, widest of the three. `mobile`/`tablet` are narrower vertical bezels for app flows. Default widths keep the hierarchy realistic: mobile 240 &lt; tablet 360 &lt; mac 520. The frame never shows a notch/camera detail beyond a simple pill — keep it schematic, not a device photo.
