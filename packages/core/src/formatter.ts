import type { PrayerName, PrayerTimesResult, PrayerWindowStatus } from './types.js';

const PRAYER_ORDER: readonly PrayerName[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'asr',
  'maghrib',
  'isha'
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Formats a Date into local 24h ("05:14") or 12h ("5:14 AM") without Intl.
 */
export function formatTime(date: Date, twentyFourHour: boolean): string {
  const hours = date.getHours();
  const minutes = pad2(date.getMinutes());

  if (twentyFourHour) {
    return `${pad2(hours)}:${minutes}`;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${period}`;
}

/**
 * Formats countdown string matching adelpro/open-muezzin:
 * "−" before target time, "+" at/after target time.
 */
export function formatCountdown(now: Date, target: Date): string {
  const nowMs = now.getTime();
  const targetMs = target.getTime();
  let diffMs: number;
  let prefix: string;

  if (nowMs < targetMs) {
    diffMs = targetMs - nowMs;
    prefix = '−';
  } else {
    diffMs = nowMs - targetMs;
    prefix = '+';
  }

  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);

  return `${prefix}${hours ? `${hours}h ` : ''}${minutes}m ${pad2(seconds)}s`;
}

/**
 * Compact language-neutral tabular countdown ("−11:19:51", "−08:42", "+02:10").
 */
export function formatCompactCountdown(now: Date, target: Date): string {
  const nowMs = now.getTime();
  const targetMs = target.getTime();
  let diffMs: number;
  let prefix: string;

  if (nowMs < targetMs) {
    diffMs = targetMs - nowMs;
    prefix = '−';
  } else {
    diffMs = nowMs - targetMs;
    prefix = '+';
  }

  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);

  return hours > 0
    ? `${prefix}${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
    : `${prefix}${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Returns each prayer's window status relative to `now` (default ±30 minutes).
 */
export function getPrayerWindowStatuses(
  times: PrayerTimesResult,
  now: Date,
  windowMinutes = 30
): PrayerWindowStatus[] {
  const windowMs = windowMinutes * 60000;
  const nowMs = now.getTime();

  return PRAYER_ORDER.map((prayer) => {
    const time = times[prayer];
    const timeMs = time.getTime();
    const isActiveWindow =
      nowMs >= timeMs - windowMs && nowMs <= timeMs + windowMs;

    return {
      prayer,
      time,
      isActiveWindow,
      countdown: isActiveWindow ? formatCountdown(now, time) : null
    };
  });
}
