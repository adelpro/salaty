# Salaty (صلاتي)

![Salaty Huawei Watch Banner](./docs/assets/banners/salaty-banner-watch.png)

| Home | Qibla Compass | Tasbih / Tawaf | Schedule (AR) |
| :---: | :---: | :---: | :---: |
| ![Home](./docs/assets/screenshots/01-home.png) | ![Qibla](./docs/assets/screenshots/02-qibla.png) | ![Tasbih](./docs/assets/screenshots/05-tasbih.png) | ![Schedule](./docs/assets/screenshots/03-schedule-ar.png) |

**Salaty** (`com.adelpro.salaty`) is a fast, minimal, **100% offline** prayer times, Qibla compass, Hijri calendar, and Tasbih/Tawaf app built **exclusively for Huawei Watch (`466×466` AMOLED) on HarmonyOS** Lite Wearable.

- **Showcase Website:** https://adelpro.github.io/salaty/
- **Privacy Policy:** https://adelpro.github.io/salaty/privacy.html
- **Repository:** https://github.com/adelpro/salaty

---

## Highlights

- **Astronomical Prayer Engine (`0` runtime dependencies):** Supports 12 calculation methods (MWL, Umm al-Qura, Egyptian, ISNA, Karachi, Dubai, Qatar, Kuwait, Turkey, Singapore, Tehran, Moonsighting) plus Shafi & Hanafi Asr madhabs.
- **Auto GPS Method & 36 Offline Cities:** One-tap GPS refresh automatically recommends the regional method, or pick from 36 built-in cities indoors.
- **Live Qibla Compass:** Smartwatch dial with Kaaba marker, turn-guidance arc, and haptic alignment lock-on within `±5°`.
- **Per-Salat & Post-Salat Timers:** Enable/disable individual prayers and run custom `1–90` minute post-Salat timers.
- **Friday Jumu'ah & Adjustable Hijri Date:** Automatically labels Friday Dhuhr as Jumu'ah and lets you calibrate `±2` days at month start.
- **Tasbih & Tawaf Counter:** Cycling Dhikr labels (`SubhanAllah`, `Alhamdulillah`, `Allahu Akbar`) and tappable target switcher (`33`, `99`, `7` for Tawaf).
- **Bilingual EN / العربية:** Full English and RTL Arabic UI on a pure-black AMOLED layout.

---

## Repository Layout

| Path | Description |
| :--- | :--- |
| `packages/core/` | Zero-dependency TypeScript astronomical prayer, Qibla, Hijri, city, formatter, and i18n engine |
| `apps/gt6-lite-wearable/` | HarmonyOS Lite Wearable (HML / CSS / JS) DevEco Studio watch project |
| `docs/` | GitHub Pages bilingual presentation website & AppGallery Privacy Policy (`privacy.html`) |
| `store-assets/` | Huawei AppGallery icon (`512×512`), `840×840` screenshots, `capture-flow` showcase assets, and listing metadata |
| `scripts/` | Icon builder (`build-phosphor-icons.mjs`), core sync (`sync-core-to-watch.mjs`), and keystore/CSR helper (`generate-signing-key.mjs`) |

---

## Development Scripts

```powershell
# Run core tests & watch app structure/syntax checks
npm test

# Type-check core TypeScript sources
npm run typecheck

# Rebuild & verify store banners + watch showcase slides with capture-flow
npm run screenshots:build

# Rebuild Phosphor + Kaaba watch PNG icons
npm run icons:build
```

## Privacy

Salaty declares **no network or internet permissions**, includes **no ads or analytics**, and stores all user preferences strictly locally on the watch. See the full policy at [docs/privacy.html](./docs/privacy.html).
