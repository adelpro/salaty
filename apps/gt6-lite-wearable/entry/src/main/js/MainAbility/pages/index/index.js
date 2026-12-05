import router from '@system.router';
import vibrator from '@system.vibrator';
import {
  formatCompactCountdown,
  formatHijriDate,
  formatTime,
  getActiveAfterSalatTimer,
  getNextPrayer,
  getPrayerLabel,
  shouldPromptHijriAdjust,
  t
} from '../../common/core/index.js';
import { DEFAULT_SETTINGS, loadSettings } from '../../common/settings-store.js';
import { getRtlLayout, resolveLocationContext } from '../../common/watch-context.js';

export default {
  data: {
    settings: { ...DEFAULT_SETTINGS },
    rowDir: 'row',
    cityName: 'Algiers',
    qiblaText: '105°',
    hijriText: '',
    nextPrayerSubtitle: 'Next Prayer',
    prayerIcon: '/common/icons/fajr.png',
    prayerName: 'Fajr',
    prayerTime: '05:30',
    countdown: '−00:00:00',
    hasAfterTimer: false,
    afterTimerText: '',
    timerId: null,
    lastAlertKey: '',
    lastAfterTimerAlertKey: ''
  },

  onInit() {
    this.refreshFromStorage(false);
  },

  onShow() {
    this.refreshFromStorage(true);
    this.startTicker();
  },

  onHide() {
    this.stopTicker();
  },

  onDestroy() {
    this.stopTicker();
  },

  refreshFromStorage(checkHijriPrompt) {
    loadSettings((loaded) => {
      this.settings = loaded;
      if (
        checkHijriPrompt &&
        shouldPromptHijriAdjust(new Date(), loaded.hijriOffset, loaded.hijriConfirmedMonth)
      ) {
        this.stopTicker();
        router.replace({
          uri: 'pages/hijri-adjust/hijri-adjust',
          params: { from: 'index' }
        });
        return;
      }
      this.updateDisplay();
    });
  },

  startTicker() {
    this.stopTicker();
    this.updateDisplay();
    this.timerId = setInterval(() => {
      this.updateDisplay();
    }, 1000);
  },

  stopTicker() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  },

  updateDisplay() {
    const now = new Date();
    const s = this.settings;
    const { coords, cityName, qiblaDeg } = resolveLocationContext(s);
    const rtl = getRtlLayout(s.locale);
    const next = getNextPrayer(coords, now, s.methodId, s.madhab, s.prayers);
    const diffMs = next.time.getTime() - now.getTime();

    this.rowDir = rtl.rowDir;
    this.cityName = cityName;
    this.qiblaText = `${qiblaDeg}°`;
    this.hijriText = formatHijriDate(now, s.locale, s.hijriOffset, false);
    this.nextPrayerSubtitle = next.isTomorrow
      ? `${t(s.locale, 'nextPrayer')} (${t(s.locale, 'tomorrow')})`
      : t(s.locale, 'nextPrayer');
    this.prayerIcon = `/common/icons/${next.name}.png`;
    this.prayerName = getPrayerLabel(s.locale, next.name, next.time);
    this.prayerTime = formatTime(next.time, s.twentyFourHour);
    this.countdown = formatCompactCountdown(now, next.time);

    const activeTimer = getActiveAfterSalatTimer(
      coords,
      now,
      s.prayers,
      s.methodId,
      s.madhab
    );

    if (activeTimer) {
      this.hasAfterTimer = true;
      const pLabel = getPrayerLabel(s.locale, activeTimer.prayer, activeTimer.startedAt);
      const minUnit = t(s.locale, 'minShort');
      const remText = formatCompactCountdown(now, activeTimer.endsAt);
      this.afterTimerText = `${pLabel} +${activeTimer.totalMinutes}${minUnit} · ${remText}`;

      const timerAlertKey = `${activeTimer.prayer}-${activeTimer.endsAt.getTime()}`;
      if (
        s.vibrationEnabled &&
        activeTimer.remainingMs <= 1000 &&
        this.lastAfterTimerAlertKey !== timerAlertKey
      ) {
        this.lastAfterTimerAlertKey = timerAlertKey;
        try {
          vibrator.vibrate({ mode: 'long' });
        } catch (err) {
          // Ignore if previewer lacks vibrator hardware
        }
      }
    } else {
      this.hasAfterTimer = false;
      this.afterTimerText = '';
    }

    const alertKey = `${next.name}-${next.time.getTime()}`;
    if (s.vibrationEnabled && diffMs <= 1000 && diffMs >= 0 && this.lastAlertKey !== alertKey) {
      this.lastAlertKey = alertKey;
      try {
        vibrator.vibrate({ mode: 'long' });
      } catch (err) {
        // Ignore if previewer lacks vibrator hardware
      }
    }
  },

  handleSwipe(event) {
    if (event.direction === 'left') {
      this.goSchedule();
    } else if (event.direction === 'right') {
      this.goSettings();
    }
  },

  goSchedule() {
    router.replace({ uri: 'pages/schedule/schedule' });
  },

  goQibla() {
    router.replace({ uri: 'pages/qibla/qibla' });
  },

  goHijriAdjust() {
    router.replace({
      uri: 'pages/hijri-adjust/hijri-adjust',
      params: { from: 'index' }
    });
  },

  goTasbih() {
    router.replace({ uri: 'pages/tasbih/tasbih' });
  },

  goSettings() {
    router.replace({ uri: 'pages/settings/settings' });
  }
};
