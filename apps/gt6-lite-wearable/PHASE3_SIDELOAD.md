# Phase 3 — Signing & Sideloading onto Huawei Watch GT 6 Pro (Android)

Because the Watch GT 6 Pro runs HarmonyOS **Lite Wearable** and does not expose Wi-Fi ADB/HDC debugging, developer `.hap` builds are signed with your watch's **UDID** and pushed over Bluetooth from your Android phone using **DevEco Assistant**.

---

## 1. Install DevEco Studio & Open the Project
1. Install **DevEco Studio** (Windows) from the [Huawei Developer Portal](https://developer.huawei.com/consumer/en/deveco-studio/).
2. Run `npm run sync:watch` in `d:\benyahia-dev\salaty` whenever you modify `packages/core`.
3. Open `apps/gt6-lite-wearable/` in DevEco Studio.
4. Open `entry/src/main/js/MainAbility/pages/index/index.hml` and launch the **Previewer** (`466×466` round Lite Wearable) to verify all 4 screens before touching the watch.

---

## 2. Generate Your Keystore & CSR Locally
Run in PowerShell from `d:\benyahia-dev\salaty`:

```powershell
$env:SALATY_KEYSTORE_PASS = "<choose-a-strong-password>"
npm run signing:init
```

This creates two **gitignored** files in `signing/`:
- `signing/salaty-watch.p12` (PKCS12 keystore, alias `salatywatch`)
- `signing/salaty-watch.csr` (Certificate Signing Request for AppGallery Connect)

---

## 3. Get Your Watch GT 6 Pro UDID (Android Phone)
1. Ensure your Watch GT 6 Pro is paired with your Android phone in **Huawei Health**.
2. Install **DevEco Assistant** (Huawei's wearable sideload companion) on your Android phone.
3. Open **DevEco Assistant** → connect to your Watch GT 6 Pro → copy the **UDID** string.

---

## 4. Register Device & Create Debug Profile in AppGallery Connect
1. Sign in to [AppGallery Connect](https://developer.huawei.com/consumer/en/service/josp/agc/index.html).
2. Create a project + HarmonyOS app with bundle name `com.adelpro.salaty.watch`.
3. Go to **Users and permissions → Device management → Add device** and paste your Watch GT 6 Pro **UDID**.
4. Go to **Certificates, app IDs, and profiles → Certificates → New certificate**:
   - Type: **Debug**
   - Upload `signing/salaty-watch.csr`
   - Download the issued **`.cer`** file into `signing/`.
5. Go to **Profiles → New profile**:
   - Type: **Debug**
   - Select your app (`com.adelpro.salaty.watch`), your debug certificate, and your GT 6 Pro UDID.
   - Download the **`.p7b`** profile into `signing/`.

---

## 5. Build Signed `.hap` & Install on Watch GT 6 Pro
1. In DevEco Studio: **File → Project Structure → Project → Signing Configs**:
   - Store file: `signing/salaty-watch.p12`
   - Store password / Key password: your `SALATY_KEYSTORE_PASS`
   - Key alias: `salatywatch`
   - Sign alg: `SHA256withRSA`
   - Profile file: `signing/<your-profile>.p7b`
   - Certpath file: `signing/<your-cert>.cer`
2. Build via **Build → Build Hap(s)/APP(s) → Build Hap(s)** (output under `apps/gt6-lite-wearable/entry/build/default/outputs/default/`).
3. Copy the signed `.hap` file to your Android phone's `hap` folder (e.g., Internal Storage → `hap`).
4. Open **DevEco Assistant** on Android → select the `.hap` → **Install** onto your Watch GT 6 Pro.

---

## 6. On-Wrist QA Checklist
- [ ] **Circular bezel (`466×466`):** No text or buttons clipped at the rounded edges on Home, Schedule, Tasbih, or Settings.
- [ ] **Offline defaults:** Algiers prayer times + Qibla (`~106°`) load immediately with Bluetooth/Wi-Fi off.
- [ ] **Language switch:** Toggle English ↔ العربية in Settings and check prayer labels + notification text.
- [ ] **GPS refresh:** Tap **Refresh GPS** outdoors/near window and verify coordinates update and persist after closing/reopening the app (`@system.storage`).
- [ ] **Sleep/wake countdown:** Let the watch screen sleep for 2+ minutes, wake it, and verify the countdown matches the real clock with zero drift.
- [ ] **Haptics:** Tap Tasbih to count 33 (`short` taps, `long` pulse on 33) and verify vibration toggle turns haptics off/on.
