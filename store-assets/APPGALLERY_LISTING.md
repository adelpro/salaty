# Salaty — Huawei AppGallery Store Listing & Permissions

## 1. App Identity
- **App Name (EN):** `Salaty`
- **App Name (AR):** `صلاتي`
- **Bundle / Package Name:** `com.adelpro.salaty.watch`
- **Category:** Utilities / Lifestyle (Tools)
- **Target Device:** Huawei Watch GT / Lite Wearable (`466×466`)

---

## URLs (GitHub Pages & Repository)
- **Privacy Policy URL:** `https://adelpro.github.io/salaty/privacy.html`
- **Website / Support URL:** `https://adelpro.github.io/salaty/`
- **Repository URL:** `https://github.com/adelpro/salaty`

---

## 2. Brief Introduction (≤ 80 chars)
- **EN:** Offline prayer times, Qibla compass, Hijri date & Tasbih for Huawei Watch.
- **AR:** أوقات الصلاة، بوصلة القبلة، التاريخ الهجري والتسبيح لساعة هواوي بدون إنترنت.

---

## 3. Full Description

### English
**Salaty** is a fast, minimal, 100% offline prayer times and Qibla companion built natively for Huawei Watch (`466×466` AMOLED). No ads, no tracking, and no account required.

**Key Features:**
- **Accurate Offline Prayer Times:** Astronomical calculation supporting 12 global methods (MWL, Umm al-Qura, Egyptian, ISNA, Karachi, Dubai, Qatar, Kuwait, Turkey, Singapore, Tehran, Moonsighting) plus Shafi & Hanafi Asr madhabs.
- **Automatic GPS Method Detection:** One-tap GPS location automatically selects your region's most widely used calculation method—or choose from 36 built-in cities indoors.
- **Qibla Compass with Kaaba Indicator:** Live magnetometer compass dial showing the exact Kaaba direction with gentle haptic feedback when aligned within ±5°.
- **Per-Salat Controls & Post-Salat Timers:** Enable or disable individual prayers and set custom post-Salat countdown timers (1–90 minutes) with haptic alerts.
- **Friday Jumu'ah & Offline Hijri Calendar:** Automatically labels Friday Dhuhr as Jumu'ah and includes an adjustable Hijri date (`-2` to `+2` days) at the start of each month.
- **Tasbih & Tawaf Counter:** Tactile counter with rotating Dhikr labels (`SubhanAllah`, `Alhamdulillah`, `Allahu Akbar`) and customizable targets (`33`, `99`, or `7` for Tawaf).
- **Bilingual EN / العربية:** Full English and right-aligned Arabic support, 12h/24h formats, and pure-black battery-friendly AMOLED UI.

### العربية
**صلاتي** هو رفيق خفيف وأنيق لمواقيت الصلاة واتجاه القبلة مصمم خصيصاً لساعات هواوي (`466×466` AMOLED)، يعمل **بدون إنترنت بالكامل**، دون إعلانات أو تتبع.

**المميزات الرئيسية:**
- **مواقيت صلاة دقيقة بدون إنترنت:** حساب فلكي يدعم 12 طريقة حساب عالمية (رابطة العالم الإسلامي، أم القرى، الهيئة المصرية، كراتشي، دبي، قطر، الكويت، تركيا، وغيرها) مع دعم مذهبي الشافعي والحنفي للعصر.
- **تحديد تلقائي للطريقة عبر GPS:** تحديث الموقع بلمسة واحدة يختار تلقائياً طريقة الحساب المعتمدة في بلدك، مع قائمة مدمجة لـ 36 مدينة عالمية وعربية.
- **بوصلة القبلة بشعار الكعبة:** بوصلة حية توضح اتجاه الكعبة المشرفة بدقة مع اهتزاز لطيف عند المحاذاة (±5°).
- **تحكم منفصل بكل صلاة ومؤقت بعد الصلاة:** إمكانية تفعيل أو تعطيل كل صلاة، وضبط مؤقت مخصص بعد كل صلاة (1–90 دقيقة) مع تنبيه بالاهتزاز.
- **الجمعة والتقويم الهجري:** تمييز تلقائي لصلاة الجمعة، مع شاشة لضبط التاريخ الهجري (`-2` إلى `+2` يوم) في بداية كل شهر.
- **مسبحة وعدّاد طواف:** عدّاد لمسي مع أذكار متبدلة (سبحان الله، الحمد لله، الله أكبر) وإمكانية التبديل بين `33`، `99`، أو `7` (لطواف الكعبة).
- **واجهة ثنائية اللغة (العربية / English):** دعم كامل للمحاذاة العربية وتنسيق 12/24 ساعة بتصميم داكن موفر للبطارية.

---

## 4. Permissions List & Review Justifications

| Permission / Capability | Declared In | Required? | Purpose & AppGallery Review Justification |
| :--- | :--- | :--- | :--- |
| `ohos.permission.LOCATION` | [config.json](file:///d:/benyahia-dev/salaty/apps/gt6-lite-wearable/entry/src/main/config.json) | Optional (user-triggered only) | Used only when the user taps **Refresh GPS** in Settings to compute accurate local prayer times and Qibla bearing. Coordinates are stored strictly locally on the watch (`@system.storage`) and never sent to any server. |
| `ohos.permission.VIBRATE` | [config.json](file:///d:/benyahia-dev/salaty/apps/gt6-lite-wearable/entry/src/main/config.json) | Optional (toggleable in Settings) | Triggers tactile haptic feedback on Tasbih/Tawaf milestones (`7 / 33 / 99`), Qibla alignment lock-on (`±5°`), and foreground prayer/post-Salat timers. |
| Compass Sensor (`@system.sensor.subscribeCompass`) | Runtime on Qibla page | No extra manifest permission on Lite Wearable | Reads wrist heading solely while the Qibla screen is visible (`onShow` → `onHide`/`onDestroy`) to rotate the compass dial; unsubscribed immediately on exit. |
| Local Storage (`@system.storage`) | Runtime | No extra manifest permission | Stores user preferences (city, calculation method, Hijri offset, Tasbih count, language) offline on-device. |

---

## 5. Privacy Statement (For AppGallery Privacy Field)
Salaty operates 100% offline on your watch. It has no network permissions, no analytics, no ads, and does not collect, store on external servers, or share any personal or location data.
