import { rm } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();

await Promise.all(
  ['dist', 'demo-dist'].map((dir) => rm(path.join(root, dir), { recursive: true, force: true })),
);

console.log('[clean] removed dist, demo-dist');
