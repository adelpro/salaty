import { calculateQiblaBearing, getCityById } from './core/index.js';

export function resolveLocationContext(settings) {
  const city = getCityById(settings.cityId);
  const coords = settings.customCoords
    ? settings.customCoords
    : { latitude: city.latitude, longitude: city.longitude };

  const cityName = settings.customCoords
    ? settings.customLabel || 'GPS'
    : settings.locale === 'ar'
      ? city.nameAr
      : city.nameEn;

  const qiblaDeg = Math.round(calculateQiblaBearing(coords));
  return {
    coords,
    city,
    cityName,
    qiblaDeg
  };
}

export function getRtlLayout(locale) {
  if (locale === 'ar') {
    return {
      isRtl: true,
      textAlign: 'right',
      alignItems: 'flex-end',
      rowDir: 'row-reverse'
    };
  }
  return {
    isRtl: false,
    textAlign: 'left',
    alignItems: 'flex-start',
    rowDir: 'row'
  };
}
