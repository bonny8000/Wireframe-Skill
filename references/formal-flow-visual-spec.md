# Formal flow visual specification

This is the default visual contract for review-ready Flowcraft diagrams. It is based on the supplied 1317 × 725 reference and turns its layout into reusable rules rather than a one-off drawing.

## Reading model

1. Put one framed flow title at the top. The title names the flow and the trigger or outcome being explained.
2. Put the user lane above the system lane. Add evidence or error lanes only when they carry distinct responsibility.
3. Number lanes in reading order with a cyan circular badge. Always include the line name, such as `User Flow` or `System Flow`.
4. Read the main path left to right. Align related user and system events on the same vertical axis.
5. Draw cross-lane arrows only for handoff or visible response. A handoff keeps the source and target in the same rank.

## Visual anatomy

- Canvas: white, no decorative grid, generous outer margin, and horizontal scrolling rather than shrinking labels.
- Section title: 78 px minimum height, 1 px black outline, 10 px radius, centered 20 px semibold label.
- Lane: independent rounded card with 20 px radius and 1 px `#CFCFCF` border. User lane uses `#F7F8FA`; system lane uses white.
- Lane heading: 36 px cyan number badge plus 16 px bold label.
- User action: 66 px minimum height, 12 px radius, `#F0F8FB` fill, `#1BA7F6` border and text, subtle shadow.
- System action: 66 px minimum height, 12 px radius, `#F5F5F5` fill and neutral text. Do not use a category color merely because the action is automatic.
- Decision: a true 112 × 112 px diamond with horizontal text. Do not use a pill or rounded action card for a condition.
- Success and failure outcomes: retain the neutral system fill. Use green or red on the outline and connector, not as a full-card fill.
- Copy: use 14 px bold diagram text with wrapping. Never reduce type to fit a large flow, and never clamp a card to one height and let the label spill — an action card grows to the number of lines its name needs.

## Connector grammar

- Main sequence: thin neutral orthogonal line with an arrowhead. The arrowhead
  carries a `viewBox` and absolute marker units, and is filled by a stylesheet
  rule. A custom property inside a presentation attribute resolves only where
  presentation attributes are treated as CSS, so elsewhere the marker paints
  nothing and every connector silently loses its head.
- User path: blue node treatment; the line may remain neutral so actions dominate.
- Cross-lane handoff: vertical or orthogonal neutral line. Use dashed styling only when the relationship is asynchronous, inferred, or a recovery.
- Success branch: green connector and label.
- Failure branch: red connector and label.
- Recovery: dashed red or neutral route below every node but **inside** the lane card, returning to the exact action the user can retry. A route drawn in the white space under the card reads as unfinished and detaches the recovery from the responsibility that owns it.
- Branch labels carry a halo of the canvas colour behind the glyphs, so a label
  that has to cross a connector cuts the line out from under itself. A dense
  flow cannot always offer a collision-free position, and a label made
  unreadable by the lines around it has failed whatever its coordinates say.
- Branch labels sit beside the branch, not over node text. A label is offered several positions along its own connector — either side of the vertical run, above the row, below the row — and takes the first that touches nothing. Use explicit labels such as `YES`, `No`, `Retry`, or the actual business condition.

## Layout and review gates

- One node equals one action, automatic operation, decision, or perceivable state.
- Keep all user actions in the user lane and all automatic/background work in system or evidence lanes.
- A user lane must not contain intent routing, data retrieval, validation, context resolution, or prompt assembly.
- Connectors may not cross node labels, and a branch label may not sit on a lane heading. A heading is text too; a label routed clear of every node but laid over `LINE 2 — SYSTEM FLOW` has only traded one collision for another.
- **A side of a box is either an entry or an exit, never both.** Within a lane, every connector leaves on the right and arrives on the left, whichever direction it travels. An edge that runs backwards — a retry, a recovery, a return to an earlier step — does not mirror to left-out/right-in: it goes out to the right and routes around. The route is longer, and that is the price. Mixing the two on one side costs more: the side a line touches stops meaning anything, and the reader has to find each arrowhead to learn which way it goes. With the rule held, a box says on sight where it is entered and where it is left.
- Cross-lane handoffs are the exception, and only in their axis: they cross on the top and bottom edges, which is a second pair of sides carrying the same split — down-going traffic leaves a bottom and enters a top, up-going the reverse. A node that both receives from the lane above and hands back to it puts an entry and an exit on one edge; forcing the return out of the far side would send it the length of the lane and back, so the two are separated *along* that edge instead — arrivals left of centre, departures right, the direction the flow already reads.
- Two connectors may not run along the same vertical line. Several handoffs can arrive at one node, and entering on its centre draws them as a single line: the reader cannot tell how many relationships exist or where either one goes. Offset each approach within the node's width — and each departure within the source's, because connectors leaving one node for different targets stack on a single point the same way.
- No two connectors may touch a node at the same point. Where several meet one side of a node, each takes its own slot along that side. The fan stays small — it has to read as several connectors meeting one node, not as connectors aimed somewhere else — so the step shrinks to fit rather than the offsets being clamped. Clamping is what it looks like when a fan is asked for more room than it has: the outermost connectors pin to the same limit and land back on one point.
- Where a corridor holds fewer channels than the connectors crossing it — one node fanning out to many, which is the ordinary shape of a function map — the overlap that cannot be avoided is distributed rather than piled into one column. A shared trunk is how a tree is conventionally drawn; a shared trunk in a *flow* is two relationships drawn as one, and is a defect.
- At 100% zoom, every label must be readable without zooming into a screenshot.
- If a flow cannot remain readable in one frame, partition it at a complete rank boundary and add explicit continuation nodes.

## Flow-to-wireframe continuity

The wireframe side has its own contract in `formal-wireframe-visual-spec.md`.
The rules below are the ones that bind the two together.

- Only user actions and perceivable feedback become wireframe states. System nodes remain annotations or implementation references.
- Show every wireframe state directly on the page for review; do not hide required states behind tabs.
- Use complete browser or application frames for each meaningful state.
- Anchor a contextual selection action to the selected content, normally at its upper-right or end edge.
- Reserve the same side for the future assistant conversation panel so Flow 1 can expand into later Explain and Ask flows without relocating the trigger.
- Place states in flow order and label each state with the source flow node. Keep automatic processing in a separate annotation rail.
- Label a state with the condition that produced it, not the screen it lives on, and outline fail modes in black so the happy path stays visually distinct.
- Give every note an owner: `Interaction`, `Content`, or `UX Note`. A note nobody owns does not get built.
