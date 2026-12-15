// Build the browser extension into dist/extension and zip it for the Chrome Web Store.
// No dependencies: node scripts/build-extension.mjs

import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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

// --dev: auto-reload when a new build lands in the same folder
const dev = process.argv.includes('--dev');
const manifestPath = join(out, 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
if (dev) {
  manifest.name += ' (dev)';
  manifest.content_scripts[0].js.push('dev-reload.js');
  manifest.web_accessible_resources[0].resources.push('build-id.txt');
  await writeFile(join(out, 'build-id.txt'), `${Date.now()}\n`);
} else {
  await rm(join(out, 'dev-reload.js'), { force: true });
}
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const createZip = (zipFile, targetDir) => {
  try {
    execFileSync('zip', ['-qr', zipFile, '.'], { cwd: targetDir, stdio: 'ignore' });
    return;
  } catch {}

  if (process.platform === 'win32') {
    const tarCmd = existsSync('C:\\Windows\\System32\\tar.exe')
      ? 'C:\\Windows\\System32\\tar.exe'
      : 'tar.exe';
    try {
      execFileSync(tarCmd, ['-a', '-c', '-f', zipFile, '-C', targetDir, '.'], { stdio: 'ignore' });
      return;
    } catch {}

    execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path '${targetDir.replace(/'/g, "''")}/*' -DestinationPath '${zipFile.replace(/'/g, "''")}' -Force`,
      ],
      { stdio: 'ignore' }
    );
    return;
  }

  throw new Error('No zip utility found. Please install zip or tar.');
};

const zip = join(root, 'dist', `better-music-extension-${manifest.version}${dev ? '-dev' : ''}.zip`);
createZip(zip, out);
console.log(`built ${out}\nzipped ${zip}`);
