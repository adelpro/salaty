import type {
  ActiveAfterTimerInfo,
  CalculationMethodId,
  Coordinates,
  FardPrayerName,
  Madhab,
  MethodParams,
  NextPrayerInfo,
  PrayerConfigMap,
  PrayerTimesResult
} from './types.js';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const KAABA_LAT = 21.4225241;
const KAABA_LON = 39.8261818;
const SUNRISE_SUNSET_ALTITUDE = -0.8333;
const MS_PER_MINUTE = 60000;
const MS_PER_HOUR = 3600000;
const MS_PER_DAY = 86400000;

export const METHOD_PARAMS: Record<CalculationMethodId, MethodParams> = {
  MuslimWorldLeague: {
    id: 'MuslimWorldLeague',
    fajrAngle: 18,
    ishaAngle: 17,
    adjustments: { dhuhr: 1 }
  },
  UmmAlQura: {
    id: 'UmmAlQura',
    fajrAngle: 18.5,
    ishaInterval: 90
  },
  Egyptian: {
    id: 'Egyptian',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
    adjustments: { dhuhr: 1 }
  },
  NorthAmerica: {
    id: 'NorthAmerica',
    fajrAngle: 15,
    ishaAngle: 15,
    adjustments: { dhuhr: 1 }
  },
  Karachi: {
    id: 'Karachi',
    fajrAngle: 18,
    ishaAngle: 18,
    adjustments: { dhuhr: 1 }
  },
  Dubai: {
    id: 'Dubai',
    fajrAngle: 18.2,
    ishaAngle: 18.2,
    adjustments: { sunrise: -3, dhuhr: 3, asr: 3, maghrib: 3 }
  },
  Qatar: {
    id: 'Qatar',
    fajrAngle: 18,
    ishaInterval: 90
  },
  Kuwait: {
    id: 'Kuwait',
    fajrAngle: 18,
    ishaAngle: 17.5
  },
  MoonsightingCommittee: {
    id: 'MoonsightingCommittee',
    fajrAngle: 18,
    ishaAngle: 18,
    adjustments: { dhuhr: 5, maghrib: 3 }
  },
  Singapore: {
    id: 'Singapore',
    fajrAngle: 20,
    ishaAngle: 18,
    adjustments: { dhuhr: 1 }
  },
  Turkey: {
    id: 'Turkey',
    fajrAngle: 18,
    ishaAngle: 17,
    adjustments: { sunrise: -7, dhuhr: 5, asr: 4, maghrib: 7 }
  },
  Tehran: {
    id: 'Tehran',
    fajrAngle: 17.7,
    ishaAngle: 14,
    maghribAngle: 4.5
  }
};

function toRadians(deg: number): number {
  return deg * DEG_TO_RAD;
}

function toDegrees(rad: number): number {
  return rad * RAD_TO_DEG;
}

function unwindAngle(angle: number): number {
  const mod = angle % 360;
  return mod < 0 ? mod + 360 : mod;
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

interface SolarCoordinates {
  declinationDeg: number;
  equationOfTimeMinutes: number;
}

/**
 * Computes solar declination and equation of time using Jean Meeus / USNO
 * low-precision solar ephemeris formulas at Julian Day `jd`.
 */
function computeSolarCoordinates(jd: number): SolarCoordinates {
  const t = (jd - 2451545.0) / 36525.0;

  // Mean geometric longitude of the sun (degrees)
  const l0 = unwindAngle(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  // Mean anomaly of the sun (degrees)
  const m = unwindAngle(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const mRad = toRadians(m);

  // Eccentricity of Earth's orbit
  const e = 0.016708634 - 0.000042037 * t - 0.0000001267 * t * t;

  // Equation of center
  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mRad) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * mRad) +
    0.000289 * Math.sin(3 * mRad);

  const trueLon = l0 + c;
  // Apparent longitude corrected for nutation & aberration
  const omega = toRadians(125.04 - 1934.136 * t);
  const apparentLon = toRadians(trueLon - 0.00569 - 0.00478 * Math.sin(omega));

  // Mean obliquity of the ecliptic
  const eps0 =
    23 +
    (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60;
  const eps = toRadians(eps0 + 0.00256 * Math.cos(omega));

  const sinDec = Math.sin(eps) * Math.sin(apparentLon);
  const declinationDeg = toDegrees(Math.asin(sinDec));

  const y = Math.tan(eps / 2) * Math.tan(eps / 2);
  const l0Rad = toRadians(l0);
  const eotRad =
    y * Math.sin(2 * l0Rad) -
    2 * e * Math.sin(mRad) +
    4 * e * y * Math.sin(mRad) * Math.cos(2 * l0Rad) -
    0.5 * y * y * Math.sin(4 * l0Rad) -
    1.25 * e * e * Math.sin(2 * mRad);

  const equationOfTimeMinutes = toDegrees(eotRad) * 4;
  return { declinationDeg, equationOfTimeMinutes };
}

/**
 * Returns the hour angle in hours for a given solar altitude (degrees),
 * or `null` if the sun never reaches that altitude on this day/latitude.
 */
function hourAngleHours(
  latitudeDeg: number,
  declinationDeg: number,
  altitudeDeg: number
): number | null {
  const latRad = toRadians(latitudeDeg);
  const decRad = toRadians(declinationDeg);
  const altRad = toRadians(altitudeDeg);

  const cosH =
    (Math.sin(altRad) - Math.sin(latRad) * Math.sin(decRad)) /
    (Math.cos(latRad) * Math.cos(decRad));

  if (cosH < -1 || cosH > 1) {
    return null;
  }
  return toDegrees(Math.acos(cosH)) / 15.0;
}

function asrAltitudeDeg(
  latitudeDeg: number,
  declinationDeg: number,
  shadowFactor: number
): number {
  const diffRad = Math.abs(toRadians(latitudeDeg - declinationDeg));
  const cotAlt = shadowFactor + Math.tan(diffRad);
  return toDegrees(Math.atan(1.0 / cotAlt));
}

function roundToNearestMinute(ms: number): Date {
  return new Date(Math.round(ms / MS_PER_MINUTE) * MS_PER_MINUTE);
}

/**
 * Computes the 6 daily Islamic prayer/sun times for a given coordinate and civil date.
 */
export function calculatePrayerTimes(
  coords: Coordinates,
  date: Date,
  methodId: CalculationMethodId = 'MuslimWorldLeague',
  madhab: Madhab = 'shafi'
): PrayerTimesResult {
  const params = METHOD_PARAMS[methodId];
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const midnightUtcMs = Date.UTC(year, month - 1, day);
  // Evaluate solar coordinates near local solar noon (UTC 12h - lon/15)
  const jdNoon = julianDay(year, month, day) + (12 - coords.longitude / 15) / 24;
  const solar = computeSolarCoordinates(jdNoon);

  const transitUtcHours =
    12.0 - solar.equationOfTimeMinutes / 60.0 - coords.longitude / 15.0;

  const sunriseOffset = hourAngleHours(
    coords.latitude,
    solar.declinationDeg,
    SUNRISE_SUNSET_ALTITUDE
  );
  const safeSunriseOffset = sunriseOffset !== null ? sunriseOffset : 6.0;

  const sunsetAngle =
    params.maghribAngle !== undefined
      ? -params.maghribAngle
      : SUNRISE_SUNSET_ALTITUDE;
  const maghribOffset = hourAngleHours(
    coords.latitude,
    solar.declinationDeg,
    sunsetAngle
  );
  const safeMaghribOffset =
    maghribOffset !== null ? maghribOffset : safeSunriseOffset;

  const sunriseHours = transitUtcHours - safeSunriseOffset;
  const dhuhrHours = transitUtcHours;
  const sunsetHours = transitUtcHours + safeSunriseOffset;
  const maghribHours = transitUtcHours + safeMaghribOffset;

  const nightDurationHours = 24.0 - (sunsetHours - sunriseHours);

  const asrAlt = asrAltitudeDeg(
    coords.latitude,
    solar.declinationDeg,
    madhab === 'hanafi' ? 2 : 1
  );
  const asrOffset = hourAngleHours(coords.latitude, solar.declinationDeg, asrAlt);
  const asrHours = transitUtcHours + (asrOffset !== null ? asrOffset : safeSunriseOffset / 2);

  // Fajr with Middle-of-the-Night high-latitude fallback
  const fajrOffset = hourAngleHours(
    coords.latitude,
    solar.declinationDeg,
    -params.fajrAngle
  );
  let fajrHours =
    fajrOffset !== null
      ? transitUtcHours - fajrOffset
      : sunriseHours - nightDurationHours * 0.5;
  if (fajrHours < sunriseHours - nightDurationHours * 0.5) {
    // Clamp abnormally early high-latitude Fajr to middle of night
    if (Math.abs(coords.latitude) > 48) {
      fajrHours = sunriseHours - nightDurationHours * 0.5;
    }
  }

  // Isha with interval or angle + Middle-of-the-Night high-latitude fallback
  let ishaHours: number;
  if (params.ishaInterval !== undefined) {
    ishaHours = maghribHours + params.ishaInterval / 60.0;
  } else {
    const ishaAngle = params.ishaAngle ?? 17;
    const ishaOffset = hourAngleHours(
      coords.latitude,
      solar.declinationDeg,
      -ishaAngle
    );
    ishaHours =
      ishaOffset !== null
        ? transitUtcHours + ishaOffset
        : sunsetHours + nightDurationHours * 0.5;
    if (
      Math.abs(coords.latitude) > 48 &&
      ishaHours > sunsetHours + nightDurationHours * 0.5
    ) {
      ishaHours = sunsetHours + nightDurationHours * 0.5;
    }
  }

  const adj = params.adjustments ?? {};
  const toAdjustedDate = (utcHours: number, minAdj?: number): Date =>
    roundToNearestMinute(
      midnightUtcMs + utcHours * MS_PER_HOUR + (minAdj ?? 0) * MS_PER_MINUTE
    );

  return {
    fajr: toAdjustedDate(fajrHours, adj.fajr),
    sunrise: toAdjustedDate(sunriseHours, adj.sunrise),
    dhuhr: toAdjustedDate(dhuhrHours, adj.dhuhr),
    asr: toAdjustedDate(asrHours, adj.asr),
    maghrib: toAdjustedDate(maghribHours, adj.maghrib),
    isha: toAdjustedDate(ishaHours, adj.isha)
  };
}

const FARD_ORDER: readonly FardPrayerName[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha'
];

export const DEFAULT_PRAYER_CONFIGS: PrayerConfigMap = {
  fajr: { enabled: true, afterTimerEnabled: false, afterTimerMinutes: 15 },
  dhuhr: { enabled: true, afterTimerEnabled: false, afterTimerMinutes: 15 },
  asr: { enabled: true, afterTimerEnabled: false, afterTimerMinutes: 15 },
  maghrib: { enabled: true, afterTimerEnabled: false, afterTimerMinutes: 10 },
  isha: { enabled: true, afterTimerEnabled: false, afterTimerMinutes: 15 }
};

function getEnabledFardList(prayerConfigs?: Partial<PrayerConfigMap>): FardPrayerName[] {
  if (!prayerConfigs) {
    return [...FARD_ORDER];
  }
  const enabled: FardPrayerName[] = [];
  for (let i = 0; i < FARD_ORDER.length; i++) {
    const name = FARD_ORDER[i];
    const cfg = prayerConfigs[name];
    if (!cfg || cfg.enabled) {
      enabled.push(name);
    }
  }
  return enabled.length > 0 ? enabled : [...FARD_ORDER];
}

/**
 * Returns the next upcoming enabled fard prayer relative to `now`, rolling over to
 * tomorrow's first enabled prayer after today's prayers have passed.
 */
export function getNextPrayer(
  coords: Coordinates,
  now: Date,
  methodId: CalculationMethodId = 'MuslimWorldLeague',
  madhab: Madhab = 'shafi',
  prayerConfigs?: Partial<PrayerConfigMap>
): NextPrayerInfo {
  const todayTimes = calculatePrayerTimes(coords, now, methodId, madhab);
  const nowMs = now.getTime();
  const activeOrder = getEnabledFardList(prayerConfigs);

  for (let i = 0; i < activeOrder.length; i++) {
    const name = activeOrder[i];
    const prayerDate = todayTimes[name];
    if (prayerDate.getTime() > nowMs) {
      return { name, time: prayerDate, isTomorrow: false };
    }
  }

  const tomorrow = new Date(nowMs + MS_PER_DAY);
  const tomorrowTimes = calculatePrayerTimes(coords, tomorrow, methodId, madhab);
  const firstEnabled = activeOrder[0];
  return {
    name: firstEnabled,
    time: tomorrowTimes[firstEnabled],
    isTomorrow: true
  };
}

/**
 * Returns an active post-Salat custom timer if `now` falls inside
 * `[prayerTime, prayerTime + afterTimerMinutes)` for an enabled prayer.
 */
export function getActiveAfterSalatTimer(
  coords: Coordinates,
  now: Date,
  prayerConfigs: Partial<PrayerConfigMap>,
  methodId: CalculationMethodId = 'MuslimWorldLeague',
  madhab: Madhab = 'shafi'
): ActiveAfterTimerInfo | null {
  const nowMs = now.getTime();
  const yesterday = new Date(nowMs - MS_PER_DAY);
  const candidateDays = [
    { times: calculatePrayerTimes(coords, yesterday, methodId, madhab), order: ['isha'] as FardPrayerName[] },
    { times: calculatePrayerTimes(coords, now, methodId, madhab), order: FARD_ORDER }
  ];

  for (let d = 0; d < candidateDays.length; d++) {
    const { times, order } = candidateDays[d];
    for (let i = 0; i < order.length; i++) {
      const prayer = order[i];
      const cfg = prayerConfigs[prayer];
      if (!cfg || !cfg.enabled || !cfg.afterTimerEnabled || cfg.afterTimerMinutes <= 0) {
        continue;
      }
      const startedAt = times[prayer];
      const startedMs = startedAt.getTime();
      const endsMs = startedMs + cfg.afterTimerMinutes * MS_PER_MINUTE;
      if (nowMs >= startedMs && nowMs < endsMs) {
        return {
          prayer,
          startedAt,
          endsAt: new Date(endsMs),
          remainingMs: endsMs - nowMs,
          totalMinutes: cfg.afterTimerMinutes
        };
      }
    }
  }

  return null;
}

/**
 * Calculates the Qibla direction in degrees clockwise from True North [0, 360).
 */
export function calculateQiblaBearing(coords: Coordinates): number {
  const lat1 = toRadians(coords.latitude);
  const lon1 = toRadians(coords.longitude);
  const lat2 = toRadians(KAABA_LAT);
  const lon2 = toRadians(KAABA_LON);

  const dLon = lon2 - lon1;
  const y = Math.sin(dLon);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLon);

  return unwindAngle(toDegrees(Math.atan2(y, x)));
}

/**
 * Computes the shortest signed angle in (-180, 180] from `deviceHeading`
 * to `qiblaBearing` (positive = rotate clockwise, negative = counter-clockwise).
 */
export function getRelativeQiblaAngle(
  qiblaBearing: number,
  deviceHeading: number
): number {
  const diff = ((qiblaBearing - deviceHeading + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

/**
 * Returns true when `deviceHeading` is within `toleranceDeg` of `qiblaBearing`.
 */
export function isQiblaAligned(
  qiblaBearing: number,
  deviceHeading: number,
  toleranceDeg = 5
): boolean {
  return Math.abs(getRelativeQiblaAngle(qiblaBearing, deviceHeading)) <= toleranceDeg;
}
