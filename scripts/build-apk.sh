#!/bin/sh
set -e
cd "$(dirname "$0")/.."

export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"

npx cap sync android
(cd android && ./gradlew assembleDebug --console=plain -q)

mkdir -p dist
cp android/app/build/outputs/apk/debug/app-debug.apk dist/dojo-des-tables.apk
echo "APK prêt : dist/dojo-des-tables.apk"
