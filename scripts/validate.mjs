import { access, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXAMPLES, buildExample } from './build-examples.mjs';
import { readTokens } from './build-tokens.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(resolve(root, '_ds_manifest.json'), 'utf8'));
const exported = await readFile(resolve(root, 'index.js'), 'utf8');
const failures = [];
for (const component of manifest.components) {
  try { await access(resolve(root, component.sourcePath)); } catch { failures.push(`Missing: ${component.sourcePath}`); }
  if (!exported.includes(`{ ${component.name} }`)) failures.push(`Not exported: ${component.name}`);
}
for (const template of manifest.templates) {
  try { await access(resolve(root, template.path)); } catch { failures.push(`Missing template: ${template.path}`); }
}
for (const file of ['styles.css','tokens/colors.css','tokens/typography.css','tokens/spacing.css','tokens/layout.css','lib/flow-ir.js','lib/flow-layout.js','lib/wireframe-plan.js','figma/variables.json','figma/component-specs.json','figma/plugin/manifest.json','figma/plugin/code.js','figma/plugin/ui.html']) {
  try { await access(resolve(root, file)); } catch { failures.push(`Missing foundation: ${file}`); }
}

// A token layer only holds if nothing bypasses it. Every styling defect fixed
// in 0.5.0 was a colour restated somewhere the tokens could not reach, so the
// rule is checked here rather than in a linter: `_adherence.oxlintrc.json` has
// sat in this repository wired to nothing, and an unenforced rule is how the
// drift happened in the first place.
const HEX = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;
const NEUTRAL = /^#(?:fff|ffffff|000|000000)$/i;
const SCANNED = ['components', 'lib', 'styles', 'scripts', 'figma/plugin/src'];
const GENERATED = /tokens\.generated\.json|figma[\\/]variables\.json|figma[\\/]plugin[\\/]code\.js|_ds_bundle\.js/;
async function scanForRawColor(directory) {
  const entries = await readdir(resolve(root, directory), { withFileTypes: true, recursive: true });
  for (const entry of entries) {
    if (!entry.isFile() || !/\.(js|jsx|mjs|css)$/.test(entry.name)) continue;
    const relativePath = `${entry.parentPath ?? entry.path}/${entry.name}`.replace(`${root}\\`, '').replace(`${root}/`, '').replace(/\\/g, '/');
    if (GENERATED.test(relativePath)) continue;
    const contents = await readFile(resolve(root, relativePath), 'utf8');
    const found = [...new Set([...contents.matchAll(HEX)].map(match => match[0]))].filter(value => !NEUTRAL.test(value));
    if (found.length) failures.push(`Raw color outside tokens/: ${relativePath} uses ${found.join(', ')} — add a token in tokens/ and reference it with var().`);
  }
}
for (const directory of SCANNED) await scanForRawColor(directory);

// A class the renderers emit with no rule behind it renders as nothing — an
// unstyled bubble is invisible, not obviously broken, so it survives review.
// The reverse is just as bad: a rule nothing emits is the dead CSS that made
// the leader lines a promise the spec kept and the output did not.
const stylesheets = (await Promise.all(['styles/formal-flow.css', 'styles/formal-wireframe.css', 'styles/hifi-wireframe.css']
  .map(file => readFile(resolve(root, file), 'utf8')))).join('\n');

// The hi-fi layer names roles and never colours, which only holds if every role
// it reads is one the contract actually defines. A `var()` with no declaration
// resolves to nothing and the element renders unstyled — invisible rather than
// obviously broken, so it survives review. This is the token-layer equivalent of
// the class-with-no-rule check below, and it caught three roles that were
// referenced by a component before anyone declared them.
const hiFiLayer = await readFile(resolve(root, 'styles/hifi-wireframe.css'), 'utf8');
const contract = await readFile(resolve(root, 'tokens/hifi-contract.css'), 'utf8');
const declaredRoles = new Set([...contract.matchAll(/^\s*(--hifi-[\w-]+)\s*:/gm)].map(match => match[1]));
const consumedRoles = new Set([...hiFiLayer.matchAll(/var\((--hifi-[\w-]+)/g)].map(match => match[1]));
for (const token of consumedRoles) {
  if (!declaredRoles.has(token)) failures.push(`Hi-fi role with no contract entry: ${token} is read by styles/hifi-wireframe.css but not declared in tokens/hifi-contract.css.`);
}
// The reverse is a maintenance cost rather than a defect: a contract entry
// nothing reads is a value someone has to keep in every product palette for no
// reason. Reported, not failed, because a palette may legitimately lead the layer.
const orphaned = [...declaredRoles].filter(token => !consumedRoles.has(token));
if (orphaned.length) console.warn(`Contract entries no component reads: ${orphaned.join(', ')}`);

// A product palette must never be committed. The contract is the system's; a
// brand is the consumer's, and one company's red in `tokens/` is how a
// product-agnostic system quietly stops being one.
const tokenFiles = await readdir(resolve(root, 'tokens'));
for (const file of tokenFiles) {
  const contents = await readFile(resolve(root, 'tokens', file), 'utf8');
  if (/--hifi-/.test(contents) && file !== 'hifi-contract.css') {
    failures.push(`Product palette in tokens/: ${file} declares --hifi-* roles. Palettes belong outside the repository — see references/hifi-wireframe.md.`);
  }
}
// Derived from the example registry rather than listed here, so adding an
// example extends this check automatically. A hand-kept list quietly stops
// covering the newest output, which is the output most likely to be wrong.
const renderedFiles = EXAMPLES.flatMap(example => [`${example.stem}.html`, ...(example.boards || []).map(board => board.output)]);
const rendered = (await Promise.all(renderedFiles
  .map(file => readFile(resolve(root, file), 'utf8').catch(() => '')))).join('\n');
const emitted = new Set([...rendered.matchAll(/class="([^"]*flowcraft[^"]*)"/g)]
  .flatMap(match => match[1].split(/\s+/)).filter(name => name.startsWith('flowcraft')));
// Matched on a selector boundary: `.a-b` contains `.a`, so a substring test
// silently passes when a class has been renamed.
for (const name of emitted) {
  if (!new RegExp(`\.${name}(?![\w-])`).test(stylesheets)) failures.push(`Class with no rule: .${name} is rendered but styled nowhere.`);
}
// Components may legitimately declare classes the current examples never reach,
// so an unused rule is reported rather than failed.
const declared = new Set([...stylesheets.matchAll(/\.(flowcraft-[\w-]+)/g)].map(match => match[1]));
const unused = [...declared].filter(name => !emitted.has(name));
if (unused.length) console.warn(`Rules not exercised by any example: ${unused.join(', ')}`);

// A custom property inside a presentation attribute is resolved only by engines
// that treat presentation attributes as CSS. Everywhere else the value is
// invalid and the element paints nothing — which is how the connector
// arrowheads vanished outside a browser while looking correct inside one.
const varInAttribute = [...rendered.matchAll(/\s(fill|stroke|stop-color|flood-color)="var\([^"]*\)"/g)];
if (varInAttribute.length) {
  const sample = [...new Set(varInAttribute.map(match => match[0].trim()))].slice(0, 3).join(', ');
  failures.push(`Custom property in a presentation attribute (${varInAttribute.length}×): ${sample} — style it with a CSS rule instead.`);
}

// Figma cannot read CSS, so its copy of the tokens is compiled. A compiled
// copy is only as good as the guarantee that it was recompiled.
const { light } = await readTokens();
const committedTokens = JSON.parse(await readFile(resolve(root, 'figma/tokens.generated.json'), 'utf8').catch(() => '{"modes":{"light":{}}}'));
const missing = Object.keys(light).filter(name => !(name in committedTokens.modes.light));
const stale = Object.keys(light).filter(name => name in committedTokens.modes.light && !/^var\(/.test(light[name]) && committedTokens.modes.light[name] !== light[name]);
if (missing.length || stale.length) failures.push(`figma/tokens.generated.json is out of date (${[...missing, ...stale].slice(0, 5).join(', ')}${missing.length + stale.length > 5 ? '…' : ''}) — run \`npm run build:tokens\``);

// The committed examples are the only thing most readers ever look at. If they
// no longer match what the current pipeline produces, the repository is
// advertising behaviour it does not have.
const scratch = await mkdtemp(join(tmpdir(), 'flowcraft-examples-'));
try {
  for (const example of EXAMPLES) {
    try { await access(resolve(root, example.source)); } catch { failures.push(`Missing example source: ${example.source}`); continue; }
    const rebuilt = await buildExample(example, scratch);
    for (const [relativePath, contents] of Object.entries(rebuilt)) {
      const committed = await readFile(resolve(root, relativePath), 'utf8').catch(() => null);
      if (committed === null) failures.push(`Missing generated example: ${relativePath}`);
      else if (committed !== contents) failures.push(`Stale generated example: ${relativePath} — run \`npm run build:examples\``);
    }
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}

if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`Valid: ${manifest.components.length} components, ${manifest.templates.length} templates, ${EXAMPLES.length} example(s) up to date`);
