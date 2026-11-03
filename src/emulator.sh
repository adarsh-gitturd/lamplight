#!/usr/bin/env bash
# Builds the latest app, starts the Android emulator if it is not already running,
# then installs and opens Lamplight in it. Run with: npm run emulator
set -euo pipefail
cd "$(dirname "$0")/.."
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
ADB="$ANDROID_HOME/platform-tools/adb"
AVD="${AVD:-hollow-roots-api35}"

npm run android
# the build daemon holds about a gigabyte, which the emulator needs more
(cd android && ./gradlew --stop >/dev/null)

if [ "$("$ADB" get-state 2>/dev/null)" != device ]; then
  echo "Starting the emulator…"
  # read-only leaves the AVD itself unchanged, so every start is a fresh phone
  nohup "$ANDROID_HOME/emulator/emulator" -avd "$AVD" -read-only -no-audio -no-snapshot -gpu host >/dev/null 2>&1 &
  disown
fi
"$ADB" wait-for-device
until [ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do sleep 2; done
"$ADB" install -r android/app/build/outputs/apk/debug/app-debug.apk >/dev/null
"$ADB" shell am start -n com.adarshwilson.lamplight/.MainActivity >/dev/null
echo "Lamplight is open in the emulator."
