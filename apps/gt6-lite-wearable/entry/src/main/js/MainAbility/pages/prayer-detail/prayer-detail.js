import router from '@system.router';
import { getPrayerLabel, t } from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../../common/settings-store.js';
import { getRtlLayout } from '../../common/watch-context.js';

const VALID_FARD = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const PRESET_MINUTES = [5, 10, 15, 20, 30];

export default {
  data: {
    prayer: 'fajr',
    settings: { ...DEFAULT_SETTINGS },
    rowDir: 'row',
    textAlign: 'left',
    prayerIcon: '/common/icons/fajr.png',
    bellIcon: '/common/icons/bell.png',
    prayerTitle: 'Fajr',
    enabledLabel: 'Salat Enabled',
    enabledText: 'ON',
    enabledColor: '#34d3c3',
    afterTimerLabel: 'After-Salat Timer',
    afterTimerText: 'OFF',
    afterTimerColor: '#9ca3af',
    durationLabel: 'Timer Duration',
    durationText: '15m',
    stepperTitleColor: '#6b7280',
    stepperValueColor: '#6b7280',
    stepperBtnBorder: '#374151'
  },

  onInit() {
    if (this.prayer && VALID_FARD.indexOf(this.prayer) === -1) {
      this.prayer = 'fajr';
    }
    loadSettings((loaded) => {
      this.settings = loaded;
      this.syncUi();
    });
  },

  syncUi() {
    const s = this.settings;
    const cfg = s.prayers[this.prayer];
    const loc = s.locale;
    const rtl = getRtlLayout(loc);

    this.rowDir = rtl.rowDir;
    this.textAlign = rtl.textAlign;
    this.prayerIcon = `/common/icons/${this.prayer}.png`;
    this.bellIcon = cfg.enabled
      ? '/common/icons/bell.png'
      : '/common/icons/bell-slash.png';
    this.prayerTitle = getPrayerLabel(loc, this.prayer);

    this.enabledLabel = t(loc, 'salatEnabled');
    this.enabledText = cfg.enabled ? t(loc, 'on') : t(loc, 'off');
    this.enabledColor = cfg.enabled ? '#34d3c3' : '#9ca3af';

    this.afterTimerLabel = t(loc, 'afterSalatTimer');
    this.afterTimerText = cfg.afterTimerEnabled ? t(loc, 'on') : t(loc, 'off');
    this.afterTimerColor = cfg.afterTimerEnabled ? '#34d3c3' : '#9ca3af';

    this.durationLabel = t(loc, 'timerDuration');
    this.durationText = `${cfg.afterTimerMinutes}${t(loc, 'minShort')}`;
    this.stepperTitleColor = cfg.afterTimerEnabled ? '#9ca3af' : '#4b5563';
    this.stepperValueColor = cfg.afterTimerEnabled ? '#ffffff' : '#6b7280';
    this.stepperBtnBorder = cfg.afterTimerEnabled ? '#34d3c3' : '#374151';
  },

  toggleEnabled() {
    const cfg = this.settings.prayers[this.prayer];
    cfg.enabled = !cfg.enabled;
    this.syncUi();
    saveSettings(this.settings);
  },

  toggleAfterTimer() {
    const cfg = this.settings.prayers[this.prayer];
    cfg.afterTimerEnabled = !cfg.afterTimerEnabled;
    this.syncUi();
    saveSettings(this.settings);
  },

  decreaseMinutes() {
    const cfg = this.settings.prayers[this.prayer];
    const step = cfg.afterTimerMinutes <= 5 ? 1 : 5;
    cfg.afterTimerMinutes = Math.max(1, cfg.afterTimerMinutes - step);
    this.syncUi();
    saveSettings(this.settings);
  },

  increaseMinutes() {
    const cfg = this.settings.prayers[this.prayer];
    const step = cfg.afterTimerMinutes < 5 ? 1 : 5;
    cfg.afterTimerMinutes = Math.min(90, cfg.afterTimerMinutes + step);
    this.syncUi();
    saveSettings(this.settings);
  },

  cyclePresetMinutes() {
    const cfg = this.settings.prayers[this.prayer];
    const idx = PRESET_MINUTES.indexOf(cfg.afterTimerMinutes);
    cfg.afterTimerMinutes = PRESET_MINUTES[(idx + 1) % PRESET_MINUTES.length];
    this.syncUi();
    saveSettings(this.settings);
  },

  handleSwipe(event) {
    if (event.direction === 'right') {
      this.goBack();
    }
  },

  goBack() {
    router.replace({ uri: 'pages/schedule/schedule' });
  }
};
