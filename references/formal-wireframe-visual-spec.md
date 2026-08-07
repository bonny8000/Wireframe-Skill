# Formal wireframe visual specification

The default visual contract for review-ready Flowcraft wireframes. It is the
counterpart to `formal-flow-visual-spec.md`: that document says how a flow is
drawn, this one says how the states that flow produces are drawn, annotated, and
handed to engineering.

It was derived from one product's board — a conversational assistant — and then
separated into two kinds of rule. Everything down to and including "UX
specification annotations" applies to any product. The sections after it marked
*conversational products only* apply when the product answers the user in a
panel; skip them for a form, a list, a checkout or anything else that does not
talk back. Where a section is about screens rather than panels, it is general.

## Reading model

1. A wireframe review is one horizontal board. States are read left to right in
   flow order, and every required state is on the board.
2. Each state is a labelled frame. The label names the condition that produced
   the state, not the screen — `使用者完成文字選取 且系統判讀符合 Selection 規則`,
   not `Product page`.
3. The specification lives beside the frame, in a rail of annotation cards, not
   in a separate document.
4. Nothing that matters is hidden. No tabs, no state switcher, no hover-only
   reveal: a reviewer comparing two states must never do it from memory.

## Transitions between states

A row of states says what each one looks like but not what carries the user
between them. Without that, a reviewer can see six screens and still not know
which button produced the second.

- **Draw the main path only.** One line through the board, showing how the
  states connect when everything works. Alternate outcomes and fail modes stay
  on the board as states — they are still reviewed — but they get no arrow.
  Drawing every branch turns a walkthrough into a diagram, and the flow chart
  above the board already is the diagram.
- A transition leaves **the exact control that causes it**, not the group it
  belongs to. When a trigger holds two buttons, the arrow starts at the edge of
  the one that was pressed; starting at the pair says a group of buttons
  produced the next state without saying which.
- It leaves the frame by whichever edge crosses the least. Going straight out
  to the right drags the line over everything between the control and the frame
  edge — with the assistant open, that is the entire conversation. Compare the
  routes and take the clear one.
- It ends with an arrowhead on the next state's frame. It is a flow arrow, not
  an annotation, so unlike a leader it keeps its arrowhead.
- It is labelled with the action — `點擊「解釋這段」`, `在頁面改選其他內容`.
- Transitions travel in the band between the state labels and the frames, which
  holds nothing else. Each run takes the lowest channel no other run occupies
  across its span; runs that never overlap horizontally share a channel. When
  the channels need more room than the band has, the band grows rather than the
  lines crowding the labels.
- Where several transitions arrive at one state, each takes its own entry
  height. Entering at the same height puts every arrowhead on a single mark,
  which says one path arrives where two do.
- A transition never passes under an annotation card. The gutter between a frame
  and its cards is three lanes, in order out from the frame: the leaders' bend
  columns, a lane reserved for the transition riser that no leader enters, and
  the padding before the cards begin. All three are sized from what the state
  actually holds, so a state with many notes widens its gutter instead of having
  its riser routed through the leaders.
- A leader on its way to its card still has to cross that riser — the cards are
  beyond the gutter and the riser is inside it. The transition is cased against
  the canvas so the crossing reads as two lines meeting rather than one line
  breaking. The casing is applied only outside the frame: inside, it would paint
  a stripe of canvas across the screen the board exists to show.

If one frame cannot show an interaction, split it into more states. States are
cheap; a frame carrying two moments at once is not readable.

## State label

- Reuses the flow section title exactly: 78 px minimum height, 10 px radius,
  1 px outline, centred 20 px semibold. A flow node and the wireframe state it
  produced are the same object seen twice, and they look it.
- The outline carries the outcome. Blue `#1BA7F6` is a state on the happy path.
  Black `#111111` is a fail mode.
- 68 px between the label and the frame it names.

## Screens

A board's `page` is its default screen. A state that happens somewhere else
overrides it — its own `bars` and `bands` for a different screen, or just a
different `title` and `url` for the same one. A flow that walks the user across
three screens defines three; a flow that shows one screen in six states defines
one. Both are ordinary.

Deciding a state is a *different screen* rather than a different state of the
same one is a design claim, so make it deliberately: it says the user navigated,
and a reviewer will read it that way.

## Frame

- 619 × 698 at board scale, 5 px radius, 1 px `#B0B0B0` edge — drawn **over**
  the frame's contents. An inset outline belongs to the frame's own box, so
  every positioned child paints on top of it and the frame loses its edge
  exactly where there is content to bound.
- Page surface `#F7F8FA`. Content bands `#EDEEF0`.
- Text is bars, never lorem ipsum: `#7D7E81` for headings, `#BBBCBE` for body,
  5 px radius. Real copy appears only where the copy is the thing under review.
- Browser chrome is a white 21 px address pill with the URL in 9 px `#D6D6D6`.
  It is context, not content, so it stays quiet.
- Where the product has a side panel, its rail is reserved on **every** state
  at the right edge, 43 px wide, even in states where the panel never opens.
  Reserving it is what lets a later flow expand into the same edge without
  moving the controls anchored to page content.
- Where the product has no side panel, the board sets `page.rail: false` and the
  frame is the width of the page. Reserving an edge for a panel that does not
  exist is not a neutral default; it proposes one.

## Marked content, contextual actions, and invalid fields

- Selection fill `rgba(104,162,255,.30)` with a 1 px `#68A2FF` border is the one
  saturated colour permitted inside a frame. Everything else is gray so that a
  selection reads as the subject of the flow rather than as styling.
- The selection bleeds ~3 px horizontally and ~5 px vertically past the bar it
  covers, so it reads as a range the user dragged rather than a designed box.
- A contextual action is anchored to the selection's upper-right corner, never
  to the frame. An action that is not anchored to its content is a toolbar.
- Collapsed, the trigger is a 13 px dot. It is small because it must not cover
  the text the user just chose to read.
- Expanded, it becomes joined actions growing from that same corner. The anchor
  does not move between the two states.
- Fields the product has flagged are outlined, not recoloured, so the field
  still reads as the same field. Every field that needs correcting is marked at
  once: reporting only the first makes the user submit repeatedly to discover
  the rest. A fail mode a board can only describe in a note is a fail mode the
  board has not shown.

## Expanded side panel — conversational products only

- A white strip separates the page column from the assistant edge. The page
  ends at its own width and the assistant edge begins 9 px later; the frame's
  surface shows through between them, and that strip is the divider. It is the
  one place inside the frame that is white, so it must stay white — tinting it
  to match the page erases the boundary between the site and the assistant.
- The panel opens onto the edge the collapsed rail reserves: 43 px becomes
  275 px, and the host page keeps **exactly** the pixels it had. This is not a
  detail — it is the reason a selection trigger can stay anchored to its
  content across Flow 1 and Flow 2 instead of jumping when the assistant
  appears. A board that moves the page when the panel opens has broken the
  contract, whatever else it gets right.
- Header: 44 px, centred title on a tinted band. Body is white.
- Messages are neutral gray for both roles. The assistant carries a 26 px
  avatar; the user does not. Nothing in the panel may be saturated — the
  selection is still the only coloured thing on screen.
- Suggestion chips stack left-aligned directly above the composer.
- The composer carries the Context: `From your selection →` with the selected
  text echoed beneath it, then the placeholder, then the send control. Echoing
  the selection is what makes Context something the user can see, and — struck
  through when it expires — something they can see they have lost. Context that
  only exists in the system is context the user cannot reason about.
- Context carries what the user chose. Identifiers the request needs but the
  user did not pick — a record id, a product variant, a SKU — are `meta`, and a
  board sets `meta` only where the thread has to survive the user switching
  between records. Where it does not, they stay system parameters and take no
  space in the panel.
- `composer: false` and `composer: 'disabled'` are different claims. The first
  is a product with no input at all. The second is a product whose input exists
  but whose current state cannot send: the field stays where the product puts
  it, the send control goes visibly inert, and the block recedes. Removing an
  input the product has is not neutral — a reviewer reads the gap as a decision.
- A gate is a statement the user must accept before the panel will go on. It
  renders inside the conversation, *after* whatever the thread already holds. A
  gate on an empty panel asks the user to accept something before they can see
  what they asked for; with their own entry above it, consenting reads as
  continuing rather than as committing to an unknown.
- A limited-evidence answer separates its 查證步驟 from the answer body with a
  rule and a numbered list. Run together, what was confirmed and what still
  needs checking read as equally certain, which is the failure a grounded
  answer exists to prevent.
- Failures arrive in the panel, as messages, not as modals. A reply and a
  failure are outcomes of the same request and belong in the same place. A
  service failure keeps the Context; only an expired Context is struck out.
- A standing disclaimer the product shows under every reply is furniture, and it
  sits **outside** the bubble, directly beneath it. Inside, however quietly it is
  set, it is still one more line of the reply — and a sentence saying the reply
  may be wrong cannot be part of the reply it qualifies. Off the fill and under
  the bubble it reads as what it is: something attached to every answer. The
  sentence itself is the project's, declared in the board's `copy.disclaimer`.
  The system will not supply one.
- Where an answer is grounded in retrieved material, the material is named on the
  answer, between the reply and the disclaimer: it qualifies this reply, where
  the disclaimer qualifies every reply. References are dashed and unfilled. A
  solid rounded box on a filled ground is the shape of a button in every product
  a reviewer has used, and a citation that looks pressable will be pressed. An
  answer that searched and found nothing to cite drops the frame entirely and
  says so — that is a different state from an answer that was never grounded, and
  the board has to be able to show which one it is.

## UX specification annotations

- One note is one card: 260 px wide, 10 px radius, white, soft drop shadow.
- Every card opens with a chip naming **who acts on it**. The three kinds are
  not severity levels, they are owners:
  - `Interaction` `#FF5C34` — behaviour design and engineering must build.
  - `Content` `#023657` — a request to whoever owns the copy.
  - `UX Note` `#5748E5` — why a decision was made, so the next person does not
    quietly undo it.
- A card with no chip is a note nobody owns. Do not ship one.
- A leader anchors to the element's own geometry, **measured on the rendered
  board**, not to a coordinate computed alongside it. Some furniture sits at a
  known position — a header at the top, a composer on the bottom edge — but
  anything below copy does not: a gate under a thread starts wherever that
  thread ended. An anchor derived from a formula that restates the layout is an
  estimate checked against itself, and it drifts the moment the layout changes.
  That is not hypothetical: notes about a consent gate ended up pointing into
  the message column above it, and two notes about different things resolved to
  one identical point.
- Cards are stacked in the order their subjects appear down the frame, by the
  same measurement. Ordering them any other way forces crossings that no
  routing can undo: where a card sits above another whose subject is higher, the
  two leaders must cross. Fix the order, not the route.
- Each leader bends in its own column, and which column follows how far down its
  card sits: **lowest card, innermost column.** Every leader runs a horizontal
  leg from its column out to the rail, so a leader whose card is lower has to
  get past all of those legs on the way down — an outer column crosses each one.
  Innermost-for-lowest nests the runs instead, and because cards are stacked in
  subject order, card order and subject order agree, so the nesting always
  holds.
- Two leaders sharing a column is worse than two crossing, and it is the failure
  a crossing-only check misses: collinear segments never "cross", so a search
  scored on crossings alone will happily reuse an occupied column and draw
  several leaders as one line. Searching cannot fix this either — moving a
  leader outward to escape a shared column is exactly what makes it cross the
  legs above it, so the search correctly refuses and the overlap stays. The
  order is the fix; the search is not.
- A leader never runs over another leader's dot. The dot is the one part of an
  annotation that says which component it belongs to, and a line through it
  claims that component for a second note.
- A transition leaves its frame by the shortest run inside it, not merely the
  one crossing the fewest things. Counting obstacles alone ties whenever the
  control is inside the panel — the panel is one box either way — and the tie
  used to go to "up", which drew a line down the whole height of the panel
  through the column the annotation dots sit in. A control on the panel's inner
  edge is a few pixels from the frame edge and the height of the conversation
  from the top of it.
- One control can be both what a note is about and what carries the user
  onward — a consent button usually is. Both marks belong there, so the dot
  stays on the control and the *lines* separate: where the control is tall
  enough the annotation dot fans along its edge, and where it is not — a
  selected bar is 14 px — the leader steps off the transition's height
  immediately at the edge. Leaving both to run out at the same height draws them
  as one line for the width of the gutter.
- Every name a board can write must resolve to a real element. A target that
  matches nothing leaves that one leader on its fallback path while its
  neighbours are re-anchored, and the mixed result is worse than either — so
  alternate names for the same element are declared, not improvised.
- All of this degrades: the generator still writes a computed path, and a board
  opened without scripting keeps it.
- A leader touches the **edge** of what it describes, never the middle. A dot
  dropped on a component covers the thing the note is about, and the reader
  loses both the component and the point.
- Each leader turns in its own vertical channel. Two leaders sharing a bend
  column overlap into a single ambiguous line.
- Every note names the element it is about. The card is then placed at that
  element's height in the gutter, and a leader — dot on the target, no
  arrowhead, in the chip's colour — runs from it to the card's chip. It is an
  annotation, not a flow connector; arrowheads belong to flows.
- The leader enters at the chip rather than the card's midline, so the endpoint
  stays exact no matter how long the note runs.
- Notes with no target fall to the bottom of the rail as state-level
  commentary. Cards never overlap: a later card is pushed down rather than
  drawn over its neighbour.
- **Write what a thing is, not what it is not.** A note that says "the
  selection goes into the thread, not just the composer" spends half its words
  on a design that was never built. The reader has to hold a wrong version in
  mind to understand the right one. Cut the contrast and keep the rule.
- **No internal codes.** Node ids, claim levels and state numbers are the
  pipeline's vocabulary, not the reader's. A note is read by content,
  engineering and whoever inherits the file; write what the thing is. Ids stay
  as data attributes for traceability and out of the visible copy.
- Notes state the rule and its reason together. `不顯示 Trigger` is a
  screenshot caption; `選超過 5 項時不顯示 Trigger，避免產出的回答過長` is a
  specification.

## The conversation — conversational products only

- Submitting sends the **selection with the question**. The context leaves the
  composer and becomes part of what the user said, so the thread records what
  each answer was about rather than only the words typed. A conversation whose
  history does not say what was selected cannot be reviewed later.
- A bubble has two jobs at once, and they pull in opposite directions: its copy
  must be readable on it, and it must be visibly a bubble on the panel behind
  it. The fill sits between the panel and the ink — far enough from the ink to
  read, far enough from the panel to still be a bubble. Lightening it until the
  copy is comfortable dissolves it into the panel and leaves the answer
  floating on the background.
- The answer is the longest text on screen, so it sits on the lighter surface.
  A mid-grey bubble under grey body copy is the worst pairing available; body
  text in a bubble clears 4.5:1 against its own fill, and secondary lines such
  as the echoed selection clear it too. Secondary does not mean unreadable —
  the context line names the spec the answer is about, which is the one thing a
  reviewer has to be able to check.
- Entry actions are short, text-only and equal width. Four characters each, no
  icons: the pair has to read as two peers rather than a primary and an
  afterthought.

## Answering with bounded confidence — conversational products only

A wireframe for an assistant has to show not just what it says but how sure it
is allowed to be. Three levels, and they look different:

- **Official fact** — hydrated from an approved source. Stated directly, with
  no hedging language. Numbers, units, SKU and part numbers, price,
  availability, links and comparison values belong here and nowhere else.
  Facts alone are not an answer: restating a specification the user is already
  looking at tells them nothing. The hydrated sentence is followed by an
  explanation of what it means, which is the part they came for.
- **Category judgment** — allowed only when it survives swapping in another
  equivalent product. Qualified impersonally, never with a first-person hedge.
- **Individualized prediction** — never shown as settled. State what the result
  depends on, then where to confirm it — in one sentence, continuous with the
  answer. A numbered checklist turns an answer into homework, and three steps
  is not more helpful than one; it is the assistant handing the work back.

The three levels read as one continuous answer. The user is never shown the
seam between what was hydrated and what the model wrote — which half is
source-bound is a review question, carried by the annotations, not a label in
the interface.

Never write "the official specs don't say". Naming the gap as an absence tells
the user nothing and advertises the gap. Write what is still unconfirmed, the
condition it turns on, and where to check it.

The selection context carries the exact product and SKU alongside the selected
text, and both stay visible. The same wording appears on several product cards,
so the text alone does not identify what the answer is about.

An answer closes with one next step, and only one.

## The flow above the board

The board carries the flow diagram it was planned from, lifted from the
generated flow page rather than redrawn, so the two are provably the same
artifact.

A diagram that exceeds the page budget renders as several pages, and **all** of
them belong on the board. Carrying only the first leaves `Continue on page 2 →`
nodes pointing at a page the reader cannot look at, which is worse than no
diagram: it tells them the flow goes on somewhere and then does not say where.

A flow that needs several pages beside its wireframes is usually a flow that is
drawing two different things at once. Before accepting the pages, check whether
the background work belongs in its own diagram: a reader following the user's
route does not need parsing, request assembly or the model call in front of
them, and mixing those in makes the visible path hard to pick out of the
machinery. Keep the main diagram to what the user does and what the screen shows
back; put the rest in a system reference beside it.

## Review gates

- Every state on the board traces to a flow node, and carries that node's id.
- Only user actions and perceivable feedback become states. Automatic routing,
  retrieval and validation stay in the flow's system lane and appear here only
  as annotations.
- Fail modes are shown, not described. If the flow has a failure branch, the
  board has a black-outlined state for it.
- The side panel's rail is present and identical on every state, or the board
  has declared the product has no panel.
- No visible string came from the renderer. Every word a reviewer can read was
  written for this project.
- Every contextual control is anchored to the content that triggered it.
- Nothing scrolls. A scroll container hides part of a board behind an
  interaction, and a reviewer comparing two states then does it from memory —
  the exact failure the board exists to prevent. The page is as wide as the
  widest artifact.
- Copy is never pre-measured. A box sized from an estimated glyph width and
  then checked against that same estimate always looks correct while the
  browser draws the text outside it. Fixed furniture may be positioned by
  coordinate; anything whose size depends on its copy is laid out by the
  browser.
- At 100% zoom every label and every annotation is readable. This is why
  annotation cards are drawn at reading size rather than at the scale of a
  Figma board export — an 8 px note fails the rule that the rest of the system
  is held to.
