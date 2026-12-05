import router from '@system.router';
import vibrator from '@system.vibrator';
import { getDhikrLabel, t } from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../../common/settings-store.js';

const TARGETS = [33, 99, 7];

export default {
  data: {
    settings: { ...DEFAULT_SETTINGS },
    title: 'Tasbih',
    dhikrText: 'SubhanAllah',
    count: 0,
    cycleText: '0 / 33',
    resetLabel: 'Reset',
    backLabel: 'Home'
  },

  onInit() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.count = loaded.tasbihCount;
      this.updateLabels();
    });
  },

  updateLabels() {
    const locale = this.settings.locale;
    const target = this.settings.tasbihTarget;
    this.title = t(locale, 'tasbih');
    this.dhikrText =
      target === 7 ? t(locale, 'tawaf') : getDhikrLabel(locale, this.count);
    this.resetLabel = t(locale, 'reset');
    this.backLabel = locale === 'ar' ? 'الرئيسية' : 'Home';

    const cycle =
      this.count === 0 ? 0 : this.count % target === 0 ? target : this.count % target;
    this.cycleText = `${cycle} / ${target}`;
  },

  increment() {
    this.count += 1;
    this.settings.tasbihCount = this.count;
    this.updateLabels();
    saveSettings(this.settings);

    if (this.settings.vibrationEnabled) {
      const target = this.settings.tasbihTarget;
      const isMilestone = target > 0 && this.count % target === 0;
      const mode = isMilestone ? 'long' : 'short';
      try {
        vibrator.vibrate({ mode });
      } catch (err) {
        // Ignore on previewers without vibrator
      }
    }
  },

  cycleTarget() {
    const idx = TARGETS.indexOf(this.settings.tasbihTarget);
    this.settings.tasbihTarget = TARGETS[(idx + 1) % TARGETS.length];
    this.updateLabels();
    saveSettings(this.settings);
  },

  resetCounter() {
    this.count = 0;
    this.settings.tasbihCount = 0;
    this.updateLabels();
    saveSettings(this.settings);
  },

  handleSwipe(event) {
    if (event.direction === 'right') {
      this.goHome();
    }
  },

  goHome() {
    router.replace({ uri: 'pages/index/index' });
  }
};
