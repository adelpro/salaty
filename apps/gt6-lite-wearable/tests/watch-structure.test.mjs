import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const watchRoot = path.resolve(__dirname, '..');
const mainDir = path.join(watchRoot, 'entry', 'src', 'main');
const abilityDir = path.join(mainDir, 'js', 'MainAbility');

function collectJsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('gt6-lite-wearable structure & synced core', () => {
  it('has valid config.json targeting liteWearable and existing page triplets', () => {
    const configPath = path.join(mainDir, 'config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    assert.ok(config.module.deviceType.includes('liteWearable'));
    assert.equal(config.module.js[0].window.designWidth, 466);

    const pages = config.module.js[0].pages;
    assert.ok(Array.isArray(pages) && pages.length === 8);
    assert.ok(pages.includes('pages/prayer-detail/prayer-detail'));
    assert.ok(pages.includes('pages/qibla/qibla'));
    assert.ok(pages.includes('pages/city-picker/city-picker'));
    assert.ok(pages.includes('pages/hijri-adjust/hijri-adjust'));

    for (const page of pages) {
      for (const ext of ['.hml', '.css', '.js']) {
        const pageFile = path.join(abilityDir, `${page}${ext}`);
        assert.ok(fs.existsSync(pageFile), `Missing page file: ${pageFile}`);
      }
    }
  });

  it('imports synced common/core/index.js and computes Algiers prayer times & Qibla', async () => {
    const coreEntry = path.join(abilityDir, 'common', 'core', 'index.js');
    assert.ok(fs.existsSync(coreEntry), 'Missing synced common/core/index.js');

    const core = await import(pathToFileURL(coreEntry).href);
    const algiers = core.getCityById('algiers');
    assert.equal(algiers.nameEn, 'Algiers');

    const times = core.calculatePrayerTimes(
      { latitude: algiers.latitude, longitude: algiers.longitude },
      new Date(2026, 2, 20),
      algiers.defaultMethod
    );
    assert.ok(times.fajr instanceof Date && !Number.isNaN(times.fajr.getTime()));
    assert.ok(times.isha.getTime() > times.fajr.getTime());

    const qibla = core.calculateQiblaBearing({
      latitude: algiers.latitude,
      longitude: algiers.longitude
    });
    assert.ok(qibla > 100 && qibla < 110, `Expected Algiers Qibla ~105-106°, got ${qibla}`);
  });

  it('passes node --check syntax validation on every watch JS file and signing script', () => {
    const jsFiles = collectJsFiles(abilityDir);
    assert.ok(jsFiles.length >= 10, `Expected >=10 JS files, found ${jsFiles.length}`);

    const signingScript = path.resolve(watchRoot, '..', '..', 'scripts', 'generate-signing-key.mjs');
    assert.ok(fs.existsSync(signingScript), `Missing signing script: ${signingScript}`);

    for (const file of [...jsFiles, signingScript]) {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    }
  });

  it('has DevEco wrapper configs, string resources, and valid PNG icon', () => {
    const requiredFiles = [
      path.join(watchRoot, 'build-profile.json5'),
      path.join(watchRoot, 'oh-package.json5'),
      path.join(watchRoot, 'hvigorfile.ts'),
      path.join(watchRoot, 'hvigor', 'hvigor-config.json5'),
      path.join(watchRoot, 'entry', 'build-profile.json5'),
      path.join(watchRoot, 'entry', 'oh-package.json5'),
      path.join(watchRoot, 'entry', 'hvigorfile.ts'),
      path.join(watchRoot, 'PHASE3_SIDELOAD.md'),
      path.join(mainDir, 'resources', 'base', 'element', 'string.json')
    ];

    for (const file of requiredFiles) {
      assert.ok(fs.existsSync(file), `Missing Phase 3 file: ${file}`);
    }

    const stringRes = JSON.parse(
      fs.readFileSync(path.join(mainDir, 'resources', 'base', 'element', 'string.json'), 'utf8')
    );
    assert.ok(Array.isArray(stringRes.string) && stringRes.string.length >= 2);

    const iconPath = path.join(mainDir, 'resources', 'base', 'media', 'icon.png');
    assert.ok(fs.existsSync(iconPath), `Missing icon: ${iconPath}`);
    const iconBytes = fs.readFileSync(iconPath);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.ok(
      iconBytes.subarray(0, 8).equals(pngMagic),
      'icon.png does not have a valid PNG header'
    );

    const phosphorIcons = [
      'fajr.png',
      'sunrise.png',
      'dhuhr.png',
      'asr.png',
      'maghrib.png',
      'isha.png',
      'compass.png',
      'clock.png',
      'tasbih.png',
      'gear-six.png',
      'bell.png',
      'bell-slash.png',
      'timer.png',
      'caret-left.png',
      'kaaba.png'
    ];
    for (const name of phosphorIcons) {
      const p = path.join(abilityDir, 'common', 'icons', name);
      assert.ok(fs.existsSync(p), `Missing Phosphor icon: ${p}`);
      const bytes = fs.readFileSync(p);
      assert.ok(bytes.subarray(0, 8).equals(pngMagic), `Invalid PNG header on ${name}`);
    }
  });
});
