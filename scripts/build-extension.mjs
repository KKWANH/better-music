// Build the browser extension into dist/extension and zip it for the Chrome Web Store.
// No dependencies: node scripts/build-extension.mjs

import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist', 'extension');

await rm(join(root, 'dist'), { recursive: true, force: true });
await mkdir(out, { recursive: true });

// extension shell
await cp(join(root, 'extension'), out, { recursive: true });
// shared core
for (const file of ['theme.css', 'glass.js', 'album-color.js']) {
  await cp(join(root, 'src', file), join(out, file));
}
await cp(join(root, 'src', 'fonts'), join(out, 'fonts'), { recursive: true });

const { version } = JSON.parse(await readFile(join(out, 'manifest.json'), 'utf8'));
const zip = join(root, 'dist', `better-music-extension-${version}.zip`);
execFileSync('zip', ['-qr', zip, '.'], { cwd: out });
console.log(`built ${out}\nzipped ${zip}`);
