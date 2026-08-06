import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Renders a formal wireframe board from a board description, following
// references/formal-wireframe-visual-spec.md. Styling comes from the design
// system stylesheet — this script places content, it does not restyle it.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [, , boardArg, flowArg, outputArg] = process.argv;
if (!boardArg) { console.error('Usage: node scripts/render-wireframe-board.mjs <board.json> [flow.html] [output.html]'); process.exit(1); }

const board = JSON.parse(await readFile(resolve(boardArg), 'utf8'));
const output = resolve(outputArg || resolve(boardArg).replace(/\.board\.json$/i, '.html'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const SYSTEM_CSS = (await Promise.all([
  'tokens/colors.css', 'tokens/typography.css', 'tokens/spacing.css', 'tokens/layout.css', 'tokens/effects.css',
  'styles/formal-flow.css', 'styles/formal-wireframe.css',
].map(file => readFile(resolve(root, file), 'utf8')))).join('\n');

// The formal flow for this board is not redrawn here. It is lifted from the
// generated flow page so the diagram beside the wireframes is provably the same
// artifact the pipeline produces, not a hand-made lookalike.
async function flowSection() {
  if (!flowArg) return '';
  const html = await readFile(resolve(flowArg), 'utf8');
  const sections = html.split('<section class="flowcraft-diagram"');
  const match = sections.find(section => section.includes(`aria-label="${escape(board.title)}"`));
  if (!match) throw new Error(`No generated diagram found for ${board.title}`);
  return `<section class="flowcraft-diagram"${match.slice(0, match.lastIndexOf('</section>'))}</section>`;
}

function frame(state) {
  const { page } = board;
  const barById = new Map(page.bars.map(bar => [bar.id, bar]));
  const selected = new Set(state.selections || []);
  const scroll = Array.from({ length: page.scrollbar.count }, (_value, index) => {
    const y = page.scrollbar.from + index * page.scrollbar.step;
    return index === page.scrollbar.activeIndex
      ? `<span class="flowcraft-wire-scrollbar" style="left:${page.scrollbar.x}px;top:${y}px;background:transparent;border:.5px solid var(--wire-scroll-dot-active)"></span>`
      : `<span class="flowcraft-wire-scrollbar" style="left:${page.scrollbar.x}px;top:${y}px"></span>`;
  }).join('');
  const bands = page.bands.map(band => `<span class="flowcraft-wire-band" style="left:${band.x}px;top:${band.y}px;width:${band.width}px;height:${band.height}px"></span>`).join('');
  const bars = page.bars.map(bar => `<span class="flowcraft-wire-bar" data-weight="${bar.weight || 'body'}" style="left:${bar.x}px;top:${bar.y}px;width:${bar.width}px;height:${bar.height}px"></span>`).join('');
  const selections = [...selected].map(id => {
    const bar = barById.get(id);
    if (!bar) throw new Error(`Unknown selection target ${id}`);
    const bleedX = 3, bleedY = bar.weight === 'heading' ? 5 : 4.5;
    return `<span class="flowcraft-wire-selection" style="left:${bar.x - bleedX}px;top:${bar.y - bleedY}px;width:${bar.width + bleedX * 2}px;height:${bar.height + bleedY * 2}px"></span>`;
  }).join('');
  let trigger = '';
  if (state.trigger) {
    const anchor = barById.get(state.trigger.anchor);
    const right = anchor.x + anchor.width;
    trigger = state.trigger.expanded
      ? `<span class="flowcraft-wire-trigger-actions" role="group" aria-label="Selection trigger" style="left:${right - state.trigger.actions.length * 58}px;top:${anchor.y - 36}px">${state.trigger.actions.map(action => `<span style="width:58px">${escape(action)}</span>`).join('')}</span>`
      : `<span class="flowcraft-wire-trigger" role="img" aria-label="Selection trigger" style="left:${right - 4}px;top:${anchor.y - 13}px"></span>`;
  }
  // The host page is identical whether the panel is open or shut; only the
  // frame grows. That is the whole point of reserving the edge — a trigger
  // anchored to a selection must not move when the assistant appears.
  const width = state.panel ? FRAME_WIDTH_EXPANDED : FRAME_WIDTH;
  const edge = state.panel ? panel(state.panel) : '<span class="flowcraft-wire-rail" aria-label="Collapsed assistant rail"></span>';
  return `<div class="flowcraft-wire-frame" style="width:${width}px">
    <span class="flowcraft-wire-band" style="left:0;top:0;width:${PAGE_WIDTH}px;height:${board.page.height || 698}px;background:var(--wire-page)"></span>
    ${bands}<div class="flowcraft-wire-chrome" style="right:${width - PAGE_WIDTH + 15}px">${escape(page.url)}</div>
    <div class="flowcraft-wire-title">${escape(page.title)}</div>
    ${bars}${selections}${scroll}${trigger}
    ${edge}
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
};

// Message bubbles are laid out by the browser, not by arithmetic here. Guessing
// a glyph width to pre-size a box is how the copy ended up spilling out of its
// bubble: the estimate was smaller than the text the browser actually drew, and
// a box measured against its own wrong estimate always looks correct.
// The panel's fixed furniture keeps the reference coordinates; only the parts
// whose size depends on copy are left to flow.
/** The selection, shown identically in the composer and in the thread. */
function contextChip(model, dismissible = false) {
  return `<span class="flowcraft-wire-context">
    <span class="flowcraft-wire-context-label">From your selection →</span>
    <span class="flowcraft-wire-context-value">${escape(model.context)}</span>
    ${dismissible ? `<span class="flowcraft-wire-context-dismiss" data-hover="${model.contextHover ? 'true' : 'false'}" aria-label="Clear selection">×</span>` : ''}
  </span>`;
}

function panel(model) {
  const messages = (model.messages || []).map(entry => {
    if (entry.role === 'user') {
      // Submitting sends the selection with the question, so the thread records
      // what the answer was about and not only the words typed.
      const sentContext = entry.context ? contextChip({ context: entry.context }) : '';
      return `<div class="flowcraft-wire-message" data-role="user"><div class="flowcraft-wire-sent">${sentContext}<div class="flowcraft-wire-bubble" data-role="user">${escape(entry.text)}</div></div></div>`;
    }
    // An answer is hydrated fact first, then the model's explanation of what it
    // means. The seam is invisible to the user; which half is source-bound is a
    // review question and lives in the annotations.
    const claim = entry.claim ? `<span class="flowcraft-wire-claim">${escape(entry.claim)}</span>` : '';
    const depends = entry.depends ? `<span class="flowcraft-wire-depends">${escape(entry.depends)}</span>` : '';
    const next = entry.next ? `<span class="flowcraft-wire-next">${escape(entry.next)} →</span>` : '';
    return `<div class="flowcraft-wire-message" data-role="assistant"><span class="flowcraft-wire-avatar"></span><div class="flowcraft-wire-bubble">${escape(entry.text)}${claim}${depends}${next}</div></div>`;
  }).join('');

  const suggestions = (model.suggestions || []).length
    ? `<div class="flowcraft-wire-suggestions">${model.suggestions.map(item => `<span class="flowcraft-wire-chip">${escape(item)}</span>`).join('')}</div>`
    : '';

  const composer = model.composer === false ? '' : `<div class="flowcraft-wire-composer">
    ${model.context ? contextChip(model, true) : ''}
    ${model.composerText
      ? `<span class="flowcraft-wire-input">${escape(model.composerText)}</span>`
      : `<span class="flowcraft-wire-placeholder">${escape(model.placeholder || '有什麼想問的嗎？')}</span>`}
    <span class="flowcraft-wire-send"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 3 8h3v6h4V8h3z"/></svg></span>
  </div>`;

  return `<aside class="flowcraft-wire-panel" aria-label="AI assistant panel">
    <header class="flowcraft-wire-panel-header">${escape(model.title || 'AI Assistant')}</header>
    <div class="flowcraft-wire-panel-body">
      <div class="flowcraft-wire-messages">${messages}</div>
      ${suggestions}${composer}
    </div>
  </aside>`;
}

const CARD_WIDTH = 260, GUTTER = 32, CARD_GAP = 18;
// Vertical distance from a card's top edge to the centre of its owner chip.
const CHIP_OFFSET = 28;
const FRAME_WIDTH = 619, PAGE_WIDTH = 567, FRAME_WIDTH_EXPANDED = 861;
const RAIL_X = FRAME_WIDTH + GUTTER;

/** The point on the frame a note is about — on the element's edge, never on
 *  top of it. A dot dropped in the middle of a component covers the very thing
 *  the note is describing, and the reader loses both. */
function frameWidth(state) { return state.panel ? FRAME_WIDTH_EXPANDED : FRAME_WIDTH; }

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
  };
}

function targetPoint(state, id) {
  const width = frameWidth(state);
  if (id === 'rail') return state.panel ? panelParts(state).header : { x: width - 6, y: 349 };
  if (state.panel) {
    const parts = panelParts(state);
    if (id === 'panel') return parts.header;
    if (id === 'composer') return parts.composer;
    if (id === 'context') return parts.context;
    if (id === 'suggestions') return parts.suggestions;
    if (id === 'answer' || id === 'messages') return parts.messages;
  }
  if (id === 'trigger') {
    const anchor = board.page.bars.find(bar => bar.id === state.trigger?.anchor);
    if (!anchor) return null;
    return { x: anchor.x + anchor.width + 8, y: state.trigger.expanded ? anchor.y - 26 : anchor.y - 7 };
  }
  // `action:解釋這段` points at one button of the trigger rather than the pair.
  // A transition caused by a specific control has to leave that control, or the
  // reader is told a group of buttons produced the next state and not which.
  if (id.startsWith('action:')) {
    const wanted = id.slice(7);
    const anchor = board.page.bars.find(bar => bar.id === state.trigger?.anchor);
    const actions = state.trigger?.actions || [];
    const index = actions.indexOf(wanted);
    if (!anchor || index === -1) return null;
    const right = anchor.x + anchor.width;
    const left = right - actions.length * 58 + index * 58;
    return { x: left + 58, y: anchor.y - 25 };
  }
  const bar = board.page.bars.find(item => item.id === id);
  if (bar) return edgeOf(bar);
  const band = board.page.bands.find(item => item.id === id);
  if (band) return edgeOf(band);
  return null;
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
  const railX = frameWidth(state) + GUTTER;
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
  // The leader enters at the chip, not at the card's midline: the card's top is
  // set explicitly here, so a chip-relative endpoint is exact, while a
  // midline endpoint would inherit every error in the height estimate above.
  let cursor = 0;
  for (const note of notes) {
    note.y = Math.max(cursor, note.point ? note.point.y - CHIP_OFFSET : cursor);
    cursor = note.y + note.height + CARD_GAP;
  }
  const cards = notes.map(note => `<article class="flowcraft-annotation-card" data-kind="${escape(note.kind)}" style="position:absolute;left:${railX}px;top:${note.y}px"><span class="flowcraft-annotation-chip">${escape({ interaction: 'Interaction', content: 'Content', note: 'UX Note' }[note.kind])}</span><div><p>${escape(note.body)}</p></div></article>`).join('');
  const leaders = notes.filter(note => note.point).map((note, index) => {
    const bendX = frameWidth(state) + 10 + index * 9;
    const cardY = note.y + CHIP_OFFSET;
    const path = `M${note.point.x},${note.point.y} L${bendX},${note.point.y} L${bendX},${cardY} L${railX},${cardY}`;
    return `<g data-kind="${escape(note.kind)}"><circle cx="${note.point.x}" cy="${note.point.y}" r="3"/><path d="${path}" fill="none"/></g>`;
  }).join('');
  const height = Math.max(board.page.height || 698, cursor);
  return { cards, leaders, height, width: railX + CARD_WIDTH };
}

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
  const barById = new Map(board.page.bars.map(bar => [bar.id, bar]));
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
  if (state.panel) boxes.push({ x: P.x, y: 0, width: P.width, height: board.page.height || 698 });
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
  return up <= right ? 'up' : 'right';
}

// A board of states says what each state looks like but not what moves the user
// between them. A transition names the action and points at what it produces —
// it is a flow arrow, so unlike an annotation leader it carries an arrowhead.
function transitions() {
  const ENTRY = 60, EXIT_GUTTER = 14, APPROACH = 20, CHANNEL = 13, CLEARANCE = 14;
  const planned = board.states.flatMap((state, index) => {
    if (!state.from) return [];
    const source = indexOfState.get(state.from.state);
    if (source === undefined) throw new Error(`Unknown transition source ${state.from.state}`);
    const sourceState = board.states[source];
    const origin = targetPoint(sourceState, state.from.via) || { x: frameWidth(sourceState), y: 349 };
    return [{
      state, source: sourceState, label: state.from.label,
      origin, sx: stateX[source] + origin.x, sy: origin.y,
      sourceX: stateX[source],
      riseX: stateX[source] + frameWidth(sourceState) + EXIT_GUTTER,
      approachX: stateX[index] - APPROACH,
      entryX: stateX[index],
    }];
  });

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
    const entryY = frameTop + ENTRY;
    // Leaving straight to the right drags the line across whatever sits between
    // the control and the frame edge — with the panel open that is the whole
    // conversation. The exit takes the direction that crosses the least.
    const exit = leaveFrame(run.source, run.origin);
    const lead = exit === 'up'
      ? `M${run.sx},${frameTop + run.sy} L${run.sx},${band} L${run.riseX},${band}`
      : `M${run.sx},${frameTop + run.sy} L${run.riseX},${frameTop + run.sy} L${run.riseX},${band}`;
    const d = `${lead} L${run.approachX},${band} L${run.approachX},${entryY} L${run.entryX},${entryY}`;
    const label = run.label
      ? `<text class="flowcraft-wire-transition-label" x="${(run.riseX + run.approachX) / 2}" y="${band - 6}" text-anchor="middle">${escape(run.label)}</text>`
      : '';
    return `<g><circle class="flowcraft-wire-transition-dot" cx="${run.sx}" cy="${frameTop + run.sy}" r="3.5"/><path class="flowcraft-wire-transition" d="${d}" marker-end="url(#wire-transition-arrow)"/>${label}</g>`;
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
</main></body></html>`;

await writeFile(output, html);
console.log(`Rendered ${board.states.length} wireframe states to ${output}`);
