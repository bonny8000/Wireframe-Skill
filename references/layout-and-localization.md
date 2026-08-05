# Layout and localization

Choose `locale="zh-TW"`, `locale="en"`, or `locale="bilingual"` at the canvas level. Do not force bilingual copy when the requested artifact is single-language. For bilingual nodes, create separate primary and secondary text layers so each language can be hidden without changing the component structure.

Choose a density deliberately:

- Compact: large system diagrams and implementation maps.
- Comfortable: default user flows and wireframes.
- Spacious: reviews, presentations, and comparisons.

Use sans-serif diagram typography by default. Reserve the editorial serif tokens for covers or narrative documentation, not dense diagrams.

Use one main reading direction per canvas. Align related user and system events on the same vertical axis. Keep automatic or background actions out of the user lane.

For review-ready output, use the formal visual contract in `formal-flow-visual-spec.md`. It defines the framed title, numbered lane headers, fixed node hierarchy, diamond decisions, semantic outcome outlines, and connector routing used by the default renderer.
