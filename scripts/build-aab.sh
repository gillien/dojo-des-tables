#!/bin/sh
set -e
cd "$(dirname "$0")/.."

export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"

if [ ! -f "$HOME/.dojo-des-tables/keystore.properties" ]; then
  echo "Clé d'upload absente : lancer d'abord « npm run upload-key »"
  exit 1
fi

npx cap sync android
(cd android && ./gradlew bundleRelease --console=plain -q)

mkdir -p dist
cp android/app/build/outputs/bundle/release/app-release.aab dist/dojo-des-tables.aab
echo "AAB prêt pour le Play Store : dist/dojo-des-tables.aab"
