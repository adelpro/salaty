import router from '@system.router';
import {
  calculatePrayerTimes,
  formatCompactCountdown,
  formatTime,
  getPrayerLabel,
  getPrayerWindowStatuses,
  t
} from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings } from '../../common/settings-store.js';
import { getRtlLayout, resolveLocationContext } from '../../common/watch-context.js';

export default {
  data: {
    settings: { ...DEFAULT_SETTINGS },
    rowDir: 'row',
    alignItems: 'flex-start',
    textAlign: 'left',
    title: 'Schedule',
    rows: [],
    timerId: null
  },

  onInit() {
    this.refreshFromStorage();
  },

  onShow() {
    this.refreshFromStorage();
    this.startTicker();
  },

  onHide() {
    this.stopTicker();
  },

  onDestroy() {
    this.stopTicker();
  },

  refreshFromStorage() {
    loadSettings((loaded) => {
      this.settings = loaded;
      this.updateSchedule();
    });
  },

  startTicker() {
    this.stopTicker();
    this.updateSchedule();
    this.timerId = setInterval(() => {
      this.updateSchedule();
    }, 1000);
  },

  stopTicker() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  },

  updateSchedule() {
    const now = new Date();
    const s = this.settings;
    const { coords } = resolveLocationContext(s);
    const rtl = getRtlLayout(s.locale);
    const times = calculatePrayerTimes(coords, now, s.methodId, s.madhab);
    const statuses = getPrayerWindowStatuses(times, now, 30);

    this.rowDir = rtl.rowDir;
    this.alignItems = rtl.alignItems;
    this.textAlign = rtl.textAlign;
    this.title = t(s.locale, 'schedule');
    this.rows = statuses.map((item) => {
      const cfg = s.prayers[item.prayer];
      const isFard = Boolean(cfg);
      const isEnabled = !isFard || cfg.enabled;
      const isHighlight = item.isActiveWindow && isEnabled;
      const minUnit = t(s.locale, 'minShort');
      const compactWindow = item.isActiveWindow
        ? formatCompactCountdown(now, item.time)
        : '';

      return {
        prayer: item.prayer,
        isFard,
        icon: `/common/icons/${item.prayer}.png`,
        bellIcon: isEnabled
          ? '/common/icons/bell.png'
          : '/common/icons/bell-slash.png',
        label: getPrayerLabel(s.locale, item.prayer, now),
        timeText: formatTime(item.time, s.twentyFourHour),
        borderColor: isHighlight ? '#34d3c3' : '#14181a',
        labelColor: !isEnabled ? '#6b7280' : isHighlight ? '#34d3c3' : '#ffffff',
        timeColor: !isEnabled ? '#6b7280' : '#ffffff',
        subBadge: !isEnabled
          ? t(s.locale, 'off')
          : compactWindow,
        timerBadge:
          isFard && cfg.enabled && cfg.afterTimerEnabled
            ? `+${cfg.afterTimerMinutes}${minUnit}`
            : ''
      };
    });
  },

  openPrayer(prayer) {
    if (prayer === 'sunrise') {
      return;
    }
    router.replace({
      uri: 'pages/prayer-detail/prayer-detail',
      params: { prayer }
    });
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
