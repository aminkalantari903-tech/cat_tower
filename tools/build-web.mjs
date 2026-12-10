import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const out = join(root, 'www');
const skip = new Set(['node_modules', 'android', 'www', '.git', 'screenshots', 'tools']);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const name of ['index.html', 'manifest.webmanifest', 'styles.css', 'sw.js']) {
  try { cpSync(join(root, name), join(out, name)); } catch {}
}
for (const dir of ['art', 'assets', 'docs', 'fonts', 'icons', 'src', 'styles', 'vendor']) {
  try { cpSync(join(root, dir), join(out, dir), { recursive: true }); } catch {}
}
// copy package.json for reference (not required at runtime)
try { cpSync(join(root, 'package.json'), join(out, 'package.json')); } catch {}
console.log('www built');
