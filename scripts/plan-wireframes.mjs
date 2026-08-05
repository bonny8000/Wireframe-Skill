import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createWireframePlan, auditWireframePlan } from '../lib/wireframe-plan.js';

const [, , inputArg, outputArg] = process.argv;
if (!inputArg) { console.error('Usage: node scripts/plan-wireframes.mjs <flow.json> [wireframes.plan.json]'); process.exit(1); }
const input = resolve(inputArg);
const output = resolve(outputArg || input.replace(/\.flow\.json$/i, '.wireframes.json'));
const document = JSON.parse(await readFile(input, 'utf8'));
const plan = createWireframePlan(document);
plan.audit = auditWireframePlan(plan);
await writeFile(output, `${JSON.stringify(plan, null, 2)}\n`);
console.log(`Planned ${plan.flows.length} wireframe flows to ${output}; ${plan.audit.findings.length} review findings`);
