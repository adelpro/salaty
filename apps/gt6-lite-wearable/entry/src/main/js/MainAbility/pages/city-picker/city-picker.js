import router from '@system.router';
import { CITY_PRESETS, getCityById, t } from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../../common/settings-store.js';
import { getRtlLayout } from '../../common/watch-context.js';

export default {
  data: {
    settings: { ...DEFAULT_SETTINGS },
    rowDir: 'row',
    textAlign: 'left',
    title: 'Select City',
    cities: []
  },

  onInit() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.syncList();
    });
  },

  syncList() {
    const s = this.settings;
    const rtl = getRtlLayout(s.locale);
    this.rowDir = rtl.rowDir;
    this.textAlign = rtl.textAlign;
    this.title = t(s.locale, 'selectCity');
    this.cities = CITY_PRESETS.map((city) => {
      const isSelected = !s.customCoords && city.id === s.cityId;
      return {
        id: city.id,
        label: s.locale === 'ar' ? city.nameAr : city.nameEn,
        countryCode: city.countryCode,
        borderColor: isSelected ? '#34d3c3' : '#14181a',
        textColor: isSelected ? '#34d3c3' : '#ffffff'
      };
    });
  },

  selectCity(cityId) {
    const city = getCityById(cityId);
    this.settings.cityId = city.id;
    if (this.settings.methodAuto) {
      this.settings.methodId = city.defaultMethod;
    }
    this.settings.customCoords = null;
    this.settings.customLabel = '';
    saveSettings(this.settings, () => {
      this.goBack();
    });
  },

  handleSwipe(event) {
    if (event.direction === 'right') {
      this.goBack();
    }
  },

  goBack() {
    router.replace({ uri: 'pages/settings/settings' });
  }
};
