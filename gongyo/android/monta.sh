#!/bin/bash
# Monta o aplicativo Android. Precisa de: aapt (com aapt2), zipalign, apksigner e dalvik-exchange (pacotes do Ubuntu),
# um JDK, Playwright e o android-all do Robolectric no lugar do android.jar.
# Uso: CHAVE=/caminho/chave.p12 SENHA=... ./monta.sh android-all.jar pasta-de-saida
# A chave precisa ser sempre a mesma para o celular aceitar a atualização sem apagar os dados. Ela não fica no repositório.
set -euo pipefail
aqui=$(cd "$(dirname "$0")" && pwd); jar=$(realpath "$1"); mkdir -p "$2"; sai=$(realpath "$2"); t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
cp -r "$aqui/res" "$t/res"
python3 "$aqui/monta.py" "$t" & a=$!; node "$aqui/icone.js" "$t/res" & b=$!; wait $a; wait $b
aapt2 compile --dir "$t/res" -o "$t/res.zip"
aapt2 link -I "$jar" --manifest "$aqui/AndroidManifest.xml" -A "$t/assets" -o "$t/base.apk" "$t/res.zip"
mkdir "$t/cls"; javac -nowarn --release 8 -cp "$jar" -d "$t/cls" "$aqui"/java/br/app/minhapratica/*.java
(cd "$t" && dalvik-exchange --dex --min-sdk-version=24 --output=classes.dex cls && zip -q base.apk classes.dex)
zipalign -f -p 4 "$t/base.apk" "$t/alinhado.apk"
apksigner sign --ks "$CHAVE" --ks-type PKCS12 --ks-pass env:SENHA --out "$sai/minha-pratica.apk" "$t/alinhado.apk"
apksigner verify --verbose "$sai/minha-pratica.apk"
