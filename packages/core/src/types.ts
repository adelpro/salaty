export type PrayerName =
  | 'fajr'
  | 'sunrise'
  | 'dhuhr'
  | 'asr'
  | 'maghrib'
  | 'isha';

export type FardPrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationMethodId =
  | 'MuslimWorldLeague'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'NorthAmerica'
  | 'Karachi'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'MoonsightingCommittee'
  | 'Singapore'
  | 'Turkey'
  | 'Tehran';

export type Madhab = 'shafi' | 'hanafi';

export type Locale = 'en' | 'ar';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MethodParams {
  id: CalculationMethodId;
  fajrAngle: number;
  ishaAngle?: number;
  ishaInterval?: number;
  maghribAngle?: number;
  adjustments?: Partial<Record<PrayerName, number>>;
}

export interface CityPreset {
  id: string;
  nameEn: string;
  nameAr: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  defaultMethod: CalculationMethodId;
}

export interface PrayerTimesResult {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export interface PrayerScheduleConfig {
  enabled: boolean;
  afterTimerEnabled: boolean;
  afterTimerMinutes: number;
}

export type PrayerConfigMap = Record<FardPrayerName, PrayerScheduleConfig>;

export interface NextPrayerInfo {
  name: FardPrayerName;
  time: Date;
  isTomorrow: boolean;
}

export interface ActiveAfterTimerInfo {
  prayer: FardPrayerName;
  startedAt: Date;
  endsAt: Date;
  remainingMs: number;
  totalMinutes: number;
}

export interface PrayerWindowStatus {
  prayer: PrayerName;
  time: Date;
  isActiveWindow: boolean;
  countdown: string | null;
}
