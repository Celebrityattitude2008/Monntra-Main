# Montra Finance — Android Studio APK Build Guide

This guide walks you through generating a native Android APK from the Montra Finance Expo project using Android Studio.

---

## Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Android Studio | Hedgehog 2023.1+ | https://developer.android.com/studio |
| Java JDK | 17 (bundled with Android Studio) | bundled |
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | bundled with Node |

---

## Part 1 — Generate the Native Android Project

These steps are run **once** (or whenever you change native dependencies).

### 1. Install dependencies

Open a terminal in the project folder and run:

```bash
npm install
```

### 2. Place your google-services.json

Copy your `google-services.json` file (downloaded from Firebase Console → Project Settings → Your apps → Android app) into the **root** of the project:

```
montra-finance/
  google-services.json   ← place it here
  app.json
  package.json
  ...
```

### 3. Set your Firebase environment variables

The app reads Firebase config from environment variables prefixed with `EXPO_PUBLIC_`. Create a `.env` file in the project root (this is **only for local builds**, never commit it):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:android:abcdef
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_key
```

You can find all these values inside `google-services.json` or in the Firebase Console under **Project Settings → General → Your apps**.

### 4. Run Expo Prebuild

This generates the native `android/` folder:

```bash
npx expo prebuild --platform android --clean
```

> `--clean` removes any old generated native files. Skip it if you have custom native code you added manually.

After this command you will see an `android/` folder in the project.

---

## Part 2 — Open and Build in Android Studio

### 5. Open the project in Android Studio

1. Launch **Android Studio**
2. Click **Open** (not "New Project")
3. Navigate to your project folder and select the **`android/`** subfolder
4. Click **OK** and wait for Gradle sync to complete (may take 2–5 minutes on first open)

### 6. Accept SDK licenses (first time only)

If prompted about missing SDK components, click **Install missing SDK components** and accept all licenses.

### 7. Create or connect a device

**Option A — Physical Android device:**
1. On your phone: go to **Settings → About Phone → tap Build Number 7 times** to enable Developer Options
2. Go to **Settings → Developer Options → Enable USB Debugging**
3. Connect via USB
4. Android Studio will detect the device in the device dropdown (top toolbar)

**Option B — Android Emulator:**
1. In Android Studio click **Device Manager** (right panel or Tools menu)
2. Click **Create Device**
3. Choose a phone (e.g. Pixel 6) → Next
4. Download a system image — choose **API 33 (Android 13)** or higher → Next → Finish
5. Start the emulator by clicking the ▶ button

### 8. Run the app in development mode

With a device/emulator selected, click the green **▶ Run** button (or press `Shift+F10`).

The Metro bundler must be running at the same time. In your project terminal:

```bash
npx expo start
```

The app will build and launch on the device.

---

## Part 3 — Build a Release APK

### 9. Generate a signing keystore (one-time setup)

In the `android/` directory, run:

```bash
keytool -genkey -v -keystore montra-release.keystore \
  -alias montra -keyalg RSA -keysize 2048 -validity 10000
```

Keep this keystore file safe — you need it for every future release.

### 10. Configure signing in Gradle

Open `android/app/build.gradle` and add your keystore info inside `android { ... }`:

```groovy
android {
    ...
    signingConfigs {
        release {
            storeFile file('../montra-release.keystore')
            storePassword 'YOUR_STORE_PASSWORD'
            keyAlias 'montra'
            keyPassword 'YOUR_KEY_PASSWORD'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 11. Build the release APK

In Android Studio:

1. From the menu bar: **Build → Generate Signed Bundle / APK**
2. Select **APK** → Next
3. Point to your keystore file, enter passwords and alias → Next
4. Select **release** build variant → Click **Create**

Or from the terminal inside the `android/` folder:

```bash
./gradlew assembleRelease
```

The APK will be at:

```
android/app/build/outputs/apk/release/app-release.apk
```

---

## Part 4 — Install the APK on a Device

### Via Android Studio

With a device connected, use **Run → Run 'app'** with the **release** variant selected.

### Via ADB (command line)

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

### Via direct transfer

Copy the `app-release.apk` file to your phone (USB, email, Google Drive), open the file on the phone, and tap **Install**. You may need to allow installs from unknown sources in your phone's security settings.

---

## Part 5 — Uploading to Google Play Store

1. Create a **Google Play Developer account** at https://play.google.com/console
2. Create a new app and fill in store listing details
3. Go to **Production → Create new release**
4. Upload your `app-release.apk` (or `.aab` — see below for AAB)
5. Complete content rating questionnaire and publish

### Build an AAB (recommended for Play Store)

```bash
./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Gradle sync fails | File → Invalidate Caches → Restart |
| `google-services.json` not found | Make sure it's in `android/app/` (Prebuild moves it there automatically) |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | Uninstall previous version from device first |
| Metro bundler not found | Run `npx expo start` in a separate terminal |
| White screen on device | Check Metro is running; check Firebase env vars are set |
| Build error `SDK location not found` | Open `android/local.properties` and add `sdk.dir=/path/to/your/Android/Sdk` |
| Emulator too slow | Enable Hardware Acceleration (HAXM on Intel / WHPX on AMD) in SDK Manager |

---

## File Structure After Prebuild

```
montra-finance/
├── android/                ← generated native Android project
│   ├── app/
│   │   ├── src/
│   │   ├── build.gradle
│   │   └── google-services.json  ← copied here by prebuild
│   ├── build.gradle
│   └── settings.gradle
├── app/                    ← Expo Router screens
├── assets/
├── context/
├── lib/
├── google-services.json    ← your source file (project root)
├── app.json
└── package.json
```

---

## Quick Reference Commands

```bash
# Install dependencies
npm install

# Generate native Android project
npx expo prebuild --platform android --clean

# Start Metro bundler (needed while developing)
npx expo start

# Build debug APK
cd android && ./gradlew assembleDebug

# Build release APK
cd android && ./gradlew assembleRelease

# Build release AAB (for Play Store)
cd android && ./gradlew bundleRelease

# Install debug APK on connected device
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Clean build cache
cd android && ./gradlew clean
```
