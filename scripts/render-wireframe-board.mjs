import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Renders a formal wireframe board from a board description, following
// references/formal-wireframe-visual-spec.md. Styling comes from the design
// system stylesheet — this script places content, it does not restyle it.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
// `--tokens-dir` is pulled out before the positional arguments are read, so it
// can be passed anywhere on the line.
const flagAt = argv.indexOf('--tokens-dir');
const tokensDirFlag = flagAt === -1 ? undefined : argv[flagAt + 1];
if (flagAt !== -1) argv.splice(flagAt, 2);
const [boardArg, flowArg, outputArg] = argv;
if (!boardArg) { console.error('Usage: node scripts/render-wireframe-board.mjs <board.json> [flow.html] [output.html] [--tokens-dir <dir>]'); process.exit(1); }

const board = JSON.parse(await readFile(resolve(boardArg), 'utf8'));
const output = resolve(outputArg || resolve(boardArg).replace(/\.board\.json$/i, '.html'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// Two fidelities, one review scaffold. Low-fi is the default and the one the
// visual spec describes: bars on bands, no copy, arguments about structure. A
// board may instead ask for `fidelity: "hi"` and draw the product's real
// interface — the right choice when the question is whether a flow belongs in
// this product at all, which a grey diagram cannot answer.
//
// Everything outside the frame is identical either way: state labels,
// transitions, annotation cards and leaders do the reviewing, and they are
// driven by element coordinates that both fidelities declare the same way.
const HI_FI = board.fidelity === 'hi';
// A hi-fi frame is a real viewport, because type has to be at real size to be
// judged. 1440×900 with the CMS's fixed 280 px rail is a viewport the product
// actually has; a scaled-down 1920 would put 14 px labels at 4 px and the board
// would be a picture of an interface rather than the interface.
const HI_FRAME = { width: 1440, height: 900, ...(board.frame || {}) };

// A product palette does not live in this repository — Flowcraft is a system,
// not one company's brand. A board *names* the token set it needs and the
// renderer resolves it from the tokens directory. Naming rather than pathing
// keeps the board portable: the same file renders wherever that palette is
// kept, and the board records the dependency either way.
const TOKENS_DIR = resolve(root, tokensDirFlag || process.env.FLOWCRAFT_TOKENS_DIR || 'product-tokens');

/** The product palette, layered after the contract so it overrides the
 *  unbranded defaults. A board that names a set which is not there fails loudly:
 *  rendering it in placeholder greys would look like a design decision. */
async function productTokens() {
  if (!board.tokens) return '';
  try {
    return await readFile(resolve(TOKENS_DIR, `${board.tokens}.css`), 'utf8');
  } catch {
    throw new Error(`This board asks for the "${board.tokens}" token set, which is not in ${TOKENS_DIR}. Product palettes are kept outside this repository — point at yours with --tokens-dir or FLOWCRAFT_TOKENS_DIR.`);
  }
}

// The hi-fi layer and its contract are only inlined into a board that asks for
// them. A low-fi page carrying six hundred lines of rules it never matches is
// weight in every artifact for the benefit of none of them.
const SYSTEM_CSS = [...(await Promise.all([
  'tokens/colors.css', 'tokens/typography.css', 'tokens/spacing.css', 'tokens/layout.css', 'tokens/effects.css',
  'styles/formal-flow.css', 'styles/formal-wireframe.css',
  ...(HI_FI ? ['tokens/hifi-contract.css', 'styles/hifi-wireframe.css'] : []),
].map(file => readFile(resolve(root, file), 'utf8')))), await productTokens()].join('\n');

// The formal flow for this board is not redrawn here. It is lifted from the
// generated flow page so the diagram beside the wireframes is provably the same
// artifact the pipeline produces, not a hand-made lookalike.
async function flowSection() {
  if (!flowArg) return '';
  const html = await readFile(resolve(flowArg), 'utf8');
  const sections = html.split('<section class="flowcraft-diagram"');
  // A diagram that exceeds the page budget is rendered as several sections, all
  // carrying the same label. Taking only the first showed page 1 beside the
  // wireframes with its `Continue on page 2 →` nodes pointing at a page that was
  // not on the board — the reader is told the flow continues somewhere they
  // cannot look. Every page of the matching diagram is lifted.
  const matches = sections.filter(section => section.includes(`aria-label="${escape(board.title)}"`));
  if (!matches.length) throw new Error(`No generated diagram found for ${board.title}`);
  return matches
    .map(section => `<section class="flowcraft-diagram"${section.slice(0, section.lastIndexOf('</section>'))}</section>`)
    .join('');
}

// A flow that moves between screens needs more than one screen. `board.page` is
// the default, and any state may override whole parts of it — its own bars and
// bands for a different screen, or just a different title and url for the same
// one. Without this a board can only ever show a single screen in several
// states, which is a narrow subset of the flows worth reviewing.
function pageFor(state) {
  return state.page ? { ...board.page, ...state.page } : board.page;
}

function hasRail(state) {
  return pageFor(state).rail !== false;
}

/** Every positioned box on a page, whichever list it was declared in. Both
 *  fidelities place content by absolute coordinate, so annotation anchors and
 *  transition origins resolve the same way and a board can be converted from
 *  one fidelity to the other without re-aiming a single note. */
function boxesOf(page) {
  return [...hiFiContent(page), ...(page.bars || []), ...(page.bands || [])];
}

/** A hi-fi page is declared in two parts. `chrome` is the application shell —
 *  the nav rail and header that are identical on every state — and `elements`
 *  is what the state is actually about. Splitting them means a state overrides
 *  its content without restating the shell, and `pageFor`'s shallow merge then
 *  does the right thing: a state that genuinely changes the shell overrides
 *  `chrome` too, and says so by doing it. */
function hiFiContent(page) {
  return [...(page.chrome || []), ...(page.elements || [])];
}

function frameHeight(state) {
  return pageFor(state).height || (HI_FI ? HI_FRAME.height : 698);
}

function frame(state) {
  if (HI_FI) return hiFiFrame(state);
  const page = pageFor(state);
  const barById = new Map(page.bars.map(bar => [bar.id, bar]));
  const selected = new Set(state.selections || []);
  const scroll = Array.from({ length: page.scrollbar.count }, (_value, index) => {
    const y = page.scrollbar.from + index * page.scrollbar.step;
    return index === page.scrollbar.activeIndex
      ? `<span class="flowcraft-wire-scrollbar" style="left:${page.scrollbar.x}px;top:${y}px;background:transparent;border:.5px solid var(--wire-scroll-dot-active)"></span>`
      : `<span class="flowcraft-wire-scrollbar" style="left:${page.scrollbar.x}px;top:${y}px"></span>`;
  }).join('');
  const bands = page.bands.map(band => `<span class="flowcraft-wire-band" data-part="${escape(band.id)}" style="left:${band.x}px;top:${band.y}px;width:${band.width}px;height:${band.height}px"></span>`).join('');
  const bars = page.bars.map(bar => `<span class="flowcraft-wire-bar" data-part="${escape(bar.id)}" data-weight="${bar.weight || 'body'}" style="left:${bar.x}px;top:${bar.y}px;width:${bar.width}px;height:${bar.height}px"></span>`).join('');
  const selections = [...selected].map(id => {
    const bar = barById.get(id);
    if (!bar) throw new Error(`Unknown selection target ${id}`);
    const bleedX = 3, bleedY = bar.weight === 'heading' ? 5 : 4.5;
    return `<span class="flowcraft-wire-selection" style="left:${bar.x - bleedX}px;top:${bar.y - bleedY}px;width:${bar.width + bleedX * 2}px;height:${bar.height + bleedY * 2}px"></span>`;
  }).join('');
  // Fields the product marks as needing correction. A fail mode the board can
  // only describe in a note is a fail mode the board has not shown.
  const invalid = (state.invalid || []).map(id => {
    const bar = barById.get(id);
    if (!bar) throw new Error(`Unknown invalid target ${id}`);
    return `<span class="flowcraft-wire-invalid" style="left:${bar.x - 5}px;top:${bar.y - 5}px;width:${bar.width + 10}px;height:${bar.height + 10}px"></span>`;
  }).join('');
  let trigger = '';
  if (state.trigger) {
    const anchor = barById.get(state.trigger.anchor);
    const right = anchor.x + anchor.width;
    trigger = state.trigger.expanded
      ? `<span class="flowcraft-wire-trigger-actions" data-part="trigger" role="group" aria-label="Selection trigger" style="left:${right - state.trigger.actions.length * 58}px;top:${anchor.y - 36}px">${state.trigger.actions.map(action => `<span data-part="action:${escape(action)}" style="width:58px">${escape(action)}</span>`).join('')}</span>`
      : `<span class="flowcraft-wire-trigger" data-part="trigger" role="img" aria-label="Selection trigger" style="left:${right - 4}px;top:${anchor.y - 13}px"></span>`;
  }
  // The host page is identical whether the panel is open or shut; only the
  // frame grows. That is the whole point of reserving the edge — a control
  // anchored to page content must not move when the panel appears.
  //
  // A board with no side panel anywhere sets `page.rail: false` and gets a
  // frame the width of the page. Reserving an edge for a panel that the product
  // does not have is not neutral: it silently proposes one.
  const width = frameWidth(state);
  const edge = state.panel
    ? panel(state.panel)
    : (hasRail(state) ? '<span class="flowcraft-wire-rail" data-part="rail" aria-label="Collapsed side panel"></span>' : '');
  return `<div class="flowcraft-wire-frame" style="width:${width}px">
    <span class="flowcraft-wire-band" style="left:0;top:0;width:${PAGE_WIDTH}px;height:${page.height || 698}px;background:var(--wire-page)"></span>
    ${bands}<div class="flowcraft-wire-chrome" style="right:${width - PAGE_WIDTH + 15}px">${escape(page.url)}</div>
    <div class="flowcraft-wire-title">${escape(page.title)}</div>
    ${bars}${selections}${invalid}${scroll}${trigger}
    ${edge}
  </div>`;
}

// ---------------------------------------------------------------------------
// Hi-fi frame
// ---------------------------------------------------------------------------

/** One positioned element. `as` names the component it stands for; the styling
 *  is entirely in `styles/hifi-wireframe.css` so this function places content
 *  and never decides what it looks like. `data-part` is what both the
 *  annotation re-anchoring script and the transition origins resolve against,
 *  so every element carries it. */
function hiFiElement(element) {
  const { id, x, y, width, height, as = 'surface', text = '', icon } = element;
  const at = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const part = `data-part="${escape(id)}"`;
  // Attributes a board sets straight through to a CSS selector. Listing them
  // rather than spreading the element keeps `x`/`y`/`as` out of the markup and
  // makes an unsupported key visible as a missing style instead of a silent
  // pass-through.
  const flag = (name, key = name) => (element[key] === undefined ? '' : ` data-${name}="${escape(element[key])}"`);
  const common = `${flag('tone')}${flag('variant')}${flag('fill')}${flag('outline')}${flag('elevation')}${flag('radius')}${flag('border')}${flag('state')}${flag('disabled')}${flag('selected')}${flag('checked')}${flag('kind')}${flag('dim')}${flag('align')}${flag('wrap')}${flag('type')}`;
  const label = escape(text);
  // An icon is named, not drawn. The set is a closed list of 413 exports and
  // this renderer does not ship the artwork, so the slot carries the real
  // export name for engineering and no icon is invented to fill a picture.
  const iconSlot = icon
    ? `<span class="flowcraft-hifi-icon" data-icon="${escape(icon)}" title="${escape(icon)}" style="position:relative;left:0;top:0;width:${element.iconSize || 20}px;height:${element.iconSize || 20}px;flex:none"${flag('tone')}></span>`
    : '';

  switch (as) {
    case 'text':
      return `<p class="flowcraft-hifi-text" ${part}${common} style="${at}">${label}</p>`;
    case 'button':
      return `<span class="flowcraft-hifi-button" ${part}${common} style="${at}" role="button">${iconSlot}${label}</span>`;
    case 'tag':
      return `<span class="flowcraft-hifi-tag" ${part}${common} style="${at}">${element.dot ? '<i></i>' : ''}${iconSlot}${label}</span>`;
    case 'input':
      return `<span class="flowcraft-hifi-input" ${part}${common} style="${at}">${iconSlot}${label}</span>`;
    case 'icon':
      return `<span class="flowcraft-hifi-icon" ${part}${common} style="${at}" title="${escape(icon || id)}" data-icon="${escape(icon || '')}"></span>`;
    case 'thumb':
      return `<span class="flowcraft-hifi-thumb" ${part}${common} style="${at}"><span></span></span>`;
    case 'progress':
      return `<span class="flowcraft-hifi-progress" ${part}${common} style="${at}"><span style="width:${element.value ?? 0}%"></span></span>`;
    case 'check':
      return `<span class="flowcraft-hifi-check" ${part}${common} style="${at}"></span>`;
    // The composer's four states look nearly identical and mean entirely
    // different things, so a board declares which one it is drawing rather than
    // leaving a reviewer to infer it from whether an icon is grey. `generating`
    // is the one that gets drawn wrong: it swaps send for stop instead of
    // grey-ing send out, because a busy product still owes the user a way out.
    case 'composer': {
      const composerState = element.state || 'idle';
      const slots = (element.actions || []).map(name =>
        `<span class="flowcraft-hifi-icon" data-part="action:${escape(name)}" data-icon="${escape(name)}" title="${escape(name)}"></span>`).join('');
      const send = composerState === 'generating'
        ? '<span class="flowcraft-hifi-stop" data-part="stop" role="img" aria-label="Stop generating"></span>'
        : composerState === 'typing'
          ? `<span class="flowcraft-hifi-icon" data-part="send" data-icon="${escape(element.sendIcon || 'send')}" title="${escape(element.sendIcon || 'send')}"></span>`
          : '';
      const caret = composerState === 'typing' ? '<i class="flowcraft-hifi-caret"></i>' : '';
      const terms = element.terms
        ? `<span class="flowcraft-hifi-composer-terms" data-part="terms">${escape(element.terms)}</span>`
        : '';
      return `<span class="flowcraft-hifi-composer" ${part}${common} style="${at}"><span class="flowcraft-hifi-composer-field"><span>${label}${caret}</span><span class="flowcraft-hifi-composer-actions">${slots}${send}</span></span>${terms}</span>`;
    }
    case 'divider':
      return `<span class="flowcraft-hifi-divider" ${part}${common} style="${at}"></span>`;
    case 'avatar':
      return `<span class="flowcraft-hifi-avatar" ${part}${common} style="${at}">${label}</span>`;
    default:
      return `<span class="flowcraft-hifi-el flowcraft-hifi-surface" ${part}${common} style="${at}"></span>`;
  }
}

function hiFiFrame(state) {
  const page = pageFor(state);
  const elements = hiFiContent(page);
  const byId = new Map(boxesOf(page).map(box => [box.id, box]));
  const width = HI_FRAME.width;
  const height = frameHeight(state);

  // At hi-fi the selection outline sits *outside* the element's own box rather
  // than washing over it. A translucent blue fill is legible over grey bars and
  // illegible over a real interface that is already blue — and it would tint
  // the very thing the board is pointing at.
  // The standoff is what keeps a highlight from reading as a field: a mark that
  // hugs a line of text at 4 px is the shape of a focused input in this
  // product. It scales with the subject — a whole card needs no more room than
  // it already has, a 20 px text run needs the ring clear of its glyphs.
  const marks = (ids, className) => (ids || []).map(id => {
    const box = byId.get(id);
    if (!box) throw new Error(`Unknown ${className} target ${id} on state ${state.sourceNodeId}`);
    const pad = box.height > 48 ? 5 : 8;
    return `<span class="${className}" style="left:${box.x - pad}px;top:${box.y - pad}px;width:${box.width + pad * 2}px;height:${box.height + pad * 2}px"></span>`;
  }).join('');

  return `<div class="flowcraft-wire-frame" data-fidelity="hi" style="width:${width}px;height:${height}px">
    <div class="flowcraft-wire-chrome" style="right:15px">${escape(page.url)}</div>
    ${elements.map(hiFiElement).join('\n    ')}
    ${marks(state.selections, 'flowcraft-wire-selection')}${marks(state.invalid, 'flowcraft-wire-invalid')}
  </div>`;
}

// Panel geometry, taken directly from the supplied reference frame rather than
// approximated. Everything is placed absolutely in frame coordinates so the
// rendered board can be compared against the reference pixel for pixel.
const P = {
  x: 576, width: 285, headerHeight: 52,
  contentX: 591.12, contentRight: 846,
  font: 13.66, lineHeight: 20, textPad: 13.66,
  avatar: 31, avatarX: 589, assistantX: 626,
  bubbleRadius: 7.59, bubbleMinHeight: 32, bubbleMaxWidth: 240,
  messageTop: 85, messageGap: 7,
  chipRadius: 7.59, chipMaxWidth: 233.79, chipGap: 10.63,
  composer: { x: 591.12, y: 531.12, width: 255.04, height: 153.33, radius: 15.18 },
  contextChip: { x: 600.22, y: 538.71, width: 238.35, height: 59.21, radius: 12.14 },
  send: { size: 30.36, x: 808.21, y: 644.98 },
  // The panel body's inner foot: frame height 698 less the body's 13.55 bottom
  // padding. Anything pinned to the bottom of the panel is measured from here.
  bodyBottom: 684.45,
  // The gate's statement flows with its copy; the acceptance row and the
  // primary action are fixed-height, so both keep a stable anchor a leader can
  // use wherever the block's foot lands.
  gate: { actionHeight: 34, consentHeight: 20, gap: 12 },
};

// Message bubbles are laid out by the browser, not by arithmetic here. Guessing
// a glyph width to pre-size a box is how the copy ended up spilling out of its
// bubble: the estimate was smaller than the text the browser actually drew, and
// a box measured against its own wrong estimate always looks correct.
// The panel's fixed furniture keeps the reference coordinates; only the parts
// whose size depends on copy are left to flow.
// Every visible word belongs to the project being drawn, not to Flowcraft. A
// board sets what it needs under `copy`; the defaults below are placeholders
// generic enough to be obviously unfinished in a review.
const COPY = {
  contextLabel: 'From your selection →',
  panelTitle: 'Side panel',
  placeholder: 'Type a message…',
  dismissLabel: 'Clear selection',
  stopLabel: 'Stop generating',
  dropLabel: 'Remove from queue',
  // `terms` has no default on purpose: a standing legal line is the project's,
  // the same way `disclaimer` is. A board that wants one says so.
  ...(board.copy || {}),
};

// `disclaimer: true` means "the sentence this project always shows", which only
// the project can supply. Falling back to some other product's wording would
// put unreviewed legal copy in a deliverable, so this fails loudly instead.
function disclaimerFor(entry) {
  if (entry.disclaimer !== true) return entry.disclaimer;
  if (!COPY.disclaimer) {
    throw new Error('A message sets `disclaimer: true` but the board has no `copy.disclaimer`. Add the exact approved sentence there — the renderer will not invent one.');
  }
  return COPY.disclaimer;
}

/** The context a message carries, shown identically in the composer and in the
 *  thread.
 *
 *  `meta` is a second identifying line above the context value — the record,
 *  account, product variant or version the entry belongs to. It gets its own
 *  row rather than being prefixed onto the value: the value line is a single
 *  ellipsized row, so a combined string drops whichever half runs past the
 *  width, and the entry can then no longer say what it was about. Once a thread
 *  keeps earlier entries, that line is the only thing separating an answer
 *  about the current record from one produced before the user switched. */
function contextChip(model, dismissible = false) {
  const meta = model.meta ? `<span class="flowcraft-wire-context-meta">${escape(model.meta)}</span>` : '';
  return `<span class="flowcraft-wire-context" data-part="context">
    <span class="flowcraft-wire-context-label">${escape(COPY.contextLabel)}</span>
    ${meta}
    <span class="flowcraft-wire-context-value">${escape(model.context)}</span>
    ${dismissible ? `<span class="flowcraft-wire-context-dismiss" data-hover="${model.contextHover ? 'true' : 'false'}" aria-label="${escape(COPY.dismissLabel)}">×</span>` : ''}
  </span>`;
}

function panel(model) {
  const messages = (model.messages || []).map(entry => {
    if (entry.role === 'user') {
      // Submitting sends the selection with the question, so the thread records
      // what the answer was about and not only the words typed.
      const sentContext = entry.context ? contextChip({ context: entry.context, meta: entry.meta }) : '';
      return `<div class="flowcraft-wire-message" data-role="user"><div class="flowcraft-wire-sent">${sentContext}<div class="flowcraft-wire-bubble" data-role="user">${escape(entry.text)}</div></div></div>`;
    }
    // A reply reads as one continuous message. The optional parts are graded by
    // how settled they are: `text` is stated outright, `claim` qualifies it,
    // `depends` names what is still conditional, `next` offers one step on.
    // Where the seam falls is a review question and lives in the annotations.
    const claim = entry.claim ? `<span class="flowcraft-wire-claim">${escape(entry.claim)}</span>` : '';
    const depends = entry.depends ? `<span class="flowcraft-wire-depends">${escape(entry.depends)}</span>` : '';
    const next = entry.next ? `<span class="flowcraft-wire-next">${escape(entry.next)} →</span>` : '';
    // Where an answer is grounded in retrieved material, the material is named
    // on the answer. It sits between the reply and the standing disclaimer
    // because it qualifies this reply specifically, where the disclaimer
    // qualifies every reply. An empty array is not the same as an absent one:
    // it is an answer that went looking and found nothing to cite, which is a
    // state a reviewer has to be able to see.
    const sources = Array.isArray(entry.sources)
      ? `<span class="flowcraft-wire-sources" data-empty="${entry.sources.length ? 'false' : 'true'}">${
          entry.sources.length
            ? entry.sources.map(item => `<span class="flowcraft-wire-source">${escape(item)}</span>`).join('')
            : `<span class="flowcraft-wire-source" data-empty="true">${escape(entry.sourcesEmpty || '')}</span>`
        }</span>`
      : '';
    const disclaimerText = disclaimerFor(entry);
    const disclaimer = disclaimerText ? `<span class="flowcraft-wire-disclaimer">${escape(disclaimerText)}</span>` : '';
    // The standing disclaimer sits under the bubble, not inside it. Inside, it
    // is one more line of the reply however quietly it is set — and a sentence
    // saying the reply may be wrong cannot be part of the reply it qualifies.
    // Outside and directly beneath, it reads as what it is: furniture attached
    // to every answer.
    return `<div class="flowcraft-wire-message" data-role="assistant"><span class="flowcraft-wire-avatar"></span><div class="flowcraft-wire-reply"><div class="flowcraft-wire-bubble">${escape(entry.text)}${claim}${depends}${next}${sources}</div>${disclaimer}</div></div>`;
  }).join('');

  const suggestions = (model.suggestions || []).length
    ? `<div class="flowcraft-wire-suggestions" data-part="suggestions">${model.suggestions.map(item => `<span class="flowcraft-wire-chip">${escape(item)}</span>`).join('')}</div>`
    : '';

  // A gate is a statement the user must accept before the panel will go on. It
  // sits in the conversation, below whatever the thread already holds, because
  // that is where the product puts it — a state of the conversation, not a
  // screen of its own.
  //
  // It renders *after* the messages rather than instead of them. A gate shown
  // on an empty panel asks the user to accept something before they can see
  // what they asked for; with their own entry already above it, the gate reads
  // as one step inside a conversation that has visibly started, and consenting
  // reads as continuing rather than as committing to an unknown.
  //
  // Its acceptance row and primary action are fixed-height and pinned to the
  // foot, so a note can point at either one rather than at the block as a whole.
  // A gate asks either for acceptance or for an answer, and the two are not the
  // same control. `consent` + `action` is a statement to accept: one way on, and
  // the way on stays inert until the box is ticked. `choices` is a question with
  // two answers, where neither is the default and one of them ends the flow — an
  // age check is the common case. Drawing a question as a statement would put a
  // primary button on one of two equal answers and tell the user which to pick.
  const gateChoices = (model.gate?.choices || []);
  const gate = model.gate ? `<div class="flowcraft-wire-gate" data-part="gate" data-follows-thread="${(model.messages || []).length ? 'true' : 'false'}">
    <span class="flowcraft-wire-gate-title">${escape(model.gate.title)}</span>
    <span class="flowcraft-wire-gate-body">${escape(model.gate.body)}</span>
    ${gateChoices.length
      ? `<span class="flowcraft-wire-gate-choices" data-part="gate-choices">${gateChoices.map(choice =>
          `<span class="flowcraft-wire-gate-choice" data-part="gate-choice:${escape(choice)}">${escape(choice)}</span>`).join('')}</span>`
      : `<span class="flowcraft-wire-gate-consent" data-part="gate-consent" data-checked="${model.gate.checked ? 'true' : 'false'}"><span class="flowcraft-wire-gate-box"></span>${escape(model.gate.consent)}</span>
    <span class="flowcraft-wire-gate-action" data-part="gate-action" data-enabled="${model.gate.checked ? 'true' : 'false'}">${escape(model.gate.action)}</span>`}
  </div>` : '';

  // `composer: false` is for a product that has no input at all. `'disabled'`
  // is a different claim: the input exists and the user can see it, but this
  // state cannot send. Removing it instead would show a panel the product does
  // not have, and a reviewer would read the missing input as a decision.
  // `generating` is the state that gets drawn wrong. It swaps send for **stop**
  // rather than greying send out: a greyed send says *you may not send*, stop
  // says *something is running and you can end it*, and only one of those is
  // true while a reply streams. Drawn as disabled, the composer loses the only
  // way out and tells the user the product is broken rather than busy.
  const composerMode = model.composer === false ? 'none'
    : model.composer === 'disabled' ? 'disabled'
    : model.composer === 'generating' ? 'generating' : 'enabled';
  const live = composerMode === 'enabled';
  // Requests the user has queued behind the one running. Each carries its own
  // remove control, because the queue is only honest if what was added can be
  // taken back out — a queue the user cannot edit is a wait with extra steps.
  const queue = (model.queue || []).length
    ? `<div class="flowcraft-wire-queue" data-part="queue">${model.queue.map((item, index) =>
        `<span class="flowcraft-wire-queued" data-part="queued:${index + 1}"><span class="flowcraft-wire-queued-mark">↳</span><span class="flowcraft-wire-queued-text">${escape(item)}</span><span class="flowcraft-wire-queued-drop" aria-label="${escape(COPY.dropLabel)}">🗑</span></span>`).join('')}</div>`
    : '';
  const control = composerMode === 'generating'
    ? `<span class="flowcraft-wire-stop" data-part="stop" role="img" aria-label="${escape(COPY.stopLabel)}"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="6" height="6" rx="1"/></svg></span>`
    : `<span class="flowcraft-wire-send" data-part="send" data-enabled="${live}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 3 8h3v6h4V8h3z"/></svg></span>`;
  const composer = composerMode === 'none' ? '' : `<div class="flowcraft-wire-composer" data-part="composer" data-enabled="${live}" data-state="${composerMode}">
    ${model.context ? contextChip(model, true) : ''}
    ${model.composerText
      ? `<span class="flowcraft-wire-input">${escape(model.composerText)}</span>`
      : `<span class="flowcraft-wire-placeholder">${escape(model.placeholder || COPY.placeholder)}</span>`}
    ${control}
  </div>`;
  // A standing line the product carries under its input — terms, a service
  // notice. It sits outside the field so it stays legible while the field is
  // inert, and it is furniture rather than a message: it does not change with
  // the state above it.
  const terms = model.terms || COPY.terms
    ? `<span class="flowcraft-wire-terms" data-part="terms">${escape(model.terms || COPY.terms)}</span>`
    : '';

  const title = model.title || COPY.panelTitle;
  return `<aside class="flowcraft-wire-panel" data-part="rail" aria-label="${escape(title)}">
    <header class="flowcraft-wire-panel-header" data-part="panel">${escape(title)}</header>
    <div class="flowcraft-wire-panel-body">
      <div class="flowcraft-wire-messages" data-part="messages">${messages}</div>
      ${gate}${suggestions}${queue}${composer}${terms}
    </div>
  </aside>`;
}

const CARD_WIDTH = 260, CARD_GAP = 18;
// The gutter is not one space but three lanes, in order out from the frame:
// the leaders' bend columns, a lane reserved for the transition riser that no
// leader enters, and the padding before the cards begin.
const LEADER_LANE = 10, LEADER_STEP = 9, TRANSITION_LANE = 18, RAIL_PAD = 12;
// Names a board may use for an element the DOM calls something else. Both the
// static anchor and the measured one resolve through this, so a note written
// with either word points at the same thing.
const PART_ALIAS = { answer: 'messages' };
// Vertical distance from a card's top edge to the centre of its owner chip.
const CHIP_OFFSET = 28;
const FRAME_WIDTH = 619, PAGE_WIDTH = 567, FRAME_WIDTH_EXPANDED = 861;

/** The point on the frame a note is about — on the element's edge, never on
 *  top of it. A dot dropped in the middle of a component covers the very thing
 *  the note is describing, and the reader loses both. */
function frameWidth(state) {
  if (HI_FI) return HI_FRAME.width;
  if (state.panel) return FRAME_WIDTH_EXPANDED;
  return hasRail(state) ? FRAME_WIDTH : PAGE_WIDTH;
}

function edgeOf(box) { return { x: box.x + box.width + 5, y: box.y + box.height / 2 }; }

// The panel anchors its furniture: the header at the top, the composer on the
// bottom edge with the suggestions stacked above it. Those positions are known
// here, so a note about one can point at it rather than at the frame edge.
function panelParts(state) {
  const bodyTop = P.headerHeight + 33;
  const composerTop = P.composer.y;
  const chips = (state.panel?.suggestions || []).length;
  const suggestionsHeight = chips ? chips * 31.88 + (chips - 1) * 10.63 + 12 : 0;
  const suggestionsBottom = composerTop - 19.73;
  const gateFoot = state.panel?.composer === false ? P.bodyBottom : suggestionsBottom - suggestionsHeight;
  const gateAction = gateFoot - P.gate.actionHeight / 2;
  const gateConsent = gateFoot - P.gate.actionHeight - P.gate.gap - P.gate.consentHeight / 2;
  return {
    header: { x: P.x + P.width, y: P.headerHeight / 2 },
    composer: { x: P.contentRight, y: composerTop + P.composer.height / 2 },
    context: { x: P.contentRight, y: P.contextChip.y + P.contextChip.height / 2 },
    // Chips are left-aligned and narrower than the column, so the column edge
    // is not their edge. The reference maximum is as far right as one reaches.
    suggestions: chips
      ? { x: P.contentX + P.chipMaxWidth, y: suggestionsBottom - suggestionsHeight / 2 + 6 }
      : { x: P.contentRight, y: suggestionsBottom },
    // Message heights depend on their copy, so the conversation is anchored as
    // a column: its top is fixed and its foot is wherever the composer starts.
    messages: { x: P.contentRight, y: (bodyTop + suggestionsBottom - suggestionsHeight) / 2 },
    // The gate's statement flows with its copy, but its acceptance control and
    // primary action are fixed-height furniture sitting on the foot of whatever
    // is below them, so both can be pointed at individually — which matters,
    // because a note about a gate is almost always about one of those two and
    // not about the statement. Where that foot falls depends on whether the
    // product's composer is on screen, so it is measured rather than assumed.
    gate: { x: P.contentRight, y: (bodyTop + gateAction) / 2 },
    gateConsent: { x: P.contentRight, y: gateConsent },
    gateAction: { x: P.contentRight, y: gateAction },
  };
}

function targetPoint(state, id) {
  const width = frameWidth(state);
  if (id === 'rail') return state.panel ? panelParts(state).header : { x: width - 6, y: frameHeight(state) / 2 };
  if (state.panel) {
    const parts = panelParts(state);
    if (id === 'panel') return parts.header;
    if (id === 'composer') return parts.composer;
    if (id === 'context') return parts.context;
    if (id === 'suggestions') return parts.suggestions;
    if (id === 'answer' || id === 'messages') return parts.messages;
    if (id === 'gate') return parts.gate;
    // `answer` is the author's word for the thread; the DOM calls it `messages`.
    // Both names must resolve the same way here and in `PART_ALIAS`, or a note
    // written with one of them silently keeps the fallback anchor.
    if (id === 'gate-consent') return parts.gateConsent;
    if (id === 'gate-action') return parts.gateAction;
  }
  if (id === 'trigger') {
    const anchor = pageFor(state).bars.find(bar => bar.id === state.trigger?.anchor);
    if (!anchor) return null;
    return { x: anchor.x + anchor.width + 8, y: state.trigger.expanded ? anchor.y - 26 : anchor.y - 7 };
  }
  // `action:<label>` points at one button of the trigger rather than the pair.
  // A transition caused by a specific control has to leave that control, or the
  // reader is told a group of buttons produced the next state and not which.
  if (id.startsWith('action:')) {
    const wanted = id.slice(7);
    const anchor = pageFor(state).bars.find(bar => bar.id === state.trigger?.anchor);
    const actions = state.trigger?.actions || [];
    const index = actions.indexOf(wanted);
    if (!anchor || index === -1) return null;
    const right = anchor.x + anchor.width;
    const left = right - actions.length * 58 + index * 58;
    return { x: left + 58, y: anchor.y - 25 };
  }
  const box = boxesOf(pageFor(state)).find(item => item.id === id);
  return box ? edgeOf(box) : null;
}

// Cards are placed against the thing they describe rather than stacked in
// arrival order, so the leader is exact by construction instead of estimated.
// Height is approximated from the copy; the estimate only has to be generous
// enough that two cards never collide, because a collision is the one failure
// a reader would actually notice.
function cardHeight(body) {
  const perLine = 17;
  const weight = [...body].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 1 : 0.55), 0);
  return 28 + 24 + 14 + Math.max(1, Math.ceil(weight / perLine)) * 20;
}

function annotations(state) {
  const notes = (state.annotations || []).map(note => ({ ...note, point: targetPoint(state, note.target), height: cardHeight(note.body) }));
  // Anchored notes lead; unanchored commentary falls to the bottom.
  notes.sort((a, b) => (a.point ? a.point.y : Infinity) - (b.point ? b.point.y : Infinity));
  // Two notes about the same element would otherwise start from one identical
  // point and run the same first leg, drawing one line where there are two.
  // Their anchors fan along the element's edge instead.
  const shared = new Map();
  for (const note of notes) if (note.point) shared.set(note.target, (shared.get(note.target) || 0) + 1);
  const seen = new Map();
  for (const note of notes) {
    if (!note.point || shared.get(note.target) < 2) continue;
    const index = seen.get(note.target) || 0;
    seen.set(note.target, index + 1);
    note.point = { ...note.point, y: note.point.y + (index - (shared.get(note.target) - 1) / 2) * 14 };
  }
  // The gutter between a frame and its cards carries two different kinds of
  // line, and they must not be drawn through each other: annotation leaders
  // turning out of the frame, and the transition rising out of it towards the
  // next state. Each gets its own reserved lane, sized to what this state
  // actually holds — the leaders' bend columns first, then a lane the leaders
  // never enter and the transition always uses, then the cards. A fixed gutter
  // put the riser at a constant offset that landed among the bend columns, so
  // on any state with more than a couple of notes the transition crossed every
  // leader on its way up.
  const anchored = notes.filter(note => note.point).length;
  const leaderZone = LEADER_LANE + Math.max(0, anchored - 1) * LEADER_STEP;
  const railX = frameWidth(state) + leaderZone + TRANSITION_LANE + RAIL_PAD;
  // The leader enters at the chip, not at the card's midline: the card's top is
  // set explicitly here, so a chip-relative endpoint is exact, while a
  // midline endpoint would inherit every error in the height estimate above.
  let cursor = 0;
  for (const note of notes) {
    note.y = Math.max(cursor, note.point ? note.point.y - CHIP_OFFSET : cursor);
    cursor = note.y + note.height + CARD_GAP;
  }
  const cards = notes.map((note, index) => `<article class="flowcraft-annotation-card" data-kind="${escape(note.kind)}" data-note="${index}" style="position:absolute;left:${railX}px;top:${note.y}px"><span class="flowcraft-annotation-chip">${escape({ interaction: 'Interaction', content: 'Content', note: 'UX Note' }[note.kind])}</span><div><p>${escape(note.body)}</p></div></article>`).join('');
  // The path written here is a fallback. It is computed from formulas that
  // restate the panel's CSS, and a formula that restates a layout drifts from it
  // the moment the layout changes — which is how notes about a consent gate came
  // to point into the message column above it. `data-target` and `data-note` let
  // the board re-anchor each leader to where its subject actually rendered, and
  // re-route so leaders do not cross. Without scripting the fallback still draws.
  const leaders = notes.map((note, index) => ({ note, index })).filter(item => item.note.point).map((item, order) => {
    const { note, index } = item;
    const bendX = frameWidth(state) + LEADER_LANE + order * LEADER_STEP;
    const cardY = note.y + CHIP_OFFSET;
    const path = `M${note.point.x},${note.point.y} L${bendX},${note.point.y} L${bendX},${cardY} L${railX},${cardY}`;
    return `<g data-kind="${escape(note.kind)}" data-note="${index}" data-target="${escape(PART_ALIAS[note.target] || note.target || '')}"><circle cx="${note.point.x}" cy="${note.point.y}" r="3"/><path d="${path}" fill="none"/></g>`;
  }).join('');
  const height = Math.max(frameHeight(state), cursor);
  return { cards, leaders, height, width: railX + CARD_WIDTH, leaderZone, railX };
}

// Leaders are re-anchored and re-routed against the rendered board.
//
// The generator cannot know where a panel's furniture ends up: the gate sits
// below a thread whose height is its copy's, so any anchor computed here is an
// estimate checked against itself. Measuring instead makes every dot land on the
// edge of the thing its note is about, and — knowing where all of them actually
// are — lets each leader take the first bend column that crosses none of the
// leaders already placed, rather than a column assigned by declaration order.
//
// A leader whose subject is not on this state, or a board opened without
// scripting, keeps the path the generator wrote.
const LEADER_SCRIPT = `<script>(function(){
  var LANE=${LEADER_LANE},STEP=${LEADER_STEP},CHIP=${CHIP_OFFSET};
  function box(el,frame){var r=el.getBoundingClientRect(),f=frame.getBoundingClientRect();
    return {x:r.left-f.left,y:r.top-f.top,w:r.width,h:r.height};}
  // Distance from a dot to an axis-aligned segment. A leader may not run over
  // another leader's dot: the dot is the one part of an annotation that says
  // which component it belongs to, and a line passing through it claims that
  // component for a second note.
  function near(seg,p){
    var x0=Math.min(seg[0].x,seg[1].x),x1=Math.max(seg[0].x,seg[1].x);
    var y0=Math.min(seg[0].y,seg[1].y),y1=Math.max(seg[0].y,seg[1].y);
    var cx=Math.max(x0,Math.min(p.x,x1)),cy=Math.max(y0,Math.min(p.y,y1));
    return Math.abs(p.x-cx)<4&&Math.abs(p.y-cy)<4;}
  function overDot(pts,dots,self){var ss=segs(pts);
    for(var i=0;i<dots.length;i++){var d=dots[i];
      if(Math.abs(d.x-self.x)<0.5&&Math.abs(d.y-self.y)<0.5)continue;
      for(var j=0;j<ss.length;j++)if(near(ss[j],d))return true;}
    return false;}
  function segs(p){var s=[];for(var i=1;i<p.length;i++)s.push([p[i-1],p[i]]);return s;}
  Array.prototype.forEach.call(document.querySelectorAll('.flowcraft-wire-state'),function(state){
    var frame=state.querySelector('.flowcraft-wire-frame');
    var svg=state.querySelector('.flowcraft-annotation-leader');
    if(!frame||!svg)return;
    var groups=Array.prototype.slice.call(svg.querySelectorAll('g[data-target]'));
    var items=[];
    groups.forEach(function(g){
      var id=g.getAttribute('data-target');if(!id)return;
      var card=state.querySelector('.flowcraft-annotation-card[data-note="'+g.getAttribute('data-note')+'"]');
      if(!card)return;
      var found=Array.prototype.slice.call(state.querySelectorAll('[data-part]')).filter(function(el){
        return el.getAttribute('data-part')===id;});
      if(!found.length)return;
      var circle=g.querySelector('circle');
      var was={x:parseFloat(circle.getAttribute('cx')),y:parseFloat(circle.getAttribute('cy'))};
      // Several elements can answer to one name — a context chip appears both in
      // the thread and in the composer. The generator's estimate says which one
      // the note meant, so take the match nearest to it.
      var el=found.reduce(function(best,cand){
        var b=box(cand,frame),bb=box(best,frame);
        var dc=Math.abs(b.y+b.h/2-was.y),db=Math.abs(bb.y+bb.h/2-was.y);
        return dc<db?cand:best;});
      var b=box(el,frame);
      items.push({g:g,circle:circle,path:g.querySelector('path'),card:card,part:id,
        x:b.x+b.w,y:b.y+b.h/2,cy:b.y+b.h/2,h:b.h,
        cardY:box(card,frame).y+CHIP,railX:box(card,frame).x});
    });
    // Several notes about one element would otherwise start from one identical
    // point and run the same first leg, drawing one line where there are three.
    // They fan along that element's own edge, within its height.
    var groups={};
    items.forEach(function(it){(groups[it.part]=groups[it.part]||[]).push(it);});
    Object.keys(groups).forEach(function(k){
      var g=groups[k];if(g.length<2)return;
      var step=Math.min(14,Math.max(6,(g[0].h-8)/(g.length-1)));
      g.forEach(function(it,i){it.y=it.cy+(i-(g.length-1)/2)*step;});
    });
    // A control can be both what a note is about and what carries the user to
    // the next state — the consent button is both. Both marks belong there, but
    // on the same pixel they read as one, so the annotation dot steps aside
    // along the control's own edge and the transition keeps the exact point.
    var tDots=[];
    Array.prototype.forEach.call(document.querySelectorAll('.flowcraft-wire-transition-dot'),function(c){
      var r=c.getBoundingClientRect(),f=frame.getBoundingClientRect();
      tDots.push({x:r.left+r.width/2-f.left,y:r.top+r.height/2-f.top});
    });
    items.forEach(function(it){
      tDots.forEach(function(d){
        if(Math.abs(d.x-it.x)>=7||Math.abs(d.y-it.y)>=7)return;
        // The dot stays exactly on the control: that is the mark saying which
        // control the note is about, and moving it off would cost more than the
        // overlap. The line steps off the transition's height instead, right at
        // the edge — a selected bar is 14px tall, so there is no room to fan
        // along it, and without this the two run together for the width of the
        // gutter and read as one line.
        it.dy=(it.cardY>=it.y)?9:-9;
      });
    });
    // The cards are restacked in the order their subjects actually appear down
    // the frame. Ordering them by the generator's estimate is what forced most
    // crossings: where a card sat above another whose subject was higher, no
    // routing could keep the two leaders apart — the crossing was topological,
    // not a matter of picking better columns. Cards with no subject keep to the
    // bottom as state-level commentary.
    var cards=Array.prototype.slice.call(state.querySelectorAll('.flowcraft-annotation-card'));
    var order=cards.map(function(card){
      var it=items.filter(function(i){return i.card===card;})[0];
      return {card:card,y:it?it.y:Infinity,h:card.getBoundingClientRect().height};
    }).sort(function(a,b){return a.y-b.y;});
    var cursor=0;
    order.forEach(function(row){
      var top=Math.max(cursor,row.y===Infinity?cursor:row.y-CHIP);
      row.card.style.top=top+'px';
      cursor=top+row.h+${CARD_GAP};
    });
    var body=state.querySelector('.flowcraft-wire-state-body');
    if(body&&cursor>parseFloat(body.style.height||0))body.style.height=cursor+'px';
    items.forEach(function(it){it.cardY=box(it.card,frame).y+CHIP;});
    // Which column a leader bends in is decided by how far down its card sits,
    // not by the order the notes were written, and not by searching.
    //
    // Every leader runs a horizontal leg from its own column out to the rail. A
    // leader whose card is lower has to get past all of those legs on its way
    // down, so an outer column makes it cross each one; searching correctly
    // refuses to move it and leaves it sharing the innermost column with its
    // neighbours, which draws several leaders as one line.
    //
    // Innermost-for-lowest nests the runs instead. Because the cards are stacked
    // in subject order, card order and subject order agree, so each leader's
    // vertical stays to the left of every card leg it passes and to the right of
    // every leader below it. No two share a column and none of them cross.
    items.sort(function(a,b){return b.cardY-a.cardY;});
    var lane=frame.getBoundingClientRect().width+LANE;
    var dots=items.map(function(it){return {x:it.x,y:it.y};});
    // The zone ends where the generator's reserved transition lane begins. A
    // nudge that runs past it puts a leader on the column the transition riser
    // uses, and the two are then drawn as one line for the height of the state —
    // which is the collision the reserved lane exists to prevent.
    var maxBx=lane+Math.max(0,items.length-1)*STEP;
    items.forEach(function(it,i){
      var bx=lane+i*STEP,pts;
      var build=function(){var at=it.y+(it.dy||0);
        return (it.dy?[{x:it.x,y:it.y},{x:it.x,y:at}]:[{x:it.x,y:it.y}])
          .concat([{x:bx,y:at},{x:bx,y:it.cardY},{x:it.railX,y:it.cardY}]);};
      pts=build();
      for(var n=0;n<6&&overDot(pts,dots,it);n+=1){
        bx+=(bx+STEP<=maxBx)?STEP:-STEP;
        pts=build();
      }
      it.circle.setAttribute('cx',it.x);it.circle.setAttribute('cy',it.y);
      it.path.setAttribute('d','M'+pts.map(function(p){return p.x+','+p.y;}).join(' L'));
    });
  });
})();<\/script>`;

const BOARD_PAD = 32, STATE_GAP = 120;

const rails = board.states.map(state => annotations(state));
const stateWidths = rails.map(rail => rail.width);
// Where each state sits on the board, so a transition can be drawn from one
// state to another rather than only within one.
const stateX = stateWidths.reduce((offsets, width, index) => {
  offsets.push(index === 0 ? BOARD_PAD : offsets[index - 1] + stateWidths[index - 1] + STATE_GAP);
  return offsets;
}, []);
const indexOfState = new Map(board.states.map((state, index) => [state.sourceNodeId, index]));

/** Everything inside a frame a connector should not be dragged across. Bands
 *  and placeholder bars are scenery; these carry meaning. */
function obstacles(state) {
  const boxes = [];
  const barById = new Map(boxesOf(pageFor(state)).map(box => [box.id, box]));
  for (const id of state.selections || []) {
    const bar = barById.get(id);
    if (bar) boxes.push({ x: bar.x - 3, y: bar.y - 5, width: bar.width + 6, height: bar.height + 10 });
  }
  if (state.trigger) {
    const anchor = barById.get(state.trigger.anchor);
    if (anchor) {
      const right = anchor.x + anchor.width;
      boxes.push(state.trigger.expanded
        ? { x: right - (state.trigger.actions || []).length * 58, y: anchor.y - 36, width: (state.trigger.actions || []).length * 58, height: 21 }
        : { x: right - 4, y: anchor.y - 13, width: 13, height: 13 });
    }
  }
  for (const id of state.invalid || []) {
    const bar = barById.get(id);
    if (bar) boxes.push({ x: bar.x - 5, y: bar.y - 5, width: bar.width + 10, height: bar.height + 10 });
  }
  if (state.panel) boxes.push({ x: P.x, y: 0, width: P.width, height: frameHeight(state) });
  if (HI_FI) {
    // At hi-fi the whole frame is content, so counting every element would tie
    // every route against every other. What still carries meaning is what the
    // board has marked plus the chrome — the same rule as low-fi, applied to
    // the elements this fidelity actually has.
    boxes.push({ x: 15, y: 14, width: HI_FRAME.width - 30, height: 28 });
    return boxes;
  }
  boxes.push({ x: 15, y: 17, width: 320, height: 21 });   // address pill copy
  boxes.push({ x: 30, y: 45, width: 300, height: 26 });   // page title
  return boxes;
}

function crosses(a, b, boxes) {
  const l = Math.min(a.x, b.x), r = Math.max(a.x, b.x), t = Math.min(a.y, b.y), bo = Math.max(a.y, b.y);
  return boxes.filter(box => l < box.x + box.width && r > box.x && t < box.y + box.height && bo > box.y).length;
}

/** Which way out of the frame drags the line across the least. */
function leaveFrame(state, origin) {
  const boxes = obstacles(state);
  const up = crosses(origin, { x: origin.x, y: 0 }, boxes);
  const right = crosses(origin, { x: frameWidth(state), y: origin.y }, boxes);
  if (up !== right) return up < right ? 'up' : 'right';
  // The counts tie whenever the control is inside the panel, because the panel
  // is one box and both routes start inside it. Take the shorter run: a control
  // on the panel's inner edge is a few pixels from the frame edge but the whole
  // height of the conversation from the top of it. Going up from there draws a
  // line down the column the annotation dots sit in, straight through them.
  return origin.y <= frameWidth(state) - origin.x ? 'up' : 'right';
}

// A board of states says what each state looks like but not what moves the user
// between them. A transition names the action and points at what it produces —
// it is a flow arrow, so unlike an annotation leader it carries an arrowhead.
function transitions() {
  const ENTRY = 60, APPROACH = 20, CHANNEL = 13, CLEARANCE = 14, ARRIVAL_STEP = 9;
  const planned = board.states.flatMap((state, index) => {
    if (!state.from) return [];
    const source = indexOfState.get(state.from.state);
    if (source === undefined) throw new Error(`Unknown transition source ${state.from.state}`);
    const sourceState = board.states[source];
    const origin = targetPoint(sourceState, state.from.via) || { x: frameWidth(sourceState), y: frameHeight(sourceState) / 2 };
    return [{
      state, source: sourceState, label: state.from.label,
      origin, sx: stateX[source] + origin.x, sy: origin.y,
      sourceX: stateX[source],
      // The riser takes the lane the source state reserved for it, clear of
      // every annotation leader bending out of that same frame.
      riseX: stateX[source] + frameWidth(sourceState) + rails[source].leaderZone + TRANSITION_LANE / 2,
      approachX: stateX[index] - APPROACH,
      entryX: stateX[index],
      target: state.sourceNodeId,
    }];
  });

  // Two transitions can arrive at one state — an ordinary path and a resumed
  // one, say. Entering at the same height puts both arrowheads on a single
  // mark, which says one thing arrives where two do. Each arrival takes its own
  // entry height, spread about the original one.
  const arrivals = new Map();
  for (const run of planned) {
    if (!arrivals.has(run.target)) arrivals.set(run.target, []);
    run.arrival = arrivals.get(run.target).length;
    arrivals.get(run.target).push(run);
  }
  for (const run of planned) {
    const count = arrivals.get(run.target).length;
    run.entryOffset = count < 2 ? 0 : (run.arrival - (count - 1) / 2) * ARRIVAL_STEP;
  }

  // Several outcomes can leave the same state. Sharing one band would draw them
  // as a single line with their labels on top of each other, so each run takes
  // the lowest channel no other run already occupies across its span.
  const occupied = [];
  for (const run of planned) {
    const span = [Math.min(run.riseX, run.approachX), Math.max(run.riseX, run.approachX)];
    run.channel = occupied.findIndex(taken => taken.every(([a, b]) => span[1] < a || span[0] > b));
    if (run.channel === -1) { run.channel = occupied.length; occupied.push([]); }
    occupied[run.channel].push(span);
  }

  // The band sits between the state labels and the frames. The topmost channel
  // must clear the labels, so the gap grows when the channels need more room
  // than it has — the lines never crowd into the labels instead.
  const labelGap = Math.max(68, 22 + Math.max(0, occupied.length - 1) * CHANNEL);
  // Measured from the board's own top edge: the states sit inside its padding.
  const frameTop = BOARD_PAD + 78 + labelGap;

  const paths = planned.map(run => {
    const band = frameTop - CLEARANCE - run.channel * CHANNEL;
    const entryY = frameTop + ENTRY + run.entryOffset;
    // Leaving straight to the right drags the line across whatever sits between
    // the control and the frame edge — with the panel open that is the whole
    // conversation. The exit takes the direction that crosses the least.
    const exit = leaveFrame(run.source, run.origin);
    // The run is split where it leaves the source frame. Only the part outside
    // gets a casing: a leader on its way to a card and this line have to cross
    // somewhere — the cards are beyond the gutter and the riser is in it — and
    // an uncased crossing reads as one line breaking rather than two lines
    // meeting. Casing the in-frame part instead would paint a stripe of canvas
    // across the very screen the board exists to show.
    const frameEdge = run.sourceX + frameWidth(run.source);
    const inFrame = exit === 'up'
      ? `M${run.sx},${frameTop + run.sy} L${run.sx},${frameTop}`
      : `M${run.sx},${frameTop + run.sy} L${frameEdge},${frameTop + run.sy}`;
    const outside = exit === 'up'
      ? `M${run.sx},${frameTop} L${run.sx},${band} L${run.riseX},${band}`
      : `M${frameEdge},${frameTop + run.sy} L${run.riseX},${frameTop + run.sy} L${run.riseX},${band}`;
    const d = `${outside} L${run.approachX},${band} L${run.approachX},${entryY} L${run.entryX},${entryY}`;
    const label = run.label
      ? `<text class="flowcraft-wire-transition-label" x="${(run.riseX + run.approachX) / 2}" y="${band - 6}" text-anchor="middle">${escape(run.label)}</text>`
      : '';
    return `<g><circle class="flowcraft-wire-transition-dot" cx="${run.sx}" cy="${frameTop + run.sy}" r="3.5"/><path class="flowcraft-wire-transition-casing" d="${d}"/><path class="flowcraft-wire-transition" d="${inFrame}"/><path class="flowcraft-wire-transition" d="${d}" marker-end="url(#wire-transition-arrow)"/>${label}</g>`;
  });

  if (!paths.length) return { svg: '', labelGap: 68 };
  const width = stateX.at(-1) + stateWidths.at(-1) + BOARD_PAD;
  const height = frameTop + Math.max(...rails.map(rail => rail.height)) + BOARD_PAD;
  return {
    labelGap,
    svg: `<svg class="flowcraft-wire-transitions" width="${width}" height="${height}" aria-hidden="true"><defs><marker id="wire-transition-arrow" viewBox="0 0 8 8" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z"/></marker></defs>${paths.join('')}</svg>`,
  };
}

const wired = transitions();

const states = board.states.map((state, index) => {
  const rail = rails[index];
  return `<article class="flowcraft-wire-state" data-source-node-id="${escape(state.sourceNodeId)}">
  <header class="flowcraft-wire-state-label" data-outcome="${escape(state.outcome)}">${escape(state.label)}</header>
  <div class="flowcraft-wire-state-body" style="height:${rail.height}px;width:${rail.width}px">${frame(state)}
    <svg class="flowcraft-annotation-leader" width="${rail.width}" height="${rail.height}" aria-hidden="true">${rail.leaders}</svg>
    ${rail.cards}</div>
</article>`;
}).join('');

const list = items => `<ul>${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;

const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(board.title)}｜Flowcraft</title><style>${SYSTEM_CSS}
:root{background:var(--page-canvas);color:var(--flow-formal-ink);font-family:var(--font-ui)}
*{box-sizing:border-box}
body{margin:0;padding:32px}
main{width:max-content;min-width:100%;display:grid;gap:28px}
/* Wide content scrolls inside its own container; the page body never does. */
main>*,.section-card{min-width:0}
h1{margin:0;font-size:clamp(28px,4vw,44px);letter-spacing:-.03em;text-wrap:balance}
.lede{max-width:820px;margin:14px 0 0;color:var(--page-ink-muted);font-size:16px;text-wrap:pretty}
.section-card{background:#fff;border:1px solid var(--page-border);border-radius:22px;padding:clamp(18px,3vw,32px)}
.section-card>h2{margin:0 0 6px;font-size:clamp(20px,3vw,28px);letter-spacing:-.02em}
.section-card>p.hint{margin:0 0 20px;color:var(--flow-formal-label);max-width:720px;text-wrap:pretty}


.flowcraft-wire-state{width:max-content}
.section-card{width:max-content;min-width:100%}
.state-source{margin:18px 0 0;color:var(--flow-formal-label);font-size:12px;letter-spacing:.04em}

.mapping{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}
.mapping h3{margin:0 0 8px;font-size:15px}
.mapping ul{margin:0;padding-inline-start:18px;color:var(--page-ink-strong);font-size:13px;line-height:1.7}
.legend{display:flex;flex-wrap:wrap;gap:16px;margin:0 0 18px;padding:0;list-style:none;color:var(--page-ink-muted);font-size:12px}
.legend b{display:inline-block;width:10px;height:10px;margin-inline-end:6px;border-radius:3px;vertical-align:-1px}
</style></head><body><main>
<header><h1>${escape(board.title)}</h1><p class="lede">${escape(board.lede)}</p></header>
<section class="section-card"><h2>Formal visualised flow</h2><p class="hint">使用者行為與自動系統流程分成兩條 line；虛線只表示兩條 line 之間的觸發與回傳。此圖由 pipeline 產生，與 wireframe 共用同一份 Flowcraft IR。</p>${await flowSection()}</section>
<section class="section-card"><h2>Wireframe states</h2><p class="hint">所有必要狀態直接攤在同一條 board 上，依 flow 順序由左至右閱讀；藍框是 happy path，黑框是 fail mode。規格說明放在每個 state 右側的 annotation rail。</p>
<ul class="legend"><li><b style="background:var(--annotation-interaction)"></b>Interaction — 設計與工程要實作的行為</li><li><b style="background:var(--annotation-content)"></b>Content — 給文案／PM 的內容請求</li><li><b style="background:var(--annotation-note)"></b>UX Note — 決策理由與注意事項</li></ul>
<div class="flowcraft-wire-board" style="--wire-state-label-gap:${wired.labelGap}px">${wired.svg}${states}</div></section>
<section class="section-card"><h2>What became UI — and what did not</h2><p class="hint">系統節點不會變成 wireframe 狀態；它們只以 annotation 或實作參考的形式存在。</p>
<div class="mapping"><div><h3>User-visible UI</h3>${list(board.mapping.visible)}</div><div><h3>Background only</h3>${list(board.mapping.background)}</div><div><h3>Explicitly out of Flow 1</h3>${list(board.mapping.outOfScope)}</div></div></section>
</main>${LEADER_SCRIPT}</body></html>`;

await writeFile(output, html);
console.log(`Rendered ${board.states.length} wireframe states to ${output}`);
