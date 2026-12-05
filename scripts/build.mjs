import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../', import.meta.url);
const path = (relative) => new URL(relative, root);
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.woff2': 'font/woff2',
};
const assets = {};
for (const file of (await readdir(path('public/'))).sort()) {
  const type = contentTypes[extname(file)];
  if (!type) continue;
  const content = await readFile(path('public/' + file));
  assets[file === 'index.html' ? '/' : '/' + file] = [type, content.toString('base64')];
}
await mkdir(path('dist/server/'), { recursive: true });
await mkdir(path('dist/public/'), { recursive: true });
for (const file of ['index.js', 'tutor.js']) {
  await copyFile(path('server/' + file), path('dist/server/' + file));
}
for (const file of ['curriculum.js', 'business-dialogues.js']) {
  await copyFile(path('public/' + file), path('dist/public/' + file));
}
await writeFile(path('dist/server/assets.js'), 'export const assets = ' + JSON.stringify(assets) + ';\n');
console.log('Built Hibi Japanese Worker and PWA assets.');
