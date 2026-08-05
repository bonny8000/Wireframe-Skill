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
  const lanes = flow.lanes.map((lane,index) => `<div class="lane lane-${escape(lane.type)}" style="top:${flow.padding + index*flow.laneHeight}px;height:${flow.laneHeight-8}px"><div class="lane-label">${escape(lane.label)}</div></div>`).join('');
  const edges = flow.edges.map(edge => `<path d="${path(edge.points)}" class="edge ${edge.style === 'dashed'?'dashed':''} ${edge.handoff?'handoff':''} edge-${tone(edge.tone)}" marker-end="url(#arrow-${pageIndex})"/>${edge.label && edge.points[1] ? `<text x="${edge.points[1].x+5}" y="${(edge.points[1].y+edge.points[2].y)/2-5}">${escape(edge.label)}</text>`:''}`).join('');
  const nodes = flow.nodes.map(node => `<div class="node node-${tone(node.tone)} ${node.kind==='decision'?'decision':''}" style="left:${node.x}px;top:${node.y}px;width:${node.width}px;height:${node.height}px" data-node-id="${escape(node.id)}">${escape(node.label)}</div>`).join('');
  return `<div class="flow-scroll"><div class="flow-page" style="width:${flow.width}px;height:${flow.height}px">${lanes}<svg width="${flow.width}" height="${flow.height}" aria-hidden="true"><defs><marker id="arrow-${pageIndex}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#71717a"/></marker></defs>${edges}</svg>${nodes}</div></div>`;
}

let pageCounter = 0;
const sections = document.diagrams.map(diagram => {
  const pages = partitionDiagram(diagram, 18).map(page => renderPage(page, pageCounter++)).join('');
  return `<section class="diagram"><header><div><h2>${escape(diagram.title)}</h2><p>${diagram.nodes.length} nodes · ${diagram.edges.filter(edge=>edge.style!=='alignment').length} connections</p></div><span class="kind">${escape(diagram.kind)}</span></header>${pages}</section>`;
}).join('');
const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(document.source)} · Flowcraft</title><style>
:root{font-family:Inter,"Noto Sans TC","Microsoft JhengHei",sans-serif;color:#18181b;background:#f5f6f8}*{box-sizing:border-box}body{margin:0;padding:32px}main{max-width:1600px;margin:auto}h1{margin:0;font-size:30px}main>p{color:#71717a;margin:6px 0 28px}.diagram{background:#fff;border:1px solid #e4e4e7;border-radius:18px;padding:22px;margin-bottom:24px;content-visibility:auto;contain-intrinsic-size:auto 1200px auto 620px}.diagram>header{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:16px}.diagram h2{font-size:20px;margin:0}.diagram p{font-size:12px;color:#71717a;margin:4px 0 0}.kind{font-size:11px;color:#71717a;background:#f4f4f5;border-radius:999px;padding:5px 9px}.flow-scroll{overflow:auto;scrollbar-gutter:stable;overscroll-behavior:contain;margin-top:12px}.flow-page{position:relative;overflow:clip;border:1px solid #e4e4e7;border-radius:14px;background:#fff}.lane{position:absolute;inset-inline:0;border-block:1px solid #e4e4e7}.lane-user{background:#f5f9ff}.lane-system{background:#faf8ff}.lane-evidence{background:#f0fdf4}.lane-error{background:#fff1f2}.lane-label{position:sticky;left:0;width:140px;height:100%;display:grid;align-content:center;padding:18px;border-right:1px solid #e4e4e7;color:#52525b;font-size:12px;font-weight:700}.flow-page svg{position:absolute;inset:0;overflow:visible}.edge{fill:none;stroke:#a1a1aa;stroke-width:1.6}.edge-blue{stroke:#3a6ff0}.edge-purple{stroke:#7c5cfc}.edge-green{stroke:#16a34a}.edge-red{stroke:#e23d3d}.edge-yellow{stroke:#d97706}.edge.dashed{stroke-dasharray:6 5}.edge.handoff{stroke:#71717a;stroke-dasharray:5 5}.flow-page text{font-size:11px;fill:#71717a}.node{position:absolute;display:grid;place-items:center;padding:12px 16px;border:1.5px solid #d4d4d8;border-radius:12px;background:#fff;text-align:center;font-size:13px;font-weight:650;line-height:1.3;overflow-wrap:anywhere;box-shadow:0 1px 2px #18181b0d,0 4px 14px #18181b0f}.node-blue{background:#eaf1fe;border-color:#3a6ff0;color:#1d3f9e}.node-purple{background:#f1edfe;border-color:#7c5cfc;color:#4d2fc9}.node-green{background:#eaf7ee;border-color:#16a34a;color:#0d6b32}.node-red{background:#fceaea;border-color:#e23d3d;color:#a12424}.node-yellow{background:#fff4d6;border-color:#d97706;color:#7c3a03}.node.decision{border-radius:999px;padding-inline:32px}@supports not (content-visibility:auto){.diagram{contain:layout style paint}}@media(max-width:700px){body{padding:16px}.diagram{padding:14px}.diagram>header{align-items:flex-start;flex-direction:column;gap:8px}}
</style></head><body><main><h1>Flowcraft visual flow</h1><p>${escape(document.source)} · generated from Flowcraft IR</p>${sections}</main></body></html>`;
await writeFile(output, html);
console.log(`Rendered ${document.diagrams.length} diagrams to ${output}`);
