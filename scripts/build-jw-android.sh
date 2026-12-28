#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null; then
  echo "Node.js is required" >&2
  exit 1
fi
if ! python -c 'from PIL import Image' >/dev/null 2>&1; then
  echo "Python Pillow is required (Debian/Ubuntu: python3-pil)" >&2
  exit 1
fi
if [ ! -d node_modules ]; then
  npx npm@11 ci
fi

python scripts/create-jw-icons.py
node scripts/generate-assets.js
rsync -a --include='*/' --include='*.png' --exclude='*' dist/assets/release/icons/android/ android/app/src/main/res/

if [ -d "$HOME/jdk21" ]; then export JAVA_HOME="$HOME/jdk21"; fi
export ANDROID_HOME="${ANDROID_HOME:-$HOME/android-sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
if [ -d "$HOME/x64root" ]; then export QEMU_LD_PREFIX="$HOME/x64root"; fi
export PATH="${JAVA_HOME:-}/bin:$ANDROID_HOME/platform-tools:$PATH"
export GRADLE_OPTS="${GRADLE_OPTS:--Dorg.gradle.daemon=false -Dorg.gradle.jvmargs=-Xmx4g}"
export NODE_ENV=production

cd android
GRADLE_ARGS=(:app:assembleRelease "-PreactNativeArchitectures=${1:-arm64-v8a}")
if [ -n "${JW_VERSION_CODE:-}" ]; then GRADLE_ARGS+=("-PjwVersionCode=$JW_VERSION_CODE"); fi
if [ -n "${JW_VERSION_NAME:-}" ]; then GRADLE_ARGS+=("-PjwVersionName=$JW_VERSION_NAME"); fi
if [ -n "${JW_ANDROID_KEYSTORE:-}" ]; then
  GRADLE_ARGS+=("-PMATTERMOST_RELEASE_STORE_FILE=$JW_ANDROID_KEYSTORE")
  GRADLE_ARGS+=("-PMATTERMOST_RELEASE_PASSWORD=$JW_ANDROID_KEYSTORE_PASSWORD")
  GRADLE_ARGS+=("-PMATTERMOST_RELEASE_KEY_ALIAS=${JW_ANDROID_KEY_ALIAS:-mattermost-jw}")
fi
./gradlew "${GRADLE_ARGS[@]}"
echo "APK: $ROOT/android/app/build/outputs/apk/release/app-release.apk"
