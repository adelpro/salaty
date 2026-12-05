import type { CalculationMethodId, CityPreset, Coordinates } from './types.js';

export const DEFAULT_CITY_ID = 'algiers';

export const CITY_PRESETS: readonly CityPreset[] = [
  { id: 'algiers', nameEn: 'Algiers', nameAr: 'الجزائر', countryCode: 'DZ', latitude: 36.7538, longitude: 3.0588, defaultMethod: 'MuslimWorldLeague' },
  { id: 'oran', nameEn: 'Oran', nameAr: 'وهران', countryCode: 'DZ', latitude: 35.6971, longitude: -0.6308, defaultMethod: 'MuslimWorldLeague' },
  { id: 'constantine', nameEn: 'Constantine', nameAr: 'قسنطينة', countryCode: 'DZ', latitude: 36.365, longitude: 6.6147, defaultMethod: 'MuslimWorldLeague' },
  { id: 'casablanca', nameEn: 'Casablanca', nameAr: 'الدار البيضاء', countryCode: 'MA', latitude: 33.5731, longitude: -7.5898, defaultMethod: 'MuslimWorldLeague' },
  { id: 'rabat', nameEn: 'Rabat', nameAr: 'الرباط', countryCode: 'MA', latitude: 34.0209, longitude: -6.8416, defaultMethod: 'MuslimWorldLeague' },
  { id: 'tunis', nameEn: 'Tunis', nameAr: 'تونس', countryCode: 'TN', latitude: 36.8065, longitude: 10.1815, defaultMethod: 'MuslimWorldLeague' },
  { id: 'tripoli', nameEn: 'Tripoli', nameAr: 'طرابلس', countryCode: 'LY', latitude: 32.8872, longitude: 13.1913, defaultMethod: 'Egyptian' },
  { id: 'cairo', nameEn: 'Cairo', nameAr: 'القاهرة', countryCode: 'EG', latitude: 30.0444, longitude: 31.2357, defaultMethod: 'Egyptian' },
  { id: 'alexandria', nameEn: 'Alexandria', nameAr: 'الإسكندرية', countryCode: 'EG', latitude: 31.2001, longitude: 29.9187, defaultMethod: 'Egyptian' },
  { id: 'mecca', nameEn: 'Mecca', nameAr: 'مكة المكرمة', countryCode: 'SA', latitude: 21.4225, longitude: 39.8262, defaultMethod: 'UmmAlQura' },
  { id: 'medina', nameEn: 'Medina', nameAr: 'المدينة المنورة', countryCode: 'SA', latitude: 24.4672, longitude: 39.6112, defaultMethod: 'UmmAlQura' },
  { id: 'riyadh', nameEn: 'Riyadh', nameAr: 'الرياض', countryCode: 'SA', latitude: 24.7136, longitude: 46.6753, defaultMethod: 'UmmAlQura' },
  { id: 'jeddah', nameEn: 'Jeddah', nameAr: 'جدة', countryCode: 'SA', latitude: 21.4858, longitude: 39.1925, defaultMethod: 'UmmAlQura' },
  { id: 'dubai', nameEn: 'Dubai', nameAr: 'دبي', countryCode: 'AE', latitude: 25.2048, longitude: 55.2708, defaultMethod: 'Dubai' },
  { id: 'abu-dhabi', nameEn: 'Abu Dhabi', nameAr: 'أبو ظبي', countryCode: 'AE', latitude: 24.4539, longitude: 54.3773, defaultMethod: 'Dubai' },
  { id: 'doha', nameEn: 'Doha', nameAr: 'الدوحة', countryCode: 'QA', latitude: 25.2854, longitude: 51.531, defaultMethod: 'Qatar' },
  { id: 'kuwait', nameEn: 'Kuwait City', nameAr: 'الكويت', countryCode: 'KW', latitude: 29.3759, longitude: 47.9774, defaultMethod: 'Kuwait' },
  { id: 'manama', nameEn: 'Manama', nameAr: 'المنامة', countryCode: 'BH', latitude: 26.2285, longitude: 50.586, defaultMethod: 'UmmAlQura' },
  { id: 'muscat', nameEn: 'Muscat', nameAr: 'مسقط', countryCode: 'OM', latitude: 23.588, longitude: 58.3829, defaultMethod: 'UmmAlQura' },
  { id: 'amman', nameEn: 'Amman', nameAr: 'عمّان', countryCode: 'JO', latitude: 31.9454, longitude: 35.9284, defaultMethod: 'MuslimWorldLeague' },
  { id: 'jerusalem', nameEn: 'Jerusalem', nameAr: 'القدس', countryCode: 'PS', latitude: 31.7683, longitude: 35.2137, defaultMethod: 'MuslimWorldLeague' },
  { id: 'beirut', nameEn: 'Beirut', nameAr: 'بيروت', countryCode: 'LB', latitude: 33.8938, longitude: 35.5018, defaultMethod: 'MuslimWorldLeague' },
  { id: 'baghdad', nameEn: 'Baghdad', nameAr: 'بغداد', countryCode: 'IQ', latitude: 33.3152, longitude: 44.3661, defaultMethod: 'MuslimWorldLeague' },
  { id: 'istanbul', nameEn: 'Istanbul', nameAr: 'إسطنبول', countryCode: 'TR', latitude: 41.0082, longitude: 28.9784, defaultMethod: 'Turkey' },
  { id: 'ankara', nameEn: 'Ankara', nameAr: 'أنقرة', countryCode: 'TR', latitude: 39.9334, longitude: 32.8597, defaultMethod: 'Turkey' },
  { id: 'london', nameEn: 'London', nameAr: 'لندن', countryCode: 'GB', latitude: 51.5074, longitude: -0.1278, defaultMethod: 'MuslimWorldLeague' },
  { id: 'paris', nameEn: 'Paris', nameAr: 'باريس', countryCode: 'FR', latitude: 48.8566, longitude: 2.3522, defaultMethod: 'MuslimWorldLeague' },
  { id: 'marseille', nameEn: 'Marseille', nameAr: 'مرسيليا', countryCode: 'FR', latitude: 43.2965, longitude: 5.3698, defaultMethod: 'MuslimWorldLeague' },
  { id: 'berlin', nameEn: 'Berlin', nameAr: 'برلين', countryCode: 'DE', latitude: 52.52, longitude: 13.405, defaultMethod: 'MuslimWorldLeague' },
  { id: 'brussels', nameEn: 'Brussels', nameAr: 'بروكسل', countryCode: 'BE', latitude: 50.8503, longitude: 4.3517, defaultMethod: 'MuslimWorldLeague' },
  { id: 'amsterdam', nameEn: 'Amsterdam', nameAr: 'أمستردام', countryCode: 'NL', latitude: 52.3676, longitude: 4.9041, defaultMethod: 'MuslimWorldLeague' },
  { id: 'kuala-lumpur', nameEn: 'Kuala Lumpur', nameAr: 'كوالالمبور', countryCode: 'MY', latitude: 3.139, longitude: 101.6869, defaultMethod: 'Singapore' },
  { id: 'jakarta', nameEn: 'Jakarta', nameAr: 'جاكرتا', countryCode: 'ID', latitude: -6.2088, longitude: 106.8456, defaultMethod: 'Singapore' },
  { id: 'karachi', nameEn: 'Karachi', nameAr: 'كراتشي', countryCode: 'PK', latitude: 24.8607, longitude: 67.0011, defaultMethod: 'Karachi' },
  { id: 'new-york', nameEn: 'New York', nameAr: 'نيويورك', countryCode: 'US', latitude: 40.7128, longitude: -74.006, defaultMethod: 'NorthAmerica' },
  { id: 'toronto', nameEn: 'Toronto', nameAr: 'تورونتو', countryCode: 'CA', latitude: 43.6532, longitude: -79.3832, defaultMethod: 'NorthAmerica' }
];

export function getCityById(id: string): CityPreset {
  for (let i = 0; i < CITY_PRESETS.length; i++) {
    if (CITY_PRESETS[i].id === id) {
      return CITY_PRESETS[i];
    }
  }
  return CITY_PRESETS[0];
}

/**
 * Recommends the most widely used calculation method for raw GPS coordinates
 * using pure offline geographic bounding regions.
 */
export function recommendCalculationMethod(
  coords: Coordinates
): CalculationMethodId {
  const lat = coords.latitude;
  const lon = coords.longitude;

  if (lat >= 22.5 && lat <= 26.5 && lon >= 51.5 && lon <= 56.5) {
    return 'Dubai';
  }
  if (lat >= 24.4 && lat <= 26.3 && lon >= 50.7 && lon <= 51.7) {
    return 'Qatar';
  }
  if (lat >= 28.5 && lat <= 30.2 && lon >= 46.5 && lon <= 48.6) {
    return 'Kuwait';
  }
  if (lat >= 12 && lat <= 27 && lon >= 34.5 && lon <= 60) {
    return 'UmmAlQura';
  }
  if (lat > 27 && lat <= 32.5 && lon >= 34.5 && lon <= 48.5) {
    return 'UmmAlQura';
  }
  if (lat >= 15 && lat <= 32 && lon >= 10 && lon < 34.5) {
    return 'Egyptian';
  }
  if (lat >= 35.8 && lat <= 42.2 && lon >= 25.5 && lon <= 45) {
    return 'Turkey';
  }
  if (lat >= 26 && lat <= 40 && lon >= 44 && lon <= 63.5) {
    return 'Tehran';
  }
  if (lat >= 8 && lat <= 37 && lon >= 60.5 && lon <= 93) {
    return 'Karachi';
  }
  if (lat >= -11 && lat <= 8 && lon >= 95 && lon <= 141) {
    return 'Singapore';
  }
  if (lat >= 24 && lat <= 72 && lon >= -142 && lon <= -52) {
    return 'NorthAmerica';
  }

  return 'MuslimWorldLeague';
}
