import { readdirSync } from 'node:fs';
import { defineConfig } from 'rollup';
import resolve from '@rollup/plugin-node-resolve';
import esbuild from 'rollup-plugin-esbuild';

const componentEntries = Object.fromEntries(
  readdirSync('src/components', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => [
      `components/${entry.name}/index`,
      `src/components/${entry.name}/index.ts`,
    ]),
);

const input = {
  index: 'src/index.ts',
  ...componentEntries,
};

const external = (id) =>
  id === 'react' ||
  id === 'react-dom' ||
  id === 'react-dom/client' ||
  id.startsWith('react/') ||
  id.startsWith('react-dom/');

const plugins = [
  resolve({ extensions: ['.ts', '.tsx', '.js', '.jsx'] }),
  esbuild({
    target: 'es2022',
    jsx: 'automatic',
    jsxImportSource: 'react',
    tsconfig: 'tsconfig.build.json',
    sourceMap: true,
  }),
];

const shared = {
  input,
  external,
  plugins,
  treeshake: {
    moduleSideEffects: false,
    propertyReadSideEffects: false,
  },
};

export default defineConfig([
  {
    ...shared,
    output: {
      dir: 'dist/esm',
      format: 'es',
      preserveModules: true,
      preserveModulesRoot: 'src',
      entryFileNames: '[name].js',
      sourcemap: true,
      banner: '"use client";',
    },
  },
  {
    ...shared,
    output: {
      dir: 'dist/cjs',
      format: 'cjs',
      preserveModules: true,
      preserveModulesRoot: 'src',
      entryFileNames: '[name].cjs',
      exports: 'named',
      sourcemap: true,
    },
  },
]);
