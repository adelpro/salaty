import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const srcDir = path.join(rootDir, 'packages', 'core', 'dist');
const destDir = path.join(
  rootDir,
  'apps',
  'gt6-lite-wearable',
  'entry',
  'src',
  'main',
  'js',
  'MainAbility',
  'common',
  'core'
);

if (!fs.existsSync(srcDir)) {
  console.error(`Missing core build directory: ${srcDir}`);
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });

const files = fs.readdirSync(srcDir).filter((name) => name.endsWith('.js'));
let totalBytes = 0;

for (const file of files) {
  const srcFile = path.join(srcDir, file);
  const destFile = path.join(destDir, file);
  fs.copyFileSync(srcFile, destFile);
  totalBytes += fs.statSync(destFile).size;
}

console.log(
  `Synced ${files.length} core JS files (${totalBytes} bytes) to ${path.relative(rootDir, destDir)}`
);
