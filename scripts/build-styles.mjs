import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';
import autoprefixer from 'autoprefixer';

const root = process.cwd();
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const componentsDir = path.join(src, 'components');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const banner = `/* ${pkg.name} v${pkg.version} | ${pkg.license} */\n`;

const kebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const compile = async (css, from) => {
  const result = await postcss([autoprefixer()]).process(css, { from });
  return result.css;
};

const baseRaw = await readFile(path.join(src, 'styles/base.css'), 'utf8');
const dirs = (await readdir(componentsDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const components = [];
for (const dir of dirs) {
  const file = path.join(componentsDir, dir, `${dir}.css`);
  try {
    await stat(file);
  } catch {
    continue;
  }
  components.push({
    name: dir,
    slug: kebab(dir),
    css: await readFile(file, 'utf8'),
  });
}

await mkdir(path.join(dist, 'styles'), { recursive: true });

const base = banner + (await compile(baseRaw, 'base.css'));
await writeFile(path.join(dist, 'styles', 'base.css'), base);

const fullParts = [base];
for (const component of components) {
  const css = banner + (await compile(component.css, `${component.name}.css`));
  await writeFile(path.join(dist, 'styles', `${component.slug}.css`), css);
  fullParts.push(css);
}

await writeFile(path.join(dist, 'styles.css'), fullParts.join('\n'));

console.log(
  `[styles] base.css + ${components.length} component stylesheets + styles.css`,
);
