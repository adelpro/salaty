# Salaty Muezzin — Huawei Watch GT 6 Pro (Lite Wearable)

Standalone `466×466` HarmonyOS Lite Wearable app (`HML` / `CSS` / `JS`) powered by `packages/core`.

## 1. Sync Core Engine (After Any `packages/core` Edit)
From the repository root:

```bash
npm run sync:watch
```

This compiles `packages/core/src/` to ES2015 JS and copies the bundle into `entry/src/main/js/MainAbility/common/core/`.

## 2. Preview in DevEco Studio (No Watch Required)
1. Download and install **DevEco Studio** from the Huawei Developer Portal.
2. Create a new **`[Lite] Empty Ability`** project for **Lite Wearable** (or open `apps/gt6-lite-wearable` once initialized with DevEco's wrapper files) and copy/link `entry/src/main/`.
3. Open `entry/src/main/js/MainAbility/pages/index/index.hml` and click **Previewer** on the right toolbar (`466×466` round Lite Wearable profile).
4. Test all 4 pages:
   - **Home (`pages/index/index`)**: Next prayer, live countdown, Qibla bearing.
   - **Schedule (`pages/schedule/schedule`)**: Full 6-time daily list with active `±30m` window badge.
   - **Tasbih (`pages/tasbih/tasbih`)**: Tap circle counter with 33-cycle haptic feedback.
   - **Settings (`pages/settings/settings`)**: Cycle 36 offline cities, refresh GPS (`@system.geolocation`), cycle calculation methods, toggle 12h/24h, English/Arabic, and vibration.

## 3. Next: Phase 3 (Sideloading to Your Watch GT 6 Pro via Android)
1. Create a free project in **AppGallery Connect**.
2. Install **DevEco Assistant** on your Android phone paired with the Watch GT 6 Pro and read the watch's **UDID**.
3. Register the UDID in AppGallery Connect to generate debug signing files (`.p12`, `.cer`, `.p7b`).
4. Build the signed `.hap` in DevEco Studio and push it to your Watch GT 6 Pro via **DevEco Assistant**.
