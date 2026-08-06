import { layoutDiagram, partitionDiagram } from '../../../lib/flow-layout.js';
import tokens from '../../tokens.generated.json';

// This file is bundled into figma/plugin/code.js by `npm run build`.
//
// It deliberately imports the same layout engine the HTML and React renderers
// use. The plugin previously carried its own copy, which had silently fallen
// behind: no cycle handling, no connector-corridor clamping, fixed-size
// decision diamonds, and recovery routes drawn inside the lane. Anything
// imported into Figma reproduced every bug the other renderers had already
// fixed, and nothing pointed that out because the copy still ran.

const T = tokens.modes.light;
const token = name => T[name] || '#000000';

// Tone appearance is stated once, in the same terms as formal-flow.css: an
// outcome owns the outline, the user lane owns the fill, and nothing else
// gets a colour just for being automatic.
const TONE = {
  primary: { bg: token('--flow-formal-user-fill'), border: token('--flow-formal-blue-line'), text: token('--flow-formal-blue-line') },
  success: { bg: token('--flow-formal-system-fill'), border: token('--flow-formal-success'), text: token('--flow-formal-node-ink') },
  danger: { bg: token('--flow-formal-system-fill'), border: token('--flow-formal-danger'), text: token('--flow-formal-node-ink') },
  neutral: { bg: token('--flow-formal-system-fill'), border: token('--flow-formal-system-fill'), text: token('--flow-formal-node-ink') },
};
TONE.category = TONE.neutral;
TONE.warning = TONE.neutral;

const LANE_FILL = { user: token('--flow-formal-user-lane') };
const laneFill = type => LANE_FILL[type] || '#FFFFFF';

const hex = value => {
  const clean = String(value).replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  return { r: parseInt(full.slice(0, 2), 16) / 255, g: parseInt(full.slice(2, 4), 16) / 255, b: parseInt(full.slice(4, 6), 16) / 255 };
};
const paint = value => [{ type: 'SOLID', color: hex(value) }];

async function textNode(value, size = 13, weight = 'Regular', color = token('--flow-formal-ink')) {
  const font = { family: 'Inter', style: weight };
  await figma.loadFontAsync(font);
  const text = figma.createText();
  text.fontName = font;
  text.characters = String(value || '');
  text.fontSize = size;
  text.lineHeight = { unit: 'PERCENT', value: 150 };
  text.fills = paint(color);
  return text;
}

async function createNode(model) {
  const decision = model.kind === 'decision' || model.shape === 'decision';
  const userRole = model.laneType === 'user';
  const semantic = model.tone === 'success' || model.tone === 'danger';
  const tone = TONE[model.tone] || TONE.neutral;
  const appearance = decision ? TONE.neutral : semantic ? tone : userRole ? TONE.primary : tone;

  const frame = figma.createFrame();
  frame.name = `${model.kind}/${model.id}`;
  frame.resize(model.width, model.height);
  frame.layoutMode = 'HORIZONTAL';
  frame.primaryAxisAlignItems = 'CENTER';
  frame.counterAxisAlignItems = 'CENTER';
  frame.paddingLeft = frame.paddingRight = frame.paddingTop = frame.paddingBottom = 12;
  frame.cornerRadius = decision ? 10 : 12;
  frame.rotation = decision ? 45 : 0;
  frame.fills = paint(appearance.bg);
  frame.strokes = paint(appearance.border);
  frame.strokeWeight = 1;
  frame.clipsContent = false;

  const label = await textNode(model.label, 14, 'Semi Bold', appearance.text);
  label.textAlignHorizontal = 'CENTER';
  label.textAutoResize = 'HEIGHT';
  // A diamond's usable text box is the square inscribed in it — side / √2.
  label.resize(decision ? Math.round(model.width / 1.414) : model.width - 24, label.height);
  label.rotation = decision ? -45 : 0;
  frame.appendChild(label);
  return frame;
}

function addLine(parent, a, b, color, dashed, arrow) {
  const line = figma.createLine();
  line.x = a.x; line.y = a.y;
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  if (!length) return;
  line.resize(length, 0);
  line.rotation = -Math.atan2(dy, dx) * 180 / Math.PI;
  line.strokes = paint(color);
  line.strokeWeight = 1.25;
  if (dashed) line.dashPattern = [6, 5];
  parent.appendChild(line);
  if (arrow) {
    const tip = figma.createPolygon();
    tip.pointCount = 3;
    tip.resize(8, 8);
    tip.x = b.x - 4; tip.y = b.y - 4;
    tip.rotation = -Math.atan2(dy, dx) * 180 / Math.PI - 90;
    tip.fills = paint(color);
    parent.appendChild(tip);
  }
}

function edgeColor(edge) {
  if (edge.tone === 'danger') return token('--flow-formal-danger');
  if (edge.tone === 'success') return token('--flow-formal-success');
  return edge.handoff ? token('--flow-formal-handoff') : token('--flow-formal-line');
}

async function importPage(page, originY) {
  const model = layoutDiagram(page);
  const frame = figma.createFrame();
  frame.name = `Flowcraft/${page.title}`;
  frame.x = 0; frame.y = originY;
  frame.resize(model.width, model.height);
  frame.fills = paint('#FFFFFF');
  frame.cornerRadius = 20;
  frame.clipsContent = false;
  figma.currentPage.appendChild(frame);

  const titleFrame = figma.createFrame();
  titleFrame.name = 'Flow section title';
  titleFrame.x = model.padding; titleFrame.y = model.padding;
  titleFrame.resize(model.width - model.padding * 2, model.titleHeight);
  titleFrame.cornerRadius = 10;
  titleFrame.fills = paint('#FFFFFF');
  titleFrame.strokes = paint(token('--flow-formal-ink'));
  titleFrame.layoutMode = 'HORIZONTAL';
  titleFrame.primaryAxisAlignItems = 'CENTER';
  titleFrame.counterAxisAlignItems = 'CENTER';
  frame.appendChild(titleFrame);
  const title = await textNode(page.title, 20, 'Semi Bold', token('--flow-formal-ink'));
  title.textAlignHorizontal = 'CENTER';
  titleFrame.appendChild(title);

  for (const lane of model.lanes) {
    const bg = figma.createFrame();
    bg.name = `Lane/${lane.index}/${lane.type}`;
    bg.x = model.padding; bg.y = lane.y;
    bg.resize(model.width - model.padding * 2, lane.height);
    bg.cornerRadius = 20;
    bg.fills = paint(laneFill(lane.type));
    bg.strokes = paint(token('--flow-formal-lane-border'));
    bg.clipsContent = false;
    frame.appendChild(bg);

    const badge = figma.createEllipse();
    badge.resize(36, 36); badge.x = 14; badge.y = 14;
    badge.fills = paint(token('--flow-formal-blue'));
    bg.appendChild(badge);
    const number = await textNode(String(lane.index), 14, 'Semi Bold', '#FFFFFF');
    number.x = 14 + (36 - number.width) / 2; number.y = 14 + (36 - number.height) / 2;
    bg.appendChild(number);
    const label = await textNode(lane.label, 16, 'Semi Bold', token('--flow-formal-ink'));
    label.x = 66; label.y = 14 + (36 - label.height) / 2;
    bg.appendChild(label);
  }

  for (const edge of model.edges) {
    const color = edgeColor(edge);
    const dashed = edge.recovery || edge.style === 'dashed';
    for (let index = 1; index < edge.points.length; index += 1) {
      addLine(frame, edge.points[index - 1], edge.points[index], color, dashed, index === edge.points.length - 1);
    }
    if (edge.label) {
      const anchor = edge.points[2] || edge.points[1];
      const text = await textNode(edge.label, 14, 'Bold', edge.tone === 'danger' ? token('--flow-formal-danger-label') : edge.tone === 'success' ? token('--flow-formal-success') : token('--flow-formal-label'));
      text.x = anchor.x + 7; text.y = anchor.y - 24;
      frame.appendChild(text);
    }
  }

  for (const node of model.nodes) {
    const layer = await createNode(node);
    layer.x = node.x; layer.y = node.y;
    frame.appendChild(layer);
  }
  return frame;
}

async function importDocument(document) {
  await figma.currentPage.loadAsync();
  let y = 0;
  const created = [];
  for (const diagram of document.diagrams || []) {
    // Pagination is the shared engine's decision too, so a long flow breaks in
    // Figma exactly where it breaks in the rendered page.
    for (const page of partitionDiagram(diagram, 18)) {
      const frame = await importPage(page, y);
      created.push(frame);
      y += frame.height + 120;
    }
  }
  figma.currentPage.selection = created;
  figma.viewport.scrollAndZoomIntoView(created);
  figma.ui.postMessage({ type: 'status', text: `Created ${created.length} editable flow frames.` });
  figma.notify(`Flowcraft: imported ${created.length} frames`);
}

async function createComponentSet(name, sample, y) {
  const components = [];
  let x = 0;
  for (const toneName of ['neutral', 'primary', 'success', 'danger']) {
    const tone = TONE[toneName];
    const size = name === 'StartEndNode' ? 104 : name === 'DecisionNode' ? 112 : 195;
    const component = figma.createComponent();
    component.name = `Tone=${toneName}`;
    component.x = x; component.y = y;
    component.resize(size, name === 'FlowNode' ? 66 : size);
    component.layoutMode = 'HORIZONTAL';
    component.primaryAxisAlignItems = 'CENTER';
    component.counterAxisAlignItems = 'CENTER';
    component.cornerRadius = name === 'DecisionNode' ? 10 : name === 'StartEndNode' ? 52 : 12;
    component.rotation = name === 'DecisionNode' ? 45 : 0;
    component.fills = paint(tone.bg);
    component.strokes = paint(tone.border);
    component.strokeWeight = 1;
    const label = await textNode(sample, 14, 'Semi Bold', tone.text);
    label.textAlignHorizontal = 'CENTER';
    label.rotation = name === 'DecisionNode' ? -45 : 0;
    component.appendChild(label);
    components.push(component);
    x += 260;
  }
  const set = figma.combineAsVariants(components, figma.currentPage);
  set.name = name;
  return set;
}

async function createLibrary() {
  if (figma.editorType !== 'figma') throw new Error('Component creation requires Figma Design.');
  await figma.currentPage.loadAsync();
  const sets = [
    await createComponentSet('FlowNode', 'Flow node', 0),
    await createComponentSet('DecisionNode', 'Decision?', 180),
    await createComponentSet('StartEndNode', 'Start / End', 360),
  ];
  figma.currentPage.selection = sets;
  figma.viewport.scrollAndZoomIntoView(sets);
  figma.ui.postMessage({ type: 'status', text: 'Created FlowNode, DecisionNode, and StartEndNode component sets with semantic tone variants.' });
  figma.notify('Flowcraft component starter created');
}

figma.showUI(__html__, { width: 540, height: 590, themeColors: true });
figma.ui.onmessage = async message => {
  try {
    if (message.type === 'import-flow') await importDocument(message.document);
    if (message.type === 'create-library') await createLibrary();
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error);
    figma.ui.postMessage({ type: 'status', text: `Error: ${text}` });
    figma.notify(text, { error: true });
  }
};
