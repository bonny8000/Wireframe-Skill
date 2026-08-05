import { readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { parseUserFlowsMarkdown, createWireframeMapping } from '../lib/flow-ir.js';

const [, , inputArg, outputArg] = process.argv;
if (!inputArg) {
  console.error('Usage: node scripts/compile-user-flow.mjs <user-flows.md> [output.flow.json]');
  process.exit(1);
}
const input = resolve(inputArg);
const output = resolve(outputArg || input.replace(/\.md$/i, '.flow.json'));
const markdown = await readFile(input, 'utf8');
const document = parseUserFlowsMarkdown(markdown, basename(input));
document.wireframeMapping = createWireframeMapping(document);
await writeFile(output, `${JSON.stringify(document, null, 2)}\n`);
console.log(`Compiled ${document.diagrams.length} diagrams to ${output}`);
