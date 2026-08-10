# Hi-fi wireframe boards

Flowcraft's default wireframe is low-fi on purpose: bars on bands, no copy, so a
review argues about structure instead of about wording nobody has approved.
`references/formal-wireframe-visual-spec.md` is that contract and it is still
the default.

A board may instead set `"fidelity": "hi"` and draw the product's real interface.

## When hi-fi is the right choice

Low-fi answers *is this the right sequence of states?* Hi-fi answers a different
question: *does this flow belong in this product?* — whether a new entry point
has anywhere to live on a crowded page, whether a status the flow depends on is
distinguishable in the product's real palette, whether the result the tool
produces is even visible in its own interface.

Use hi-fi when the product already has a shipped design system to draw from. Use
low-fi when it does not, or when the structure is still moving: a hi-fi board of
an unsettled flow invites review of the wrong layer, and the polish reads as a
commitment the team has not made.

## What hi-fi does not change

Everything outside the frame. State labels, outcome colours, transitions,
annotation cards, owner chips, leaders, the mapping table and every review gate
in the visual spec apply unchanged, because they are what carries the review.

Both fidelities place content by absolute coordinate against ids, so annotation
anchors and transition origins resolve identically and a board can move between
fidelities without re-aiming a single note.

## Declaring one

```json
{
  "fidelity": "hi",
  "tokens": "acme-console",
  "frame": { "width": 1440, "height": 900 },
  "page": {
    "rail": false,
    "url": "https://app.example.com/home",
    "chrome": [ … ],
    "elements": [ … ]
  }
}
```

- **`tokens`** names a product palette; it is not a path. The renderer resolves
  `<name>.css` from `--tokens-dir`, then `FLOWCRAFT_TOKENS_DIR`, then
  `product-tokens/`. Naming rather than pathing keeps the board portable: the
  same file renders wherever that palette is kept, and the board still records
  which one it needs. A board that names a set the renderer cannot find fails —
  falling back to the unbranded defaults would look like a design decision.
  Omit `tokens` entirely and the board renders on the contract, which is a
  legitimate choice for a flow that is not about any particular product.

- **`frame`** is a real viewport, not a scaled-down one. Type has to be at real
  size to be judged: a 1920 design squeezed into 619 px puts 14 px labels at
  4 px, and the result is a picture of an interface rather than the interface.
  A hi-fi board is therefore wide, and the page scrolls. That is the cost.
- **`chrome`** is the application shell — the nav and header identical on every
  state. **`elements`** is what the state is about. A state overrides `elements`
  without restating the shell; a state that genuinely changes the shell
  overrides `chrome` too, and says so by doing it.

## Elements

Every element is `{ id, as, x, y, width, height }` plus what its kind needs.
`id` becomes `data-part`, which is what leaders and transitions resolve against,
so every element is addressable by a note.

| `as` | Carries |
|---|---|
| `surface` | `fill`, `outline`, `elevation`, `radius`, `border: "dashed"` |
| `text` | `text`, `type` (`h3m`/`h4m`/`h6m`/`h7`/`h8`/`body3`/`body4`), `tone`, `align`, `wrap` |
| `button` | `text`, `variant` (`primary`/`secondary`/`neutral`/`ghost`), `disabled`, `icon` |
| `tag` | `text`, `tone`, `dot` |
| `input` | `text` (the placeholder), `icon` |
| `thumb` | `kind: "source" \| "alpha"`, `selected`, `dim` |
| `progress` | `value` (0–100), `tone` |
| `icon` | `icon` — the real export name |
| `check`, `divider`, `avatar` | `checked`, `tone`, `text` |

## The rules a hi-fi board inherits from the product

A hi-fi board is only worth more than a low-fi one if it is *accurate*. Three
rules follow, and they come from the design system being drawn rather than from
Flowcraft:

1. **Never invent a colour, size, radius, shadow or spacing value.** Everything
   comes from the product's palette, and each value there records where it came
   from. `npm run validate` fails on a raw hex outside `tokens/`, on a role the
   layer reads that the contract does not declare, and on a product palette
   committed into `tokens/` — the three ways this rule has actually been broken.
2. **Never invent an icon.** Icon sets are closed lists. This renderer does not
   ship artwork, so an icon is drawn as its slot and *named* — `data-icon` and a
   tooltip carry the real export name. A flow that needs an icon the set does
   not have has found a gap: put it in a note and let the icon's owner decide.
   Filling it with a drawing makes the gap invisible.
3. **Report the gaps you hit rather than smoothing them over.** A token pairing
   that fails contrast, a component the system has no variant for, a state the
   library cannot express — these are the most valuable things a hi-fi board
   produces, and they only survive if the board leaves them visible and says so
   in a `UX Note`. A board that quietly mixes a darker green has destroyed its
   own finding.

## Marks at hi-fi

Low-fi's translucent blue selection wash is legible over grey bars and illegible
over a real interface that is already blue. At hi-fi the same job is done by a
tinted ring standing off the element, and the standoff scales with the subject:
a mark hugging a line of text at 4 px is the shape of a focused input in most
products, and a reviewer reads it as one. Prefer marking the card over marking
the label inside it.


## The token contract

`tokens/hifi-contract.css` is the complete list of what a hi-fi board can be
styled by, and `styles/hifi-wireframe.css` reads nothing else. The component
layer names **roles** — `field-bg`, `radius-control`, `fg-disabled` — never
colours and never a product's own vocabulary. Swapping the palette swaps the
brand and touches no rule.

The roles are pitched at the level where products actually disagree. `radius-control`
and `radius-surface` are separate because ROG squares its controls at 0 while
the CMS rounds them at 5, though both keep their own radius on cards; a single
`radius-small` could not express that. `fg-disabled` is separate from the
`disabled-*` trio because ROG disables to a flat grey while the CMS requires
alpha of the live colour, and a layer that assumed either one would render the
other wrong.

**Palettes are not in this repository.** Flowcraft is a system, not one company's
brand, so `product-tokens/` is git-ignored and `npm run validate` fails if a
`--hifi-*` declaration appears in `tokens/` outside the contract. A palette is a
consumer artifact: keep it with the product, point at it with `--tokens-dir`.

Two checks keep the contract honest, both in `npm run validate`:

- a role read by the layer but missing from the contract **fails** — an
  undeclared `var()` resolves to nothing and renders invisibly rather than
  obviously broken;
- a contract entry no component reads is **reported**, because it is a value
  every product palette has to carry for no reason.

## Composer states

The composer is the control reviewers ask about most, because its states look
nearly identical and mean entirely different things. A board declares which one
it is drawing:

| `state` | Field | Send control |
|---|---|---|
| `idle` | placeholder ink | absent |
| `typing` | body ink, caret | send, live |
| `generating` | inert | **stop**, not a greyed send |
| `disabled` | inert | absent |

`generating` and `disabled` are the pair that get confused, and the confusion
has a cost: drawn as disabled, a generating composer loses the stop affordance
and tells the user the product is broken rather than busy. A greyed send says
*you may not send*; stop says *something is running and you can end it*. Only
one of those is true while a reply streams, and only one offers a way out.

`terms` adds a standing line under the field — furniture the product carries,
so it sits outside the field and stays legible while the field is inert.

`examples/assistant-composer.board.json` draws all four with no palette at all.
