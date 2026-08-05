import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { layoutDiagram, partitionDiagram } from '../lib/flow-layout.js';

const [, , inputArg, outputArg] = process.argv;
if (!inputArg) { console.error('Usage: node scripts/render-flow.mjs <flow.json> [output.html]'); process.exit(1); }
const input = resolve(inputArg);
const output = resolve(outputArg || input.replace(/\.flow\.json$/i, '.html'));
const document = JSON.parse(await readFile(input, 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const tone = value => ({primary:'blue',category:'purple',success:'green',danger:'red',warning:'yellow'}[value] || 'neutral');
const path = points => points.map((point,index) => `${index?'L':'M'}${point.x},${point.y}`).join(' ');

function renderPage(diagram, pageIndex) {
  const flow = layoutDiagram(diagram);
  const lanes = flow.lanes.map(lane => `<section class="lane lane-${escape(lane.type)}" style="top:${lane.y}px;height:${lane.height}px"><header class="lane-heading"><span class="lane-index">${lane.index}</span><span>${escape(lane.label)}</span></header></section>`).join('');
  const edges = flow.edges.map(edge => { const labelPoint = edge.points[2] || edge.points[1]; return `<path d="${path(edge.points)}" class="edge ${edge.recovery || edge.style === 'dashed'?'dashed':''} ${edge.handoff?'handoff':''} edge-${tone(edge.tone)}" marker-end="url(#arrow-${pageIndex})"/>${edge.label && labelPoint ? `<text class="label-${tone(edge.tone)}" x="${labelPoint.x+7}" y="${labelPoint.y-7}">${escape(edge.label)}</text>`:''}`; }).join('');
  const nodes = flow.nodes.map(node => node.kind === 'decision' || node.shape === 'decision'
    ? `<div class="decision" style="left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px" data-node-id="${escape(node.id)}"><span>${escape(node.label)}</span></div>`
    : `<div class="node node-${tone(node.tone)} ${node.laneType === 'user' ? 'node-user' : 'node-system'}" style="left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px" data-node-id="${escape(node.id)}">${escape(node.label)}</div>`).join('');
  return `<div class="flow-scroll"><div class="flow-page" style="width:${flow.width}px;height:${flow.height}px"><header class="section-title" style="left:${flow.padding}px;right:${flow.padding}px;top:${flow.padding}px;height:${flow.titleHeight}px">${escape(diagram.title)}</header>${lanes}<svg width="${flow.width}" height="${flow.height}" aria-hidden="true"><defs><marker id="arrow-${pageIndex}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="context-stroke"/></marker></defs>${edges}</svg>${nodes}</div></div>`;
}

let pageCounter = 0;
const sections = document.diagrams.map(diagram => {
  const pages = partitionDiagram(diagram, 18).map(page => renderPage(page, pageCounter++)).join('');
  return `<section class="diagram" aria-label="${escape(diagram.title)}"><div class="legend"><span>Blue · User action</span><span>Gray · System automation</span><span class="success-key">Green · Success</span><span class="danger-key">Red dashed · Failure / recovery</span></div>${pages}</section>`;
}).join('');
const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(document.source)} · Flowcraft</title><style>
:root{font-family:Inter,"Noto Sans TC","Microsoft JhengHei",sans-serif;color:#111;background:#f5f6f8}*{box-sizing:border-box}body{margin:0;padding:32px}main{max-width:1600px;margin:auto}h1{margin:0;font-size:30px}main>p{color:#71717a;margin:6px 0 28px}.diagram{background:#fff;border:1px solid #e4e4e7;border-radius:18px;padding:22px;margin-bottom:24px;content-visibility:auto;contain-intrinsic-size:auto 1200px auto 725px}.legend{display:flex;justify-content:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:10px;color:#71717a;font-size:12px}.success-key{color:#16a34a}.danger-key{color:#dc2626}.flow-scroll{overflow:auto;scrollbar-gutter:stable;overscroll-behavior:contain}.flow-page{position:relative;overflow:clip;background:#fff}.section-title{position:absolute;display:grid;place-items:center;padding:11px 36px;border:1px solid #111;border-radius:10px;background:#fff;font-size:20px;font-weight:600;line-height:1.5;text-align:center}.lane{position:absolute;left:28px;right:28px;border:1px solid #cfcfcf;border-radius:20px;background:#fff}.lane-user{background:#f7f8fa}.lane-heading{position:absolute;left:14px;top:14px;display:flex;align-items:center;gap:16px;font-size:16px;font-weight:700;letter-spacing:.04em}.lane-index{width:36px;height:36px;display:inline-grid;place-items:center;border-radius:999px;background:#0ea5e9;color:#fff;font-size:14px}.flow-page svg{position:absolute;inset:0;overflow:visible}.edge{fill:none;stroke:#b8b8b8;stroke-width:1.25}.edge-green{stroke:#16a34a}.edge-red{stroke:#dc2626}.edge.dashed{stroke-dasharray:6 5}.edge.handoff{stroke:#8b8b8b}.flow-page text{font-size:14px;font-weight:700;letter-spacing:.035em;fill:#71717a}.flow-page .label-green{fill:#16a34a}.flow-page .label-red{fill:#e45c5c}.node{position:absolute;display:grid;place-items:center;padding:12px;border:1px solid transparent;border-radius:12px;background:#f5f5f5;color:#525252;text-align:center;font-size:14px;font-weight:700;line-height:1.5;letter-spacing:.035em;overflow-wrap:anywhere}.node-user{border-color:#1ba7f6;background:#f0f8fb;color:#1ba7f6;box-shadow:0 4px 12px rgba(24,24,27,.07)}.node-green{border-color:#16a34a;background:#f5f5f5;color:#525252}.node-red{border-color:#dc2626;background:#f5f5f5;color:#525252}.decision{position:absolute;display:grid;place-items:center;border-radius:10px;background:#f5f5f5;color:#525252;transform:rotate(45deg)}.decision span{width:92px;transform:rotate(-45deg);text-align:center;font-size:14px;font-weight:700;line-height:1.5;letter-spacing:.035em}@supports not (content-visibility:auto){.diagram{contain:layout style paint}}@media(max-width:700px){body{padding:16px}.diagram{padding:12px}.legend{justify-content:flex-start}.section-title{font-size:18px}}
</style></head><body><main><h1>Flowcraft visual flow</h1><p>${escape(document.source)} · generated from Flowcraft IR</p>${sections}</main></body></html>`;
await writeFile(output, html);
console.log(`Rendered ${document.diagrams.length} diagrams to ${output}`);
