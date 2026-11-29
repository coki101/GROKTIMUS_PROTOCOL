import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Create 4K-long-edge masters and smaller web variants. Originals remain intact.
// Install the pinned encoder in a temporary prefix so the application stays dependency-free.
const root = fileURLToPath(new URL('../public/img/premium/', import.meta.url));
const out = path.join(root, 'generated');
const manifestPath = path.join(root, 'manifest.json');
let temp;
const manifest = {};
await mkdir(out, { recursive: true });
await writeFile(manifestPath, '{}\n');
try {
  temp = await mkdtemp(path.join(tmpdir(), 'groktimus-art-'));
  const npm = process.env.npm_execpath;
  const args = ['install', '--prefix', temp, '--no-package-lock', '--no-audit', '--no-fund', '--include=optional', 'sharp@0.34.5'];
  if (npm) execFileSync(process.execPath, [npm, ...args], { stdio: 'inherit', timeout: 120000 });
  else execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, { stdio: 'inherit', timeout: 120000, shell: process.platform === 'win32' });
  const sharp = createRequire(path.join(temp, 'package.json'))('sharp');
  // A new panoramic render may be placed in premium/command-center.webp.
  // Until then, preserve the approved original scene, not a different humanoid.
  const sourceFiles = (await readdir(root)).filter(name => /\.(png|webp)$/i.test(name));
  if (!sourceFiles.includes('command-center.webp')) sourceFiles.push('command-center.webp');
  for (const file of sourceFiles) {
    const name = path.parse(file).name;
    try {
      const input = file === 'command-center.webp' && !(await readdir(root)).includes(file)
        ? path.resolve(root, '../../assets/command/command-center.webp')
        : path.join(root, file);
      const meta = await sharp(input).metadata();
      const longEdge = Math.max(meta.width, meta.height);
      const variants = [];
      for (const [label, edge] of [['web', name === 'command-center' ? 1920 : Math.min(1600, longEdge)], ['4k', 3840]]) {
        const width = Math.max(1, Math.round(meta.width * edge / longEdge));
        const height = Math.max(1, Math.round(meta.height * edge / longEdge));
        const dest = name + '-' + label + '.webp';
        let pipeline = sharp(input).resize(width, height, { kernel: 'lanczos3' });
        if (name === 'command-center' && longEdge < edge) pipeline = pipeline.sharpen({sigma: 0.6});
        await pipeline.webp({ quality: name === 'command-center' ? 92 : 87, alphaQuality: 95, effort: 4 }).toFile(path.join(out, dest));
        variants.push({ url: 'img/premium/generated/' + dest, width, height });
      }
      manifest[name] = variants;
      console.log('[art] Prepared ' + name + ': ' + variants.map(v => v.width+'x'+v.height).join(', '));
    } catch (error) {
      console.warn('[art] Original retained for ' + file + ': ' + error.message);
    }
  }
} catch (error) {
  console.warn('[art] Optional WebP encoder unavailable; serving original assets: ' + error.message);
} finally {
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  if (temp) await rm(temp, { recursive: true, force: true });
}
