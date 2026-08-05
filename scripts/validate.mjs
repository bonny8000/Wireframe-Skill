import { access, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log(`Valid: ${manifest.components.length} components, ${manifest.templates.length} templates`);
