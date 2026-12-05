import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CalculationMethod,
  Coordinates as AdhanCoordinates,
  Madhab as AdhanMadhab,
  PrayerTimes as AdhanPrayerTimes,
  Qibla as AdhanQibla
} from 'adhan';
import {
  CITY_PRESETS,
  DEFAULT_CITY_ID,
  DEFAULT_PRAYER_CONFIGS,
  calculatePrayerTimes,
  calculateQiblaBearing,
  formatCompactCountdown,
  formatCountdown,
  formatHijriDate,
  formatPrayerNotification,
  formatTime,
  getActiveAfterSalatTimer,
  getCityById,
  getDhikrLabel,
  getHijriDate,
  getMadhabLabel,
  getMethodLabel,
  getNextPrayer,
  getPrayerLabel,
  getPrayerWindowStatuses,
  getRelativeQiblaAngle,
  isQiblaAligned,
  recommendCalculationMethod,
  shouldPromptHijriAdjust,
  t
} from '../dist/index.js';

const TEST_CITIES = [
  { name: 'Algiers', latitude: 36.7538, longitude: 3.0588 },
  { name: 'Mecca', latitude: 21.4225, longitude: 39.8262 },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
  { name: 'London', latitude: 51.5074, longitude: -0.1278 },
  { name: 'Jakarta', latitude: -6.2088, longitude: 106.8456 }
];

const SEASONAL_DATES = [
  new Date(2026, 2, 20), // Mar 20
  new Date(2026, 5, 21), // Jun 21
  new Date(2026, 8, 22), // Sep 22
  new Date(2026, 11, 21) // Dec 21
];

const METHODS = [
  'MuslimWorldLeague',
  'UmmAlQura',
  'Egyptian',
  'NorthAmerica',
  'Karachi'
];

const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

describe('prayer-engine accuracy vs adhan@4.4.3', () => {
  it('matches adhan within ±2 minutes across 5 cities × 4 seasons × 5 methods', () => {
    let maxDiffMinutes = 0;

    for (const city of TEST_CITIES) {
      for (const date of SEASONAL_DATES) {
        for (const methodId of METHODS) {
          const ours = calculatePrayerTimes(
            { latitude: city.latitude, longitude: city.longitude },
            date,
            methodId,
            'shafi'
          );

          const adhanParams = CalculationMethod[methodId]();
          adhanParams.madhab = AdhanMadhab.Shafi;
          const ref = new AdhanPrayerTimes(
            new AdhanCoordinates(city.latitude, city.longitude),
            date,
            adhanParams
          );

          for (const prayer of PRAYERS) {
            const ourMs = ours[prayer].getTime();
            const refMs = ref[prayer].getTime();
            assert.ok(!Number.isNaN(ourMs), `${city.name} ${date.toISOString()} ${methodId} ${prayer} is NaN`);

            const diffMinutes = Math.abs(ourMs - refMs) / 60000;
            if (diffMinutes > maxDiffMinutes) {
              maxDiffMinutes = diffMinutes;
            }
            assert.ok(
              diffMinutes <= 2,
              `${city.name} ${date.toDateString()} ${methodId} ${prayer}: diff=${diffMinutes.toFixed(2)}m (ours=${ours[prayer].toISOString()}, ref=${ref[prayer].toISOString()})`
            );
          }
        }
      }
    }

    assert.ok(maxDiffMinutes <= 2, `Max diff ${maxDiffMinutes.toFixed(2)}m exceeded 2m`);
  });

  it('supports Hanafi Asr madhab accurately', () => {
    const algiers = { latitude: 36.7538, longitude: 3.0588 };
    const date = new Date(2026, 5, 21);

    const oursShafi = calculatePrayerTimes(algiers, date, 'MuslimWorldLeague', 'shafi');
    const oursHanafi = calculatePrayerTimes(algiers, date, 'MuslimWorldLeague', 'hanafi');

    const params = CalculationMethod.MuslimWorldLeague();
    params.madhab = AdhanMadhab.Hanafi;
    const refHanafi = new AdhanPrayerTimes(
      new AdhanCoordinates(algiers.latitude, algiers.longitude),
      date,
      params
    );

    assert.ok(oursHanafi.asr.getTime() > oursShafi.asr.getTime());
    const diffMin = Math.abs(oursHanafi.asr.getTime() - refHanafi.asr.getTime()) / 60000;
    assert.ok(diffMin <= 2, `Hanafi Asr diff=${diffMin.toFixed(2)}m`);
  });

  it('computes Qibla bearing within ±0.5° of adhan for all test cities', () => {
    for (const city of TEST_CITIES) {
      const ours = calculateQiblaBearing({
        latitude: city.latitude,
        longitude: city.longitude
      });
      const ref = AdhanQibla(new AdhanCoordinates(city.latitude, city.longitude));
      let diff = Math.abs(ours - ref);
      if (diff > 180) diff = 360 - diff;

      assert.ok(
        diff <= 0.5,
        `${city.name} Qibla diff=${diff.toFixed(3)}° (ours=${ours.toFixed(2)}°, ref=${ref.toFixed(2)}°)`
      );
    }
  });

  it('computes shortest relative Qibla angle and alignment across North wrap-around', () => {
    assert.equal(getRelativeQiblaAngle(105, 90), 15);
    assert.equal(getRelativeQiblaAngle(358, 2), -4);
    assert.equal(getRelativeQiblaAngle(2, 358), 4);
    assert.equal(isQiblaAligned(358, 2, 5), true);
    assert.equal(isQiblaAligned(105, 90, 5), false);
  });

  it('handles getNextPrayer before Fajr, mid-day, and after Isha rollover', () => {
    const algiers = { latitude: 36.7538, longitude: 3.0588 };
    const baseDate = new Date(2026, 2, 20);
    const times = calculatePrayerTimes(algiers, baseDate, 'MuslimWorldLeague');

    const beforeFajr = new Date(times.fajr.getTime() - 10 * 60000);
    const next1 = getNextPrayer(algiers, beforeFajr, 'MuslimWorldLeague');
    assert.equal(next1.name, 'fajr');
    assert.equal(next1.isTomorrow, false);

    const midDay = new Date(times.dhuhr.getTime() + 10 * 60000);
    const next2 = getNextPrayer(algiers, midDay, 'MuslimWorldLeague');
    assert.equal(next2.name, 'asr');
    assert.equal(next2.isTomorrow, false);

    const afterIsha = new Date(times.isha.getTime() + 10 * 60000);
    const next3 = getNextPrayer(algiers, afterIsha, 'MuslimWorldLeague');
    assert.equal(next3.name, 'fajr');
    assert.equal(next3.isTomorrow, true);
    assert.ok(next3.time.getTime() > afterIsha.getTime());
  });

  it('skips disabled prayers in getNextPrayer and falls back when all disabled', () => {
    const algiers = { latitude: 36.7538, longitude: 3.0588 };
    const baseDate = new Date(2026, 2, 20);
    const times = calculatePrayerTimes(algiers, baseDate, 'MuslimWorldLeague');

    const configs = {
      ...DEFAULT_PRAYER_CONFIGS,
      asr: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 15 },
      fajr: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 15 }
    };

    const afterDhuhr = new Date(times.dhuhr.getTime() + 5 * 60000);
    const nextEnabled = getNextPrayer(algiers, afterDhuhr, 'MuslimWorldLeague', 'shafi', configs);
    assert.equal(nextEnabled.name, 'maghrib');
    assert.equal(nextEnabled.isTomorrow, false);

    const afterIsha = new Date(times.isha.getTime() + 5 * 60000);
    const nextTomorrow = getNextPrayer(algiers, afterIsha, 'MuslimWorldLeague', 'shafi', configs);
    assert.equal(nextTomorrow.name, 'dhuhr');
    assert.equal(nextTomorrow.isTomorrow, true);

    const allDisabled = {
      fajr: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 15 },
      dhuhr: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 15 },
      asr: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 15 },
      maghrib: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 10 },
      isha: { enabled: false, afterTimerEnabled: false, afterTimerMinutes: 15 }
    };
    const fallback = getNextPrayer(algiers, afterDhuhr, 'MuslimWorldLeague', 'shafi', allDisabled);
    assert.equal(fallback.name, 'asr');
  });

  it('detects active post-Salat custom timer only when prayer and timer are enabled', () => {
    const algiers = { latitude: 36.7538, longitude: 3.0588 };
    const baseDate = new Date(2026, 2, 20);
    const times = calculatePrayerTimes(algiers, baseDate, 'MuslimWorldLeague');
    const insideDhuhr = new Date(times.dhuhr.getTime() + 6 * 60000);
    const afterDhuhrTimer = new Date(times.dhuhr.getTime() + 20 * 60000);

    const enabledTimer = {
      ...DEFAULT_PRAYER_CONFIGS,
      dhuhr: { enabled: true, afterTimerEnabled: true, afterTimerMinutes: 15 }
    };
    const active = getActiveAfterSalatTimer(algiers, insideDhuhr, enabledTimer, 'MuslimWorldLeague');
    assert.ok(active !== null);
    assert.equal(active.prayer, 'dhuhr');
    assert.equal(active.totalMinutes, 15);
    assert.equal(Math.round(active.remainingMs / 60000), 9);

    assert.equal(
      getActiveAfterSalatTimer(algiers, afterDhuhrTimer, enabledTimer, 'MuslimWorldLeague'),
      null
    );

    const disabledTimer = {
      ...DEFAULT_PRAYER_CONFIGS,
      dhuhr: { enabled: true, afterTimerEnabled: false, afterTimerMinutes: 15 }
    };
    assert.equal(
      getActiveAfterSalatTimer(algiers, insideDhuhr, disabledTimer, 'MuslimWorldLeague'),
      null
    );

    const disabledPrayer = {
      ...DEFAULT_PRAYER_CONFIGS,
      dhuhr: { enabled: false, afterTimerEnabled: true, afterTimerMinutes: 15 }
    };
    assert.equal(
      getActiveAfterSalatTimer(algiers, insideDhuhr, disabledPrayer, 'MuslimWorldLeague'),
      null
    );
  });
});

describe('formatter, cities, and i18n', () => {
  it('formats 24h and 12h times including midnight and noon', () => {
    const midnight = new Date(2026, 0, 1, 0, 5, 0);
    const noon = new Date(2026, 0, 1, 12, 30, 0);
    const evening = new Date(2026, 0, 1, 19, 4, 0);

    assert.equal(formatTime(midnight, true), '00:05');
    assert.equal(formatTime(midnight, false), '12:05 AM');
    assert.equal(formatTime(noon, true), '12:30');
    assert.equal(formatTime(noon, false), '12:30 PM');
    assert.equal(formatTime(evening, true), '19:04');
    assert.equal(formatTime(evening, false), '7:04 PM');
  });

  it('formats countdown before and after target time matching open-muezzin', () => {
    const target = new Date(2026, 0, 1, 12, 0, 0);
    const before = new Date(target.getTime() - (1 * 3600 + 5 * 60 + 9) * 1000);
    const after = new Date(target.getTime() + (4 * 60 + 3) * 1000);

    assert.equal(formatCountdown(before, target), '−1h 5m 09s');
    assert.equal(formatCountdown(after, target), '+4m 03s');
  });

  it('computes active prayer window statuses', () => {
    const algiers = { latitude: 36.7538, longitude: 3.0588 };
    const date = new Date(2026, 2, 20);
    const times = calculatePrayerTimes(algiers, date, 'MuslimWorldLeague');
    const nearAsr = new Date(times.asr.getTime() - 15 * 60000);

    const statuses = getPrayerWindowStatuses(times, nearAsr, 30);
    assert.equal(statuses.length, 6);
    const asrStatus = statuses.find((s) => s.prayer === 'asr');
    const fajrStatus = statuses.find((s) => s.prayer === 'fajr');

    assert.equal(asrStatus?.isActiveWindow, true);
    assert.equal(asrStatus?.countdown, '−15m 00s');
    assert.equal(fajrStatus?.isActiveWindow, false);
    assert.equal(fajrStatus?.countdown, null);
  });

  it('provides curated offline cities with Algiers default', () => {
    assert.ok(CITY_PRESETS.length >= 30);
    const def = getCityById(DEFAULT_CITY_ID);
    assert.equal(def.id, 'algiers');
    assert.equal(def.nameEn, 'Algiers');
    assert.equal(getCityById('nonexistent').id, 'algiers');
  });

  it('recommends calculation method from GPS coordinates by region', () => {
    assert.equal(recommendCalculationMethod({ latitude: 36.7538, longitude: 3.0588 }), 'MuslimWorldLeague');
    assert.equal(recommendCalculationMethod({ latitude: 21.4225, longitude: 39.8262 }), 'UmmAlQura');
    assert.equal(recommendCalculationMethod({ latitude: 30.0444, longitude: 31.2357 }), 'Egyptian');
    assert.equal(recommendCalculationMethod({ latitude: 25.2048, longitude: 55.2708 }), 'Dubai');
    assert.equal(recommendCalculationMethod({ latitude: 41.0082, longitude: 28.9784 }), 'Turkey');
    assert.equal(recommendCalculationMethod({ latitude: -6.2088, longitude: 106.8456 }), 'Singapore');
    assert.equal(recommendCalculationMethod({ latitude: 24.8607, longitude: 67.0011 }), 'Karachi');
    assert.equal(recommendCalculationMethod({ latitude: 40.7128, longitude: -74.006 }), 'NorthAmerica');
  });

  it('provides bilingual EN/AR labels and notifications', () => {
    assert.equal(t('en', 'appName'), 'Salaty Muezzin');
    assert.equal(t('ar', 'appName'), 'صلاتي المؤذن');
    assert.equal(getPrayerLabel('ar', 'fajr'), 'الفجر');
    assert.equal(formatPrayerNotification('en', 'dhuhr'), 'Time for Dhuhr');
    assert.equal(formatPrayerNotification('ar', 'dhuhr'), 'حان وقت صلاة الظهر');

    // Friday Jumu'ah auto-labeling
    const friday = new Date(2026, 11, 4); // Dec 4, 2026 is a Friday
    assert.equal(getPrayerLabel('en', 'dhuhr', friday), "Jumu'ah");
    assert.equal(getPrayerLabel('ar', 'dhuhr', friday), 'الجمعة');
    assert.equal(getPrayerLabel('ar', 'asr', friday), 'العصر');

    // Compact tabular countdown
    const target = new Date(2026, 0, 1, 12, 0, 0);
    assert.equal(
      formatCompactCountdown(new Date(target.getTime() - (2 * 3600 + 5 * 60 + 9) * 1000), target),
      '−02:05:09'
    );
    assert.equal(
      formatCompactCountdown(new Date(target.getTime() - (8 * 60 + 4) * 1000), target),
      '−08:04'
    );
    assert.equal(
      formatCompactCountdown(new Date(target.getTime() + (3 * 60 + 5) * 1000), target),
      '+03:05'
    );

    // Localized method, madhab, and dhikr phase labels
    assert.equal(getMethodLabel('ar', 'MuslimWorldLeague'), 'رابطة العالم الإسلامي');
    assert.equal(getMadhabLabel('en', 'hanafi'), 'Hanafi');
    assert.equal(getMadhabLabel('ar', 'hanafi'), 'حنفي');
    assert.equal(getDhikrLabel('ar', 0), 'سبحان الله');
    assert.equal(getDhikrLabel('ar', 33), 'الحمد لله');
    assert.equal(getDhikrLabel('ar', 66), 'الله أكبر');
    assert.equal(t('en', 'tawaf'), 'Tawaf');
    assert.equal(t('ar', 'tawaf'), 'طواف');
  });

  it('converts Hijri dates with offset and prompts on days 1-3 until confirmed', () => {
    const base = new Date(2026, 11, 4);
    const h0 = getHijriDate(base, 0);
    const hPlus1 = getHijriDate(base, 1);
    assert.ok(h0.year >= 1447 && h0.month >= 1 && h0.month <= 12 && h0.day >= 1 && h0.day <= 30);
    assert.notEqual(`${h0.day}-${h0.month}`, `${hPlus1.day}-${hPlus1.month}`);
    assert.ok(formatHijriDate(base, 'ar', 0, true).includes(`${h0.year}`));

    // Find a date that lands on Hijri day 2 and day 10
    let day2Date = null;
    let day10Date = null;
    for (let i = 0; i < 35; i++) {
      const candidate = new Date(2026, 11, 4 + i);
      const h = getHijriDate(candidate, 0);
      if (h.day === 2 && !day2Date) day2Date = { date: candidate, key: h.monthKey };
      if (h.day === 10 && !day10Date) day10Date = { date: candidate, key: h.monthKey };
    }
    assert.ok(day2Date && day10Date);
    assert.equal(shouldPromptHijriAdjust(day2Date.date, 0, ''), true);
    assert.equal(shouldPromptHijriAdjust(day2Date.date, 0, day2Date.key), false);
    assert.equal(shouldPromptHijriAdjust(day10Date.date, 0, ''), false);
  });
});
