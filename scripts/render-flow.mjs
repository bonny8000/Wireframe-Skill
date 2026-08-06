import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layoutDiagram, partitionDiagram } from '../lib/flow-layout.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [, , inputArg, outputArg] = process.argv;
if (!inputArg) { console.error('Usage: node scripts/render-flow.mjs <flow.json> [output.html]'); process.exit(1); }
const input = resolve(inputArg);
const output = resolve(outputArg || input.replace(/\.flow\.json$/i, '.html'));
const document = JSON.parse(await readFile(input, 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const tone = value => ({ success: 'success', danger: 'danger' }[value] || 'neutral');
const path = points => points.map((point,index) => `${index?'L':'M'}${point.x},${point.y}`).join(' ');

// The rendered page and the React renderer are two hosts for one visual
// contract, so the stylesheet is read from the design system rather than
// restated here. Inlining keeps the output a single portable file; duplicating
// the rules is what let the two drift apart.
const SYSTEM_CSS = (await Promise.all([
  'tokens/colors.css', 'tokens/typography.css', 'tokens/spacing.css', 'tokens/layout.css', 'tokens/effects.css', 'styles/formal-flow.css',
].map(file => readFile(resolve(root, file), 'utf8')))).join('\n');

// Page chrome only: everything that draws a flow lives in formal-flow.css.
const PAGE_CSS = `
:root{font-family:var(--font-diagram);color:var(--flow-formal-ink);background:var(--page-canvas)}
*{box-sizing:border-box}
body{margin:0;padding:32px}
main{max-width:1600px;margin:auto}
h1{margin:0;font-size:30px}
main>p{color:var(--flow-formal-label);margin:6px 0 28px}
.diagram{background:#fff;border:1px solid var(--page-border);border-radius:18px;padding:22px;margin-bottom:24px;content-visibility:auto;contain-intrinsic-size:auto 1200px auto 725px}
.legend{display:flex;justify-content:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:10px;color:var(--flow-formal-label);font-size:12px}
.legend .success-key{color:var(--flow-formal-success)}
.legend .danger-key{color:var(--flow-formal-danger)}
.flow-scroll{overflow:auto;scrollbar-gutter:stable;overscroll-behavior:contain}
.flow-page{position:relative;overflow:clip;background:#fff}
.flow-page svg{position:absolute;inset:0;overflow:visible}
.flow-page .flowcraft-section-title,.flow-page .flowcraft-formal-lane,.flow-page .flowcraft-formal-node,.flow-page .flowcraft-decision-diamond{position:absolute}
.flow-page .flowcraft-lane-heading{position:absolute;left:14px;top:14px}
.edge{fill:none;stroke:var(--flow-formal-line);stroke-width:1.25}
.edge[data-tone='success']{stroke:var(--flow-formal-success)}
.edge[data-tone='danger']{stroke:var(--flow-formal-danger)}
.edge[data-handoff='true']{stroke:var(--flow-formal-handoff)}
.edge[data-dashed='true']{stroke-dasharray:6 5}
@supports not (content-visibility:auto){.diagram{contain:layout style paint}}
@media(max-width:700px){body{padding:16px}.diagram{padding:12px}.legend{justify-content:flex-start}}
`;

function renderPage(diagram, pageIndex) {
  const flow = layoutDiagram(diagram);
  const lanes = flow.lanes.map(lane => `<section class="flowcraft-formal-lane" data-lane="${escape(lane.type)}" style="left:${flow.padding}px;right:${flow.padding}px;top:${lane.y}px;height:${lane.height}px"><header class="flowcraft-lane-heading"><span class="flowcraft-lane-index">${lane.index}</span><span>${escape(lane.label)}</span></header></section>`).join('');
  const edges = flow.edges.map(edge => {
    const labelPoint = edge.points[2] || edge.points[1];
    const semantic = tone(edge.tone);
    const line = `<path d="${path(edge.points)}" class="edge" data-tone="${semantic}" data-handoff="${Boolean(edge.handoff)}" data-dashed="${Boolean(edge.recovery || edge.style === 'dashed')}" marker-end="url(#arrow-${pageIndex}-${semantic})"/>`;
    const label = edge.label && labelPoint ? `<text class="flowcraft-branch-label" data-tone="${semantic}" x="${labelPoint.x+7}" y="${labelPoint.y-7}">${escape(edge.label)}</text>` : '';
    return line + label;
  }).join('');
  const nodes = flow.nodes.map(node => node.kind === 'decision' || node.shape === 'decision'
    ? `<div class="flowcraft-decision-diamond" style="left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px" data-node-id="${escape(node.id)}"><span>${escape(node.label)}</span></div>`
    : `<div class="flowcraft-formal-node" data-role="${node.laneType === 'user' ? 'user' : 'system'}" data-tone="${escape(node.tone)}" style="left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px" data-node-id="${escape(node.id)}">${escape(node.label)}</div>`).join('');
  // One marker per semantic tone: `context-stroke` is not supported everywhere,
  // and a single grey arrowhead on a red failure branch reads as a neutral step.
  const markers = ['neutral','success','danger'].map(name => `<marker id="arrow-${pageIndex}-${name}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="${name === 'success' ? 'var(--flow-formal-success)' : name === 'danger' ? 'var(--flow-formal-danger)' : 'var(--flow-formal-line)'}"/></marker>`).join('');
  return `<div class="flow-scroll"><div class="flow-page flowcraft-formal-flow" style="width:${flow.width}px;height:${flow.height}px"><header class="flowcraft-section-title" style="left:${flow.padding}px;right:${flow.padding}px;top:${flow.padding}px;height:${flow.titleHeight}px">${escape(diagram.title)}</header>${lanes}<svg width="${flow.width}" height="${flow.height}" aria-hidden="true"><defs>${markers}</defs>${edges}</svg>${nodes}</div></div>`;
}

let pageCounter = 0;
const sections = document.diagrams.map(diagram => {
  const pages = partitionDiagram(diagram, 18).map(page => renderPage(page, pageCounter++)).join('');
  return `<section class="diagram" aria-label="${escape(diagram.title)}"><div class="legend"><span>Blue · User action</span><span>Gray · System automation</span><span class="success-key">Green · Success</span><span class="danger-key">Red dashed · Failure / recovery</span></div>${pages}</section>`;
}).join('');
const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(document.source)} · Flowcraft</title><style>${SYSTEM_CSS}${PAGE_CSS}</style></head><body><main><h1>Flowcraft visual flow</h1><p>${escape(document.source)} · generated from Flowcraft IR</p>${sections}</main></body></html>`;
await writeFile(output, html);
console.log(`Rendered ${document.diagrams.length} diagrams to ${output}`);
