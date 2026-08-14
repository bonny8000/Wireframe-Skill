import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

// Every generated artifact in examples/ is derived from a committed Markdown
// source. Regenerating is a single command, and `npm run validate` rebuilds into
// a scratch directory and compares — otherwise the repository ships a showcase
// that no longer reflects the code that produced it.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const EXAMPLES = [{
  source: 'examples/aia-user-flows.md',
  stem: 'examples/aia-user-flows',
  // The wireframe board embeds this flow's generated diagram, so it is rebuilt
  // in the same pass — the two must never disagree about what Flow 1 is.
  boards: [
    { board: 'examples/flow-1-selection-trigger.board.json', output: 'examples/flow-1-selection-trigger.html' },
    { board: 'examples/flow-2-explain-this.board.json', output: 'examples/flow-2-explain-this.html' },
    { board: 'examples/flow-3-ask-about-this.board.json', output: 'examples/flow-3-ask-about-this.html' },
  ],
}, {
  // A form flow with no assistant, no panel and no text selection, crossing
  // three screens. It is here so that generic products are covered by the
  // shipped examples: a change that only suits the assistant project breaks
  // this one first.
  source: 'examples/expense-claim-flows.md',
  stem: 'examples/expense-claim-flows',
  boards: [
    { board: 'examples/expense-claim.board.json', output: 'examples/expense-claim.html' },
  ],
}, {
  // The hi-fi fidelity, drawn with no product palette at all — it renders on
  // `tokens/hifi-contract.css` alone. If a hi-fi component ever starts
  // depending on one company's brand, this example breaks before any product
  // board does. It is also the reference for the composer's four states.
  source: 'examples/assistant-composer-flows.md',
  stem: 'examples/assistant-composer-flows',
  boards: [
    { board: 'examples/assistant-composer.board.json', output: 'examples/assistant-composer.html' },
  ],
}, {
  // The current Selection-to-AIA scope, kept alongside the superseded framing
  // above so both the one-click and the earlier two-entry design stay buildable.
  source: 'examples/selection-explain-flows.md',
  stem: 'examples/selection-explain-flows',
  boards: [
    { board: 'examples/flow-1-one-click-explain.board.json', output: 'examples/flow-1-one-click-explain.html' },
    { board: 'examples/flow-2-next-selection.board.json', output: 'examples/flow-2-next-selection.html' },
  ],
}, {
  // The current Selection-to-AIA scope. It supersedes the entry above: the
  // trigger is suppressed in two distinct cases, consent can branch into an age
  // check, and a request made while one is generating queues rather than being
  // refused. Both stay registered until the older framing is retired, because
  // an unregistered board is drawn but never checked.
  source: 'examples/selection-explain-queue-flows.md',
  stem: 'examples/selection-explain-queue-flows',
  boards: [
    { board: 'examples/flow-1-explain-queue-consent.board.json', output: 'examples/flow-1-explain-queue-consent.html' },
  ],
}];

function run(script, args) {
  const result = spawnSync(process.execPath, [resolve(root, 'scripts', script), ...args], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`${script} failed: ${result.stderr || result.stdout}`);
}

// `generatedAt` is a timestamp, so a byte comparison of the compiled IR would
// always differ. It is normalised out of the committed artifact instead.
function stripVolatile(json) {
  const copy = JSON.parse(json);
  delete copy.generatedAt;
  return `${JSON.stringify(copy, null, 2)}\n`;
}

/** Rebuilds one example into `outputDir` and returns { relativePath: contents }. */
export async function buildExample({ source, stem, boards = [] }, outputDir = root) {
  const target = resolve(outputDir, dirname(stem));
  await mkdir(target, { recursive: true });
  const name = basename(stem);
  const paths = {
    [`${stem}.flow.json`]: resolve(target, `${name}.flow.json`),
    [`${stem}.html`]: resolve(target, `${name}.html`),
    [`${stem}.wireframes.json`]: resolve(target, `${name}.wireframes.json`),
  };
  run('compile-user-flow.mjs', [resolve(root, source), paths[`${stem}.flow.json`]]);
  await writeFile(paths[`${stem}.flow.json`], stripVolatile(await readFile(paths[`${stem}.flow.json`], 'utf8')));
  run('render-flow.mjs', [paths[`${stem}.flow.json`], paths[`${stem}.html`]]);
  run('plan-wireframes.mjs', [paths[`${stem}.flow.json`], paths[`${stem}.wireframes.json`]]);
  for (const { board, output } of boards) {
    paths[output] = resolve(outputDir, output);
    await mkdir(dirname(paths[output]), { recursive: true });
    run('render-wireframe-board.mjs', [resolve(root, board), paths[`${stem}.html`], paths[output]]);
  }
  return Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([key, file]) => [key, await readFile(file, 'utf8')])));
}

if (resolve(process.argv[1] || '') === resolve(fileURLToPath(import.meta.url))) {
  for (const example of EXAMPLES) {
    await buildExample(example);
    console.log(`Rebuilt ${example.stem}.{flow.json,html,wireframes.json} from ${example.source}`);
  }
}
