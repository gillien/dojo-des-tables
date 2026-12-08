#!/bin/sh
set -e

export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home}"

KEY_DIR="$HOME/.dojo-des-tables"
KEYSTORE="$KEY_DIR/upload-key.jks"
PROPERTIES="$KEY_DIR/keystore.properties"

if [ -f "$KEYSTORE" ]; then
  echo "La clé existe déjà : $KEYSTORE (rien à faire)"
  exit 0
fi

mkdir -p "$KEY_DIR"
chmod 700 "$KEY_DIR"
PASSWORD="$(openssl rand -base64 24 | tr -d '/+=')"

"$JAVA_HOME/bin/keytool" -genkeypair -v \
  -keystore "$KEYSTORE" -storetype PKCS12 \
  -alias upload -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "$PASSWORD" -keypass "$PASSWORD" \
  -dname "CN=Dojo des Tables"

cat > "$PROPERTIES" <<EOF
storeFile=$KEYSTORE
storePassword=$PASSWORD
keyAlias=upload
keyPassword=$PASSWORD
EOF
chmod 600 "$KEYSTORE" "$PROPERTIES"

echo "Clé d'upload créée dans $KEY_DIR"
echo "À SAUVEGARDER (gestionnaire de mots de passe, clé USB...) : upload-key.jks et keystore.properties"
