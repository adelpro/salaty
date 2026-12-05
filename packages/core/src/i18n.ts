import type { CalculationMethodId, Locale, Madhab, PrayerName } from './types.js';

export type TranslationKey =
  | 'appName'
  | 'fajr'
  | 'sunrise'
  | 'dhuhr'
  | 'jumuah'
  | 'asr'
  | 'maghrib'
  | 'isha'
  | 'nextPrayer'
  | 'tomorrow'
  | 'qibla'
  | 'tasbih'
  | 'reset'
  | 'schedule'
  | 'settings'
  | 'calculationMethod'
  | 'use24HourFormat'
  | 'useAutoLocation'
  | 'manualLocation'
  | 'autoLocation'
  | 'language'
  | 'refreshGps'
  | 'showNotifications'
  | 'salatEnabled'
  | 'afterSalatTimer'
  | 'timerDuration'
  | 'on'
  | 'off'
  | 'minShort'
  | 'afterTimerActive'
  | 'qiblaAligned'
  | 'rotateWatch'
  | 'compassFallback'
  | 'format24h'
  | 'format12h'
  | 'selectCity'
  | 'freeCount'
  | 'asrMadhab'
  | 'hijriDate'
  | 'hijriAdjust'
  | 'confirm'
  | 'dayOffset'
  | 'tawaf';

const EN_MESSAGES: Record<TranslationKey, string> = {
  appName: 'Salaty Muezzin',
  fajr: 'Fajr',
  sunrise: 'Sunrise',
  dhuhr: 'Dhuhr',
  jumuah: "Jumu'ah",
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
  nextPrayer: 'Next Prayer',
  tomorrow: 'Tomorrow',
  qibla: 'Qibla',
  tasbih: 'Tasbih',
  reset: 'Reset',
  schedule: 'Schedule',
  settings: 'Settings',
  calculationMethod: 'Calculation Method',
  use24HourFormat: 'Use 24 Hour Format',
  useAutoLocation: 'Use Auto Location',
  manualLocation: 'Manual Location',
  autoLocation: 'Auto Location',
  language: 'Language',
  refreshGps: 'Refresh GPS',
  showNotifications: 'Show Notifications',
  salatEnabled: 'Salat Enabled',
  afterSalatTimer: 'After-Salat Timer',
  timerDuration: 'Timer Duration',
  on: 'ON',
  off: 'OFF',
  minShort: 'm',
  afterTimerActive: 'After Salat',
  qiblaAligned: 'Aligned to Qibla',
  rotateWatch: 'Rotate watch',
  compassFallback: 'Face North (N)',
  format24h: '24h',
  format12h: '12h',
  selectCity: 'Select City',
  freeCount: 'Free',
  asrMadhab: 'Asr Madhab',
  hijriDate: 'Hijri Date',
  hijriAdjust: 'Adjust Hijri Day',
  confirm: 'Confirm',
  dayOffset: 'Day Offset',
  tawaf: 'Tawaf'
};

const AR_MESSAGES: Record<TranslationKey, string> = {
  appName: 'صلاتي المؤذن',
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  jumuah: 'الجمعة',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
  nextPrayer: 'الصلاة القادمة',
  tomorrow: 'غداً',
  qibla: 'القبلة',
  tasbih: 'تسبيح',
  reset: 'إعادة',
  schedule: 'المواقيت',
  settings: 'الإعدادات',
  calculationMethod: 'طريقة الحساب',
  use24HourFormat: 'تنسيق 24 ساعة',
  useAutoLocation: 'الموقع التلقائي',
  manualLocation: 'الموقع اليدوي',
  autoLocation: 'الموقع التلقائي',
  language: 'اللغة',
  refreshGps: 'تحديث الموقع',
  showNotifications: 'إظهار الإشعارات',
  salatEnabled: 'تفعيل الصلاة',
  afterSalatTimer: 'مؤقت بعد الصلاة',
  timerDuration: 'مدة المؤقت',
  on: 'مفعل',
  off: 'معطل',
  minShort: 'د',
  afterTimerActive: 'بعد الصلاة',
  qiblaAligned: 'باتجاه القبلة',
  rotateWatch: 'أدر الساعة',
  compassFallback: 'اتجه نحو الشمال',
  format24h: '24 ساعة',
  format12h: '12 ساعة',
  selectCity: 'اختر المدينة',
  freeCount: 'مفتوح',
  asrMadhab: 'مذهب العصر',
  hijriDate: 'التاريخ الهجري',
  hijriAdjust: 'تعديل اليوم الهجري',
  confirm: 'تأكيد',
  dayOffset: 'فرق الأيام',
  tawaf: 'طواف'
};

const METHOD_LABELS_EN: Record<CalculationMethodId, string> = {
  MuslimWorldLeague: 'Muslim World League',
  UmmAlQura: 'Umm al-Qura',
  Egyptian: 'Egyptian Authority',
  NorthAmerica: 'ISNA (North America)',
  Karachi: 'Karachi',
  Dubai: 'Dubai',
  Qatar: 'Qatar',
  Kuwait: 'Kuwait',
  MoonsightingCommittee: 'Moonsighting',
  Singapore: 'Singapore',
  Turkey: 'Diyanet (Turkey)',
  Tehran: 'Tehran'
};

const METHOD_LABELS_AR: Record<CalculationMethodId, string> = {
  MuslimWorldLeague: 'رابطة العالم الإسلامي',
  UmmAlQura: 'أم القرى',
  Egyptian: 'الهيئة المصرية',
  NorthAmerica: 'أمريكا الشمالية',
  Karachi: 'كراتشي',
  Dubai: 'دبي',
  Qatar: 'قطر',
  Kuwait: 'الكويت',
  MoonsightingCommittee: 'لجنة الأهلة',
  Singapore: 'سنغافورة',
  Turkey: 'تركيا',
  Tehran: 'طهران'
};

export function t(locale: Locale, key: TranslationKey): string {
  return locale === 'ar' ? AR_MESSAGES[key] : EN_MESSAGES[key];
}

export function getPrayerLabel(
  locale: Locale,
  prayer: PrayerName,
  date?: Date
): string {
  if (prayer === 'dhuhr' && date && date.getDay() === 5) {
    return t(locale, 'jumuah');
  }
  return t(locale, prayer);
}

export function getMethodLabel(
  locale: Locale,
  methodId: CalculationMethodId
): string {
  return locale === 'ar'
    ? METHOD_LABELS_AR[methodId] || methodId
    : METHOD_LABELS_EN[methodId] || methodId;
}

export function getMadhabLabel(locale: Locale, madhab: Madhab): string {
  if (locale === 'ar') {
    return madhab === 'hanafi' ? 'حنفي' : 'شافعي';
  }
  return madhab === 'hanafi' ? 'Hanafi' : 'Shafi';
}

export function getDhikrLabel(locale: Locale, count: number): string {
  const phase = Math.floor((count % 99) / 33);
  if (locale === 'ar') {
    if (phase === 0) return 'سبحان الله';
    if (phase === 1) return 'الحمد لله';
    return 'الله أكبر';
  }
  if (phase === 0) return 'SubhanAllah';
  if (phase === 1) return 'Alhamdulillah';
  return 'Allahu Akbar';
}

export function formatPrayerNotification(
  locale: Locale,
  prayer: PrayerName,
  date?: Date
): string {
  const label = getPrayerLabel(locale, prayer, date);
  return locale === 'ar' ? `حان وقت صلاة ${label}` : `Time for ${label}`;
}
