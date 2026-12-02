import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const targets = [
  'src',
  'demo',
  'scripts',
  'README.md',
  'index.html',
  'package.json',
  'rollup.config.mjs',
  'vite.config.ts',
  'tsconfig.json',
  'tsconfig.build.json',
];
const extensions = new Set(['.ts', '.tsx', '.css', '.md', '.json', '.html', '.mjs']);
const emojiPattern = /\p{Extended_Pictographic}/gu;

const hits = [];
let scanned = 0;

async function walk(target) {
  const fullPath = path.join(root, target);
  const info = await stat(fullPath).catch(() => null);
  if (!info) return;

  if (info.isDirectory()) {
    const entries = await readdir(fullPath, { withFileTypes: true });
    for (const entry of entries) {
      await walk(path.join(target, entry.name));
    }
    return;
  }

  if (!extensions.has(path.extname(fullPath))) return;

  scanned += 1;
  const text = await readFile(fullPath, 'utf8');
  text.split(/\r?\n/).forEach((line, index) => {
    for (const match of line.matchAll(emojiPattern)) {
      hits.push(`${target}:${index + 1}  ${match[0]}  ${line.trim().slice(0, 80)}`);
    }
  });
}

for (const target of targets) {
  await walk(target);
}

if (hits.length > 0) {
  console.error(`[emoji] found ${hits.length} emoji character(s):`);
  console.error(hits.join('\n'));
  console.error('\nUse inline SVG or an icon component instead of emoji.');
  process.exit(1);
}

console.log(`[emoji] clean: ${scanned} files scanned, no emoji found`);
