import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = resolve(root, '_ds_manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const componentNames = [
  'AnnotationTag','AutoFlowDiagram','BranchConnector','CalloutLeader','ChecklistGroup','CodePanel','CompareCard','DecisionNode','FlowCanvas','FlowConnector','FlowGroup','FlowNode','FlowSectionHeader','PhaseHeader','SourceTag','SpecCallout','StartEndNode','StepCard','Swimlane','VSBadge',
  'DeviceFrame','AnnotationCard','AnnotationOverlay','AnnotationRail','BrowserFrame','ChatPanel','FloatingTrigger','MessageBubble','SelectionHighlight','SidePanel','SuggestionChip','WireAvatar','WireBlock','WireButton','WireInput','WireModal','WireNavBar','WireState','WireStateBoard','WireText'
];
const frameNames = new Set(['DeviceFrame']);
const flowNames = new Set(componentNames.slice(0,20));
// A few components share a file with the primitive they compose, because they
// are only ever used together.
const sharedFiles = { AnnotationRail: 'components/wireframe/AnnotationCard.jsx', WireState: 'components/wireframe/WireStateBoard.jsx' };
manifest.components = componentNames.map(name => ({ name, sourcePath: sharedFiles[name] || `components/${frameNames.has(name) ? 'frames' : flowNames.has(name) ? 'flow' : 'wireframe'}/${name}.jsx` }));
manifest.templates = [
  { name:'Linear Flow', path:'templates/linear-flow.json' },
  { name:'Branching Flow', path:'templates/branching-flow.json' },
  { name:'Swimlane Flow', path:'templates/swimlane-flow.json' },
  { name:'Vertical Pipeline', path:'templates/vertical-pipeline.json' },
  { name:'Comparison Flow', path:'templates/comparison-flow.json' },
  { name:'Screenshot Redline', path:'templates/screenshot-redline.json' },
  { name:'Desktop + AI Side Panel', path:'templates/desktop-ai-panel.json' }
];
manifest.startingPoints = [
  { name:'Choose a flow pattern', path:'templates/README.md' },
  { name:'Flow canvas component', path:'components/flow/FlowCanvas.jsx' },
  { name:'Figma authoring specs', path:'figma/README.md' }
  ,{ name:'User flow conversion pipeline', path:'references/pipeline.md' }
];
manifest.cards = [
  ...(manifest.cards || []).filter(card => card.path !== 'templates/patterns.card.html'),
  { path:'templates/patterns.card.html', group:'Patterns', viewport:'1440x1050', subtitle:'Separated user, system and evidence lanes plus website + AI wireframe', name:'Flowcraft v0.2 patterns' }
];
manifest.globalCssPaths = ['styles.css'];
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Synced ${manifest.components.length} components and ${manifest.templates.length} templates`);
