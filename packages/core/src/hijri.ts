import type { Locale } from './types.js';

export interface HijriDateInfo {
  day: number;
  month: number;
  year: number;
  monthKey: string;
  monthNameEn: string;
  monthNameAr: string;
}

const HIJRI_MONTHS_EN: readonly string[] = [
  'Muharram',
  'Safar',
  'Rabi I',
  'Rabi II',
  'Jumada I',
  'Jumada II',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah'
];

const HIJRI_MONTHS_AR: readonly string[] = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة'
];

const MS_PER_DAY = 86400000;

/**
 * Converts a civil Date (shifted by `offsetDays` in [-2..2]) to a tabular/Kuwaiti
 * Hijri calendar date without relying on Intl.
 */
export function getHijriDate(date: Date, offsetDays = 0): HijriDateInfo {
  const shifted = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    12,
    0,
    0
  );
  if (offsetDays !== 0) {
    shifted.setTime(shifted.getTime() + offsetDays * MS_PER_DAY);
  }

  let day = shifted.getDate();
  let month = shifted.getMonth() + 1;
  let year = shifted.getFullYear();

  if (month < 3) {
    year -= 1;
    month += 12;
  }

  const a = Math.floor(year / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (year < 1583) b = 0;
  if (year === 1582) {
    if (month > 10) b = -10;
    if (month === 10) {
      b = 0;
      if (day > 4) b = -10;
    }
  }

  const jd =
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    b -
    1524;

  const iyear = 10631.0 / 30.0;
  const epochAstro = 1948084;
  const shift1 = 8.01 / 60.0;

  let z = jd - epochAstro;
  const cyc = Math.floor(z / 10631.0);
  z = z - 10631.0 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const hijriYear = 30 * cyc + j;
  z = z - Math.floor(j * iyear + shift1);
  let hijriMonth = Math.floor((z + 28.5001) / 29.5);
  if (hijriMonth === 13) hijriMonth = 12;
  const hijriDay = Math.floor(z - Math.floor(29.5001 * hijriMonth - 29));

  const monthIdx = Math.max(0, Math.min(11, hijriMonth - 1));
  const paddedMonth = hijriMonth < 10 ? `0${hijriMonth}` : `${hijriMonth}`;

  return {
    day: hijriDay,
    month: hijriMonth,
    year: hijriYear,
    monthKey: `${hijriYear}-${paddedMonth}`,
    monthNameEn: HIJRI_MONTHS_EN[monthIdx],
    monthNameAr: HIJRI_MONTHS_AR[monthIdx]
  };
}

export function formatHijriDate(
  date: Date,
  locale: Locale,
  offsetDays = 0,
  includeYear = false
): string {
  const h = getHijriDate(date, offsetDays);
  const monthName = locale === 'ar' ? h.monthNameAr : h.monthNameEn;
  return includeYear
    ? `${h.day} ${monthName} ${h.year}`
    : `${h.day} ${monthName}`;
}

/**
 * Prompts the user to verify/adjust ±days at the beginning of a Hijri month (days 1–3)
 * once per Hijri month.
 */
export function shouldPromptHijriAdjust(
  date: Date,
  offsetDays: number,
  lastConfirmedMonthKey: string
): boolean {
  const h = getHijriDate(date, offsetDays);
  return h.day <= 3 && lastConfirmedMonthKey !== h.monthKey;
}
