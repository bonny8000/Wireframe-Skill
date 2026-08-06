# Starting on a new product

Flowcraft was written while drawing one product and then generalised. This page
is the short version of what that generalisation means in practice: what a new
project has to supply, and what it must not inherit.

## What belongs to your project

**Every visible word.** The renderer holds no product copy. A board declares its
own under `copy`:

```json
"copy": {
  "contextLabel": "From your selection →",
  "panelTitle": "AI Assistant",
  "placeholder": "有什麼想問的嗎？",
  "dismissLabel": "Clear selection",
  "disclaimer": "此內容由 AI 產生，可能包含錯誤，請以官方產品資訊為準。"
}
```

Only set what you use. The defaults are deliberately bland placeholders — if one
survives into a review it should be obvious that nobody wrote it.

`disclaimer: true` on a message means "the standing sentence this product shows
under every reply", and it renders `copy.disclaimer`. With no `copy.disclaimer`
set, rendering fails. That is on purpose: falling back to another product's
approved wording puts unreviewed legal copy into a deliverable.

**The screens.** `board.page` is the default screen. Any state may override any
part of it:

```json
{ "sourceNodeId": "U3", "label": "…",
  "page": { "url": "…/expenses/new", "title": "New expense claim",
            "bands": [ … ], "bars": [ … ] } }
```

A flow that walks the user across three screens gets three page definitions. A
flow that shows one screen in six states defines the page once and overrides
nothing.

**Whether there is a side panel at all.** `page.rail: false` removes the
reserved edge and makes the frame the width of the page. Reserving an edge for a
panel a product does not have is not a neutral default — it proposes one.

## What the system supplies

- The visual contract: frames, bands, bars, state labels, outcome colours,
  transitions, annotation cards and their owner chips.
- Layout: rank assignment, lane separation, orthogonal connectors, collision
  avoidance, pagination.
- The pipeline: `user-flows.md` → IR → flow diagram → wireframe plan → board.
- The review gates in `formal-wireframe-visual-spec.md`.

## Primitives worth knowing

| You need to show | Use |
|---|---|
| Content the flow is about | `selections: ["bar-id"]` — the one saturated fill |
| A control anchored to that content | `trigger: { anchor, expanded, actions }` |
| Fields that need correcting | `invalid: ["bar-id"]` |
| A side panel, open | `panel: { … }` |
| A different screen | `page: { … }` on the state |
| Which record an entry is about | `meta` on a context chip |

`panel.messages` is a two-role thread. It suits an assistant, a comment thread,
a support conversation, or an activity log — anything where entries alternate
between the user and the system. `composer: false` removes the input for
products where the user does not type.

## Where the inference will guess

`plan-wireframes` marks each state's surface as `derived`, `continues-previous`
or `assumed`. Only `derived` came from the state's own component hint. Treat
every `assumed` as a question for a designer.

The component suggester recognises conversational flows by vocabulary and only
proposes panel components for those. If your flow is conversational but uses
different words, its suggestions will be generic — correct them in the board and
add the rule to `suggestWireframeComponent` rather than to your own output.

## Read next

- `pipeline.md` — the commands, in order
- `formal-flow-visual-spec.md` — how a flow is drawn
- `formal-wireframe-visual-spec.md` — how a board is drawn
- `examples/expense-claim.board.json` — a board with no panel, three screens and
  field errors, if yours looks more like a form than an assistant
