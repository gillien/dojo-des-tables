# Dojo des Tables

Jeu de calcul mental pour s'entraîner aux multiplications et aux divisions : 60 secondes pour donner assez de bonnes
réponses et gagner la ceinture suivante, de la blanche à la noire (12 ceintures). Les règles et les étapes du projet
sont dans [PLAN.md](PLAN.md).

L'application fonctionne entièrement hors-ligne. Elle s'installe sur un téléphone Android à partir d'un
fichier `.apk`, sans Play Store.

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

- **Bonne réponse** : elle passe toute seule au calcul suivant, sans bouton OK.
- **Mauvaise réponse** : la case tremble et devient rouge, puis s'efface (la vibration ne se sent que sur le téléphone).
- **« Passer »** : change de calcul ; il apparaîtra dans « À revoir » avec la mention « passé ».
- **Fin des 60 s** : « Temps écoulé ! », puis l'écran Résultat avec les calculs ratés et leur réponse.
- **Division avec reste** (ceintures Violette et Marron) : une fois le quotient tapé, la case « reste »
  s'active toute seule.
- **Ceintures** : en atteignant l'objectif, la ceinture suivante se débloque sur l'accueil.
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

## 4. Installer sur un téléphone (sans Play Store)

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

## Organisation du projet

| Chemin | Contenu |
|---|---|
| `www/game.js` | règles du jeu : ceintures, calculs, objectifs, déblocage |
| `www/app.js` | écrans, minuteur, pavé numérique, sauvegarde |
| `www/index.html`, `www/style.css` | mise en page et style |
| `www/fonts/` | polices embarquées (pour fonctionner hors-ligne) |
| `game.test.js` | tests des règles (`npm test`) |
| `android/` | projet Android généré par Capacitor |
| `scripts/build-apk.sh` | fabrication de l'APK (`npm run apk`) |
