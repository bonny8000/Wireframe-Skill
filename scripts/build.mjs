import { build } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
await build({
  entryPoints: [resolve(root, 'bundle-entry.jsx')],
  outfile: resolve(root, '_ds_bundle.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  jsx: 'transform',
  minify: false,
  plugins: [{
    name: 'react-global',
    setup(pluginBuild) {
      pluginBuild.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'react-global' }));
      pluginBuild.onLoad({ filter: /.*/, namespace: 'react-global' }, () => ({ contents: 'export default globalThis.React;', loader: 'js' }));
    },
  }],
});
console.log('Built _ds_bundle.js');
