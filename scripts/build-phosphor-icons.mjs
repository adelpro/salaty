import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const svgDir = path.join(
  rootDir,
  'node_modules',
  '@phosphor-icons',
  'core',
  'assets',
  'regular'
);
const outDir = path.join(
  rootDir,
  'apps',
  'gt6-lite-wearable',
  'entry',
  'src',
  'main',
  'js',
  'MainAbility',
  'common',
  'icons'
);

const ICONS = [
  { out: 'fajr.png', svg: 'moon-stars.svg', color: '#34d3c3' },
  { out: 'sunrise.png', svg: 'sun-horizon.svg', color: '#34d3c3' },
  { out: 'dhuhr.png', svg: 'sun.svg', color: '#34d3c3' },
  { out: 'asr.png', svg: 'sun-dim.svg', color: '#34d3c3' },
  { out: 'maghrib.png', svg: 'cloud-sun.svg', color: '#34d3c3' },
  { out: 'isha.png', svg: 'moon.svg', color: '#34d3c3' },
  { out: 'compass.png', svg: 'compass.svg', color: '#34d3c3' },
  { out: 'clock.png', svg: 'clock.svg', color: '#34d3c3' },
  { out: 'tasbih.png', svg: 'hand-tap.svg', color: '#34d3c3' },
  { out: 'gear-six.png', svg: 'gear-six.svg', color: '#34d3c3' },
  { out: 'bell.png', svg: 'bell.svg', color: '#34d3c3' },
  { out: 'bell-slash.png', svg: 'bell-slash.svg', color: '#6b7280' },
  { out: 'timer.png', svg: 'timer.svg', color: '#34d3c3' },
  { out: 'caret-left.png', svg: 'caret-left.svg', color: '#34d3c3' }
];

const KAABA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <polygon points="32,8 54,20 32,32 10,20" fill="#23272c" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="10,20 32,32 32,56 10,44" fill="#111315" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="32,32 54,20 54,44 32,56" fill="#181b1f" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/>
  <polygon points="10,27 32,39 32,43.5 10,31.5" fill="#f59e0b"/>
  <polygon points="32,39 54,27 54,31.5 32,43.5" fill="#fbbf24"/>
  <polygon points="40,42 46,38.7 46,48.5 40,51.8" fill="#fbbf24"/>
</svg>`;

fs.mkdirSync(outDir, { recursive: true });

let totalBytes = 0;
for (const item of ICONS) {
  const svgPath = path.join(svgDir, item.svg);
  if (!fs.existsSync(svgPath)) {
    console.error(`Missing Phosphor SVG: ${svgPath}`);
    process.exit(1);
  }
  const rawSvg = fs.readFileSync(svgPath, 'utf8');
  const coloredSvg = rawSvg.replace(/currentColor/g, item.color);
  const resvg = new Resvg(coloredSvg, {
    fitTo: { mode: 'width', value: 48 }
  });
  const pngBuffer = resvg.render().asPng();
  const outPath = path.join(outDir, item.out);
  fs.writeFileSync(outPath, pngBuffer);
  totalBytes += pngBuffer.length;
}

const kaabaResvg = new Resvg(KAABA_SVG, {
  fitTo: { mode: 'width', value: 64 }
});
const kaabaBuffer = kaabaResvg.render().asPng();
fs.writeFileSync(path.join(outDir, 'kaaba.png'), kaabaBuffer);
totalBytes += kaabaBuffer.length;

console.log(
  `Generated ${ICONS.length + 1} PNG icons (${totalBytes} bytes) in ${path.relative(rootDir, outDir)}`
);
