# Dojo des Tables

Jeu de calcul mental pour s'entraîner aux multiplications et aux divisions : 60 secondes pour donner assez de bonnes
réponses et gagner la ceinture suivante, de la blanche à la noire (12 ceintures). Les règles et les étapes du projet
sont dans [PLAN.md](PLAN.md).

L'application fonctionne entièrement hors-ligne. Elle s'installe sans passer par les stores :
- sur Android, à partir d'un fichier `.apk` (sections 3 à 5) ;
- sur iPhone, depuis Xcode avec un câble et un identifiant Apple gratuit (section 6).

---

## 1. Préparer le Mac (une seule fois)

Il faut trois outils :

| Outil | Pourquoi | Installation |
|---|---|---|
| **Android Studio** | fournit le SDK Android | déjà installé (lancé une fois pour télécharger le SDK) |
| **JDK 21** | Gradle (l'outil qui fabrique l'APK) ne fonctionne pas avec le Java 25 d'Android Studio | `brew install openjdk@21` (déjà fait) |
| **Node 20 ou plus** | Capacitor (l'outil qui emballe le jeu en appli) | le Node 24 de pnpm est déjà présent |

Ajouter ces lignes à la fin de `~/.zshrc`, puis ouvrir un nouveau terminal :

```sh
export PATH="$HOME/Library/pnpm:$PATH"
export ANDROID_HOME="$HOME/Library/Android/sdk"
export JAVA_HOME="/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"
```

Vérifier : `node -v` doit afficher `v20` ou plus.

Puis, dans le dossier du projet :

```sh
npm install
```

---

## 2. Tester sur l'ordinateur

```sh
npm start
```

1. Ouvrir <http://localhost:8000> dans Chrome.
2. Passer en affichage téléphone : `Cmd + Option + I` (outils de développement), puis `Cmd + Shift + M`.
   Choisir un modèle de téléphone dans la liste en haut de la page.
3. Jouer à la souris : les clics remplacent les doigts.

Ce qu'il faut vérifier :

- **Bouton OK** : rien n'est vérifié avant l'appui sur OK ; une faute de frappe effacée ne compte pas.
- **Bonne réponse** : après OK, la case devient verte puis le calcul suivant arrive.
- **Mauvaise réponse** : la case tremble et devient rouge, puis s'efface (la vibration ne se sent que sur le téléphone) ;
  un badge « 1 faute » apparaît à côté du score et il faut retrouver la bonne réponse.
- **Fin des 60 s** : « Temps écoulé ! », puis l'écran Résultat avec les fautes et leur bonne réponse.
- **Une faute** : même avec assez de bonnes réponses, la ceinture n'est pas gagnée et le record ne change pas.
- **Division avec reste** (ceintures Violette et Marron) : une fois le quotient tapé, la case « reste »
  s'active toute seule.
- **Ceintures** : en atteignant l'objectif sans faute, la ceinture suivante se débloque sur l'accueil.
- **Rejouer une ceinture gagnée** : la toucher dans la liste « Mes ceintures », puis « Jouer ».

Remettre la progression à zéro : sur l'accueil, **appuyer 3 secondes sur le titre « Dojo des Tables »**,
puis toucher « Tout effacer ». Le geste est volontairement caché pour qu'un enfant ne le trouve pas par
hasard ; il marche de la même façon sur le téléphone.

Lancer les tests automatiques des règles du jeu :

```sh
npm test
```

---

## 3. Fabriquer l'application (fichier APK)

```sh
npm run apk
```

Au bout d'environ une minute : **`dist/dojo-des-tables.apk`** (environ 4 Mo). C'est ce fichier qu'on
installe sur les téléphones.

---

## 4. Installer sur un téléphone Android (sans Play Store)

### a. Copier le fichier sur le téléphone

Au choix :

- **Câble USB** : brancher le téléphone, choisir « Transfert de fichiers » sur le téléphone, puis
  copier `dojo-des-tables.apk` dans le dossier `Download` (sur Mac, utiliser l'application gratuite
  *Android File Transfer* ou *OpenMTP*).
- **Google Drive** : déposer le fichier dans Drive depuis le Mac, puis l'ouvrir depuis l'application Drive du téléphone.
- **Mail** : s'envoyer le fichier en pièce jointe et l'ouvrir depuis le téléphone.

### b. L'installer

1. Sur le téléphone, ouvrir le fichier `dojo-des-tables.apk` (depuis l'application **Fichiers**,
   **Drive** ou **Gmail**).
2. Android répond « Pour votre sécurité, l'installation d'applications inconnues est bloquée » :
   toucher **Paramètres**, activer **Autoriser cette source**, puis revenir en arrière.
3. Toucher **Installer**.
4. Si **Play Protect** affiche « Application non reconnue » (normal pour une appli faite maison) :
   toucher **Plus d'infos**, puis **Installer quand même**.
5. L'icône **Dojo des Tables** (ceinture sur rond rouge) apparaît avec les autres applis.

Par sécurité, on peut ensuite désactiver « Autoriser cette source » dans
*Paramètres › Applications › Accès spécial › Installer des applis inconnues*.

Pour plusieurs téléphones : refaire ces étapes sur chacun, avec le même fichier. Chaque téléphone garde sa propre progression.

### c. Autre méthode : avec le câble et `adb` (sans copier de fichier)

Utile si le téléphone refuse l'installation par fichier.

1. Sur le téléphone : *Paramètres › À propos du téléphone*, toucher 7 fois **Numéro de build** pour
   activer le mode développeur, puis *Paramètres › Système › Options pour les développeurs* :
   activer **Débogage USB**.
2. Brancher le téléphone, accepter « Autoriser le débogage USB » sur le téléphone.
3. Sur le Mac :

   ```sh
   ~/Library/Android/sdk/platform-tools/adb install -r dist/dojo-des-tables.apk
   ```

---

## 5. Mettre à jour l'application

1. Modifier le code (par exemple les objectifs dans `BELTS`, en haut de `www/game.js`).
2. `npm run apk`.
3. Réinstaller `dist/dojo-des-tables.apk` sur le téléphone, comme au point 4.
   Android propose de **mettre à jour** : la progression de l'enfant est conservée.

⚠️ La mise à jour ne marche que si l'APK est fabriqué **sur ce même Mac**. L'APK est signé avec une
clé propre à l'ordinateur (`~/.android/debug.keystore`). Un APK fabriqué ailleurs sera refusé
(« Application non installée ») : il faudrait alors désinstaller l'ancienne version, et la
progression serait perdue. Pour garder la possibilité de mettre à jour depuis un autre ordinateur,
sauvegarder ce fichier `debug.keystore` et le copier au même endroit sur le nouvel ordinateur.

Désinstaller l'application efface aussi la progression.

---

## 6. Installer sur un iPhone (avec Xcode, compte Apple gratuit)

Apple n'accepte pas de fichier à copier comme l'APK : l'appli s'installe depuis Xcode, iPhone branché au Mac.
Avec un identifiant Apple gratuit, **l'appli s'arrête au bout de 7 jours** : il faut alors rebrancher
l'iPhone et la réinstaller (étape c). La progression de l'enfant est conservée, tant qu'on ne supprime pas l'appli.

### a. Préparer le Mac (une seule fois)

1. Activer Xcode (déjà installé) et ses composants ; le mot de passe administrateur du Mac est demandé :

   ```sh
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -runFirstLaunch
   ```

2. Ouvrir Xcode › **Réglages** › **Comptes** › **+** › **Apple ID**, et se connecter avec son identifiant Apple.

### b. Préparer l'iPhone (une seule fois par iPhone)

1. Brancher l'iPhone au Mac avec un câble, déverrouiller l'iPhone et toucher **Faire confiance**.
2. Sur l'iPhone : *Réglages › Confidentialité et sécurité › **Mode développeur*** → activer, puis redémarrer
   l'iPhone et confirmer. (L'option apparaît après avoir branché l'iPhone une première fois avec Xcode ouvert.)

### c. Installer (ou réinstaller tous les 7 jours)

1. Dans le dossier du projet :

   ```sh
   npm run ios
   ```

   Xcode s'ouvre sur le projet.
2. **La première fois seulement** : dans la colonne de gauche, cliquer sur **App** (icône bleue), onglet
   **Signing & Capabilities**, puis choisir dans **Team** : *ton nom (Personal Team)*.
   Si Xcode affiche une erreur sur l'identifiant `fr.dojodestables.app` (déjà pris par quelqu'un), remplacer
   **Bundle Identifier** par un identifiant à soi, par exemple `fr.dojodestables.famille`.
3. En haut de la fenêtre, choisir l'**iPhone branché** comme destination, puis cliquer sur **▶**.
4. **La première fois sur chaque iPhone**, iOS refuse d'ouvrir l'appli (« Développeur non approuvé ») :
   sur l'iPhone, *Réglages › Général › **VPN et gestion de l'appareil*** › ton identifiant Apple ›
   **Faire confiance**. Puis relancer l'appli depuis son icône.

Limites du compte gratuit : 3 applis installées de cette façon au maximum par iPhone, et la réinstallation
toutes les semaines. Pour une appli valable un an, il faut le programme Apple Developer (99 € par an).

---

## 7. Préparer la version Play Store (fichier AAB signé)

Le Play Store n'accepte pas l'APK de la section 3 : il veut un fichier `.aab` signé avec une **clé d'upload**.

1. Créer la clé (une seule fois) :

   ```sh
   npm run upload-key
   ```

   Elle est rangée hors du projet, dans `~/.dojo-des-tables/` (`upload-key.jks` + `keystore.properties` qui contient
   le mot de passe). **Sauvegarder ces deux fichiers** (gestionnaire de mots de passe, clé USB). Comme Google
   re-signe l'appli avec sa propre clé (« Play App Signing »), une clé d'upload perdue peut être remplacée en
   contactant le support Google, mais c'est long.

2. Fabriquer le fichier :

   ```sh
   npm run aab
   ```

   Résultat : `dist/dojo-des-tables.aab`, à envoyer dans la Play Console (*Tester et publier › Versions*).
   Textes de la fiche, images et réponses aux formulaires : voir [store/README.md](store/README.md).

3. Pour chaque nouvelle version envoyée, augmenter `versionCode` (1, 2, 3...) et `versionName` dans
   `android/app/build.gradle` : Google refuse un fichier dont le `versionCode` a déjà été utilisé.

---

## Organisation du projet

| Chemin | Contenu |
|---|---|
| `www/game.js` | règles du jeu : ceintures, calculs, objectifs, déblocage |
| `www/app.js` | écrans, minuteur, pavé numérique, sauvegarde |
| `www/index.html`, `www/style.css` | mise en page et style |
| `www/fonts/` | polices embarquées (pour fonctionner hors-ligne) |
| `game.test.js` | tests des règles (`npm test`) |
| `android/` | projet Android généré par Capacitor |
| `ios/` | projet iPhone généré par Capacitor (s'ouvre avec `npm run ios`) |
| `scripts/build-apk.sh` | fabrication de l'APK (`npm run apk`) |
| `scripts/build-aab.sh` | fabrication de l'AAB signé pour le Play Store (`npm run aab`) |
| `scripts/create-upload-key.sh` | création de la clé d'upload (`npm run upload-key`) |
