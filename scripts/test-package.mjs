import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import * as esbuild from 'esbuild';

const root = process.cwd();
const require = createRequire(import.meta.url);
const pkg = require('../package.json');

const esm = await import('flood-control-ui');
const cjs = require('flood-control-ui');
const deepEsm = await import('flood-control-ui/components/Button');
const deepCjs = require('flood-control-ui/components/Button');

const expected = [
  'Button',
  'ActiveButton',
  'Alert',
  'ProgressBar',
  'TagBadge',
  'TaskStatus',
  'Tooltip',
  'ToastProvider',
  'InfoItem',
  'Input',
  'InputNumber',
  'Select',
  'DatePicker',
  'Form',
  'FormItem',
  'TabGroup',
  'LineChart',
  'Table',
  'Modal',
  'ThresholdForm',
  'StorageCurvePanel',
  'Switch',
  'GateSchedulePanel',
  'TitleBar',
  'PanelCard',
  'Popconfirm',
];

for (const name of expected) {
  assert.ok(name in esm, `ESM export missing: ${name}`);
  assert.ok(name in cjs, `CJS export missing: ${name}`);
}

assert.ok('Button' in deepEsm, 'deep ESM import missing Button');
assert.ok('Button' in deepCjs, 'deep CJS import missing Button');
assert.equal(typeof esm.useToast, 'function', 'ESM export missing useToast');
assert.equal(typeof cjs.useToast, 'function', 'CJS export missing useToast');
assert.ok(
  (await stat(path.join(root, 'dist/types/components/Button/index.d.ts'))).size > 0,
  'deep type declaration missing',
);

const styleFiles = ['styles.css', 'styles/base.css', 'styles/button.css', 'styles/line-chart.css'];
for (const file of styleFiles) {
  const info = await stat(path.join(root, 'dist', file));
  assert.ok(info.size > 200, `${file} looks empty`);
}

const buttonCss = await readFile(path.join(root, 'dist/styles/button.css'), 'utf8');
assert.ok(buttonCss.includes('.fui-button'), 'button.css missing .fui-button');
assert.ok(!buttonCss.includes('.fui-chart'), 'button.css leaked chart styles');

const entry = `
  import { Button } from './dist/esm/index.js';
  console.log(Button);
`;

const shaken = await esbuild.build({
  stdin: {
    contents: entry,
    resolveDir: root,
    sourcefile: 'tree-shake-entry.js',
    loader: 'js',
  },
  bundle: true,
  write: false,
  format: 'esm',
  minify: true,
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  logLevel: 'silent',
});

const output = shaken.outputFiles[0].text;
assert.ok(!output.includes('fui-chart'), 'tree-shaken bundle contains LineChart');
assert.ok(!output.includes('date-picker'), 'tree-shaken bundle contains DatePicker');

console.log(`[pack] ESM + CJS exports ok (${expected.length} components)`);
console.log(`[pack] per-component CSS ok (${styleFiles.length} files checked)`);
console.log(`[pack] Button-only bundle: ${(output.length / 1024).toFixed(1)} kB (minified, React external)`);
console.log(`[pack] package version ${pkg.version}, sideEffects ${JSON.stringify(pkg.sideEffects)}`);
