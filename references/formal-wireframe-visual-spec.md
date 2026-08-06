# Formal wireframe visual specification

The default visual contract for review-ready Flowcraft wireframes. It is the
counterpart to `formal-flow-visual-spec.md`: that document says how a flow is
drawn, this one says how the states that flow produces are drawn, annotated, and
handed to engineering.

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

## State label

- Reuses the flow section title exactly: 78 px minimum height, 10 px radius,
  1 px outline, centred 20 px semibold. A flow node and the wireframe state it
  produced are the same object seen twice, and they look it.
- The outline carries the outcome. Blue `#1BA7F6` is a state on the happy path.
  Black `#111111` is a fail mode.
- 68 px between the label and the frame it names.

## Frame

- 619 × 698 at board scale, 5 px radius, 1 px `#B0B0B0` outline.
- Page surface `#F7F8FA`. Content bands `#EDEEF0`.
- Text is bars, never lorem ipsum: `#7D7E81` for headings, `#BBBCBE` for body,
  5 px radius. Real copy appears only where the copy is the thing under review.
- Browser chrome is a white 21 px address pill with the URL in 9 px `#D6D6D6`.
  It is context, not content, so it stays quiet.
- The assistant rail is reserved on **every** state at the right edge, 43 px
  wide, even in states where the assistant never opens. Reserving it is what
  lets a later flow expand into the same edge without moving the trigger.

## Selection and contextual actions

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

## UX specification annotations

- One note is one card: 260 px wide, 10 px radius, white, soft drop shadow.
- Every card opens with a chip naming **who acts on it**. The three kinds are
  not severity levels, they are owners:
  - `Interaction` `#FF5C34` — behaviour design and engineering must build.
  - `Content` `#023657` — a request to whoever owns the copy.
  - `UX Note` `#5748E5` — why a decision was made, so the next person does not
    quietly undo it.
- A card with no chip is a note nobody owns. Do not ship one.
- Every note names the element it is about. The card is then placed at that
  element's height in the gutter, and a leader — dot on the target, no
  arrowhead, in the chip's colour — runs from it to the card's chip. It is an
  annotation, not a flow connector; arrowheads belong to flows.
- The leader enters at the chip rather than the card's midline, so the endpoint
  stays exact no matter how long the note runs.
- Notes with no target fall to the bottom of the rail as state-level
  commentary. Cards never overlap: a later card is pushed down rather than
  drawn over its neighbour.
- Notes state the rule and its reason together. `不顯示 Trigger` is a
  screenshot caption; `選超過 5 項時不顯示 Trigger，避免產出的回答過長` is a
  specification.

## Review gates

- Every state on the board traces to a flow node, and carries that node's id.
- Only user actions and perceivable feedback become states. Automatic routing,
  retrieval and validation stay in the flow's system lane and appear here only
  as annotations.
- Fail modes are shown, not described. If the flow has a failure branch, the
  board has a black-outlined state for it.
- The assistant rail is present and identical on every state.
- Every contextual control is anchored to the content that triggered it.
- At 100% zoom every label and every annotation is readable. This is why
  annotation cards are drawn at reading size rather than at the scale of a
  Figma board export — an 8 px note fails the rule that the rest of the system
  is held to.
