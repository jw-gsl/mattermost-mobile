# Mattermost-JW Android

This branch tracks `mattermost/mattermost-mobile` main and carries the small JW Android customisation set:

- PR #10454: bot profile-picture cache updates on mobile.
- Parallel-install package `dev.jameswhiting.mattermost` (the official app remains separate).
- App name **Mattermost-JW** and a violet/gold JW launcher icon.
- Default server `http://100.107.171.18:8065` (Dev Team).
- ARM64 build support on Ember, including the Gradle 9/Foojay compatibility patch.
- Reproducible signed releases and an update manifest.

Push notifications are not configured. Chat and other foreground app features remain available. The official Mattermost app and its Play Store updates are unaffected.

## Local build

```bash
npx npm@11 ci
./scripts/build-jw-android.sh arm64-v8a
```

On Ember the existing JDK 21, Android SDK and x86-64 compatibility sysroot are detected automatically. Python Pillow and `rsync` are required for icon generation.

For a signed upgrade-compatible build, source the private environment outside git:

```bash
source ~/.hermes/secrets/mattermost-jw-release.env
./scripts/build-jw-android.sh arm64-v8a
```

APK: `android/app/build/outputs/apk/release/app-release.apk`.

## Upstream sync and update releases

`.github/workflows/jw-android.yml` runs on demand, on pushes to `jw-android`, and daily. Scheduled runs merge `upstream/main`, run focused tests and TypeScript, build the arm64 APK with the dedicated JW signing key, and publish a GitHub release containing:

- `mattermost-jw.apk`
- `update.json` with `versionCode`, `versionName`, `packageName`, `apkUrl`, `sha256` and `sha256Base64`

The fixed update-feed URL is:

`https://github.com/jw-gsl/mattermost-mobile/releases/latest/download/update.json`

Eight seconds after startup, Mattermost-JW compares its `versionCode` with this feed. When a newer version exists, it offers to download the APK, verifies its integrity and opens Android's package installer. You must approve installation and may need to allow Mattermost-JW to install unknown apps. Updates cannot install silently outside managed/Play Store distribution.

Keep the signing key backed up. If it changes, existing Mattermost-JW installations cannot upgrade in place.
