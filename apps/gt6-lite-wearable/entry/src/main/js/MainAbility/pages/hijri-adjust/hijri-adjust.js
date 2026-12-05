import router from '@system.router';
import { formatHijriDate, getHijriDate, t } from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../../common/settings-store.js';

export default {
  data: {
    from: 'index',
    settings: { ...DEFAULT_SETTINGS },
    tempOffset: 0,
    title: 'Adjust Hijri Day',
    previewDate: '',
    offsetLabel: 'Day Offset',
    offsetText: '0',
    confirmLabel: 'Confirm'
  },

  onInit() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.tempOffset = loaded.hijriOffset;
      this.syncUi();
    });
  },

  syncUi() {
    const loc = this.settings.locale;
    this.title = t(loc, 'hijriAdjust');
    this.offsetLabel = t(loc, 'dayOffset');
    this.confirmLabel = t(loc, 'confirm');
    this.previewDate = formatHijriDate(new Date(), loc, this.tempOffset, true);
    this.offsetText =
      this.tempOffset > 0 ? `+${this.tempOffset}` : `${this.tempOffset}`;
  },

  decreaseDay() {
    this.tempOffset = Math.max(-2, this.tempOffset - 1);
    this.syncUi();
  },

  increaseDay() {
    this.tempOffset = Math.min(2, this.tempOffset + 1);
    this.syncUi();
  },

  confirmOffset() {
    const h = getHijriDate(new Date(), this.tempOffset);
    this.settings.hijriOffset = this.tempOffset;
    this.settings.hijriConfirmedMonth = h.monthKey;
    saveSettings(this.settings, () => {
      this.navigateBack();
    });
  },

  cancelAndReturn() {
    const h = getHijriDate(new Date(), this.settings.hijriOffset);
    this.settings.hijriConfirmedMonth = h.monthKey;
    saveSettings(this.settings, () => {
      this.navigateBack();
    });
  },

  handleSwipe(event) {
    if (event.direction === 'right') {
      this.cancelAndReturn();
    }
  },

  navigateBack() {
    const uri =
      this.from === 'settings' ? 'pages/settings/settings' : 'pages/index/index';
    router.replace({ uri });
  }
};
