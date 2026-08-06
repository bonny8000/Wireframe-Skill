import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXAMPLES, buildExample } from './build-examples.mjs';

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
