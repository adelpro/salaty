import storage from '@system.storage';
import { DEFAULT_PRAYER_CONFIGS } from './core/index.js';

const STORAGE_KEY = 'salaty_settings_v1';
const FARD_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
let memoryCache = null;

function readMemoryCache() {
  if (memoryCache) return memoryCache;
  if (typeof globalThis !== 'undefined' && globalThis.__salatySettings) {
    memoryCache = globalThis.__salatySettings;
    return memoryCache;
  }
  return null;
}

function writeMemoryCache(normalized) {
  memoryCache = normalized;
  if (typeof globalThis !== 'undefined') {
    globalThis.__salatySettings = normalized;
  }
}

function cloneDefaultPrayers() {
  const copy = {};
  for (let i = 0; i < FARD_KEYS.length; i++) {
    const key = FARD_KEYS[i];
    const base = DEFAULT_PRAYER_CONFIGS[key];
    copy[key] = {
      enabled: base.enabled,
      afterTimerEnabled: base.afterTimerEnabled,
      afterTimerMinutes: base.afterTimerMinutes
    };
  }
  return copy;
}

function mergePrayers(rawPrayers) {
  const merged = cloneDefaultPrayers();
  if (!rawPrayers || typeof rawPrayers !== 'object') {
    return merged;
  }
  for (let i = 0; i < FARD_KEYS.length; i++) {
    const key = FARD_KEYS[i];
    const item = rawPrayers[key];
    if (!item || typeof item !== 'object') continue;
    const mins =
      typeof item.afterTimerMinutes === 'number' && !Number.isNaN(item.afterTimerMinutes)
        ? Math.max(1, Math.min(90, Math.round(item.afterTimerMinutes)))
        : merged[key].afterTimerMinutes;
    merged[key] = {
      enabled: typeof item.enabled === 'boolean' ? item.enabled : merged[key].enabled,
      afterTimerEnabled:
        typeof item.afterTimerEnabled === 'boolean'
          ? item.afterTimerEnabled
          : merged[key].afterTimerEnabled,
      afterTimerMinutes: mins
    };
  }
  return merged;
}

export const DEFAULT_SETTINGS = {
  cityId: 'algiers',
  methodId: 'MuslimWorldLeague',
  methodAuto: true,
  madhab: 'shafi',
  twentyFourHour: true,
  locale: 'en',
  vibrationEnabled: true,
  customCoords: null,
  customLabel: '',
  tasbihCount: 0,
  tasbihTarget: 33,
  hijriOffset: 0,
  hijriConfirmedMonth: '',
  prayers: cloneDefaultPrayers()
};

function mergeSettings(raw) {
  const validTargets = [7, 33, 99];
  const rawOffset =
    typeof raw.hijriOffset === 'number' && !Number.isNaN(raw.hijriOffset)
      ? Math.max(-2, Math.min(2, Math.round(raw.hijriOffset)))
      : 0;

  return {
    cityId: typeof raw.cityId === 'string' ? raw.cityId : DEFAULT_SETTINGS.cityId,
    methodId: typeof raw.methodId === 'string' ? raw.methodId : DEFAULT_SETTINGS.methodId,
    methodAuto:
      typeof raw.methodAuto === 'boolean'
        ? raw.methodAuto
        : DEFAULT_SETTINGS.methodAuto,
    madhab: raw.madhab === 'hanafi' ? 'hanafi' : 'shafi',
    twentyFourHour:
      typeof raw.twentyFourHour === 'boolean'
        ? raw.twentyFourHour
        : DEFAULT_SETTINGS.twentyFourHour,
    locale: raw.locale === 'ar' ? 'ar' : 'en',
    vibrationEnabled:
      typeof raw.vibrationEnabled === 'boolean'
        ? raw.vibrationEnabled
        : DEFAULT_SETTINGS.vibrationEnabled,
    customCoords:
      raw.customCoords &&
      typeof raw.customCoords.latitude === 'number' &&
      typeof raw.customCoords.longitude === 'number'
        ? {
            latitude: raw.customCoords.latitude,
            longitude: raw.customCoords.longitude
          }
        : null,
    customLabel: typeof raw.customLabel === 'string' ? raw.customLabel : '',
    tasbihCount:
      typeof raw.tasbihCount === 'number' && raw.tasbihCount >= 0
        ? Math.floor(raw.tasbihCount)
        : 0,
    tasbihTarget:
      validTargets.indexOf(raw.tasbihTarget) !== -1
        ? raw.tasbihTarget
        : DEFAULT_SETTINGS.tasbihTarget,
    hijriOffset: rawOffset,
    hijriConfirmedMonth:
      typeof raw.hijriConfirmedMonth === 'string' ? raw.hijriConfirmedMonth : '',
    prayers: mergePrayers(raw.prayers)
  };
}

export function loadSettings(callback) {
  const cached = readMemoryCache();
  if (cached) {
    callback(mergeSettings(cached));
    return;
  }

  try {
    storage.get({
      key: STORAGE_KEY,
      default: '{}',
      success(value) {
        if (!value) {
          const fallback = mergeSettings({});
          writeMemoryCache(fallback);
          callback(fallback);
          return;
        }
        try {
          const parsed = JSON.parse(value);
          const merged = mergeSettings(parsed);
          writeMemoryCache(merged);
          callback(merged);
        } catch (err) {
          const fallback = mergeSettings({});
          writeMemoryCache(fallback);
          callback(fallback);
        }
      },
      fail() {
        const fallback = mergeSettings({});
        writeMemoryCache(fallback);
        callback(fallback);
      }
    });
  } catch (err) {
    const fallback = mergeSettings({});
    writeMemoryCache(fallback);
    callback(fallback);
  }
}

export function saveSettings(settings, callback) {
  const normalized = mergeSettings(settings || {});
  writeMemoryCache(normalized);
  try {
    storage.set({
      key: STORAGE_KEY,
      value: JSON.stringify(normalized),
      success() {
        if (callback) callback(true);
      },
      fail() {
        if (callback) callback(false);
      }
    });
  } catch (err) {
    if (callback) callback(false);
  }
}
