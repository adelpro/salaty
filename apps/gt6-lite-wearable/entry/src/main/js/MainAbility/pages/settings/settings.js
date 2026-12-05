import geolocation from '@system.geolocation';
import router from '@system.router';
import {
  METHOD_PARAMS,
  formatHijriDate,
  getMadhabLabel,
  getMethodLabel,
  recommendCalculationMethod,
  t
} from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../../common/settings-store.js';
import { getRtlLayout, resolveLocationContext } from '../../common/watch-context.js';

const METHOD_KEYS = Object.keys(METHOD_PARAMS);

export default {
  data: {
    settings: { ...DEFAULT_SETTINGS },
    rowDir: 'row',
    alignItems: 'flex-start',
    textAlign: 'left',
    title: 'Settings',
    gpsLabel: 'Refresh GPS',
    gpsStatus: 'Tap to update',
    cityLabel: 'Select City',
    cityValue: 'Algiers',
    methodLabel: 'Calculation Method',
    methodValue: 'Muslim World League',
    madhabLabel: 'Asr Madhab',
    madhabValue: 'Shafi',
    hijriLabel: 'Hijri Date',
    hijriValue: '',
    formatLabel: 'Use 24 Hour Format',
    formatValue: '24h',
    languageLabel: 'Language',
    languageValue: 'English',
    vibrationLabel: 'Vibration',
    vibrationValue: 'ON'
  },

  onInit() {
    this.refreshFromStorage();
  },

  onShow() {
    this.refreshFromStorage();
  },

  refreshFromStorage() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.syncLabels();
    });
  },

  syncLabels() {
    const s = this.settings;
    const { cityName } = resolveLocationContext(s);
    const rtl = getRtlLayout(s.locale);
    const offsetStr =
      s.hijriOffset === 0
        ? ''
        : s.hijriOffset > 0
          ? ` (+${s.hijriOffset})`
          : ` (${s.hijriOffset})`;

    this.rowDir = rtl.rowDir;
    this.alignItems = rtl.alignItems;
    this.textAlign = rtl.textAlign;
    this.title = t(s.locale, 'settings');
    this.gpsLabel = t(s.locale, 'refreshGps');
    this.gpsStatus = s.customCoords
      ? `${s.customCoords.latitude.toFixed(2)}, ${s.customCoords.longitude.toFixed(2)}`
      : s.locale === 'ar'
        ? 'اضغط للتحديث'
        : 'Tap to update';
    this.cityLabel = t(s.locale, 'selectCity');
    this.cityValue = cityName;
    this.methodLabel = t(s.locale, 'calculationMethod');
    this.methodValue = getMethodLabel(s.locale, s.methodId);
    this.madhabLabel = t(s.locale, 'asrMadhab');
    this.madhabValue = getMadhabLabel(s.locale, s.madhab);
    this.hijriLabel = t(s.locale, 'hijriDate');
    this.hijriValue = `${formatHijriDate(new Date(), s.locale, s.hijriOffset, false)}${offsetStr}`;
    this.formatLabel = t(s.locale, 'use24HourFormat');
    this.formatValue = s.twentyFourHour ? t(s.locale, 'format24h') : t(s.locale, 'format12h');
    this.languageLabel = t(s.locale, 'language');
    this.languageValue = s.locale === 'ar' ? 'العربية' : 'English';
    this.vibrationLabel = s.locale === 'ar' ? 'الاهتزاز' : 'Vibration';
    this.vibrationValue = s.vibrationEnabled ? t(s.locale, 'on') : t(s.locale, 'off');
  },

  openCityPicker() {
    router.replace({ uri: 'pages/city-picker/city-picker' });
  },

  openHijriAdjust() {
    router.replace({
      uri: 'pages/hijri-adjust/hijri-adjust',
      params: { from: 'settings' }
    });
  },

  refreshGps() {
    const isAr = this.settings.locale === 'ar';
    this.gpsStatus = isAr ? 'جارٍ التحديد...' : 'Locating...';
    try {
      geolocation.getLocation({
        success: (data) => {
          this.settings.customCoords = {
            latitude: data.latitude,
            longitude: data.longitude
          };
          this.settings.customLabel = 'GPS';
          if (this.settings.methodAuto) {
            this.settings.methodId = recommendCalculationMethod(
              this.settings.customCoords
            );
          }
          this.syncLabels();
          saveSettings(this.settings);
        },
        fail: () => {
          this.gpsStatus = isAr ? 'تعذر التحديد' : 'GPS unavailable';
        }
      });
    } catch (err) {
      this.gpsStatus = isAr ? 'تعذر التحديد' : 'GPS unavailable';
    }
  },

  cycleMethod() {
    const idx = METHOD_KEYS.indexOf(this.settings.methodId);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % METHOD_KEYS.length;
    this.settings.methodId = METHOD_KEYS[nextIdx];
    this.settings.methodAuto = false;
    this.syncLabels();
    saveSettings(this.settings);
  },

  toggleMadhab() {
    this.settings.madhab = this.settings.madhab === 'hanafi' ? 'shafi' : 'hanafi';
    this.syncLabels();
    saveSettings(this.settings);
  },

  toggleTimeFormat() {
    this.settings.twentyFourHour = !this.settings.twentyFourHour;
    this.syncLabels();
    saveSettings(this.settings);
  },

  toggleLocale() {
    this.settings.locale = this.settings.locale === 'en' ? 'ar' : 'en';
    this.syncLabels();
    saveSettings(this.settings);
  },

  toggleVibration() {
    this.settings.vibrationEnabled = !this.settings.vibrationEnabled;
    this.syncLabels();
    saveSettings(this.settings);
  },

  handleSwipe(event) {
    if (event.direction === 'left') {
      this.goHome();
    }
  },

  goHome() {
    router.replace({ uri: 'pages/index/index' });
  }
};
