# Dojo des Tables — Plan

Appli Android de calcul mental pour un élève de CM1. Principe : 60 secondes pour donner
un nombre minimum de bonnes réponses, sans aucune faute. Réussir = gagner la ceinture suivante, comme au judo.

## 1. Règles du jeu

- Une partie = 60 s sur une ceinture.
- Objectif atteint (N bonnes réponses) **sans aucune faute** → ceinture gagnée, la suivante se débloque.
- Une faute (mauvaise réponse sur un calcul) fait perdre la ceinture pour cette partie : il faut gérer sa vitesse
  pour ne pas se tromper. L'enfant doit quand même retrouver la bonne réponse pour passer au calcul suivant.
- Impossible de passer un calcul.
- Le record d'une ceinture ne compte que les parties sans faute.
- Les ceintures gagnées restent rejouables (entraînement, battre son record).

## 2. Ceintures

- Multiplications (tables) puis divisions.
- Une table de N = N × 1 à N × 10, dans les deux sens (2 × 7 ou 7 × 2).
- Division avec reste : le reste vaut au moins 1. L'enfant tape le quotient, puis le curseur passe tout seul
  à la case « reste ».

| # | Ceinture | Calculs | Exemple | Objectif en 60 s |
|---|----------|---------|---------|------------------|
| 1 | Blanche | Tables de 2 et 10 | 2 × 7 | 8 |
| 2 | Jaune | Tables de 2, 5 et 10 | 5 × 6 | 8 |
| 3 | Orange | Tables de 2, 3, 5 et 10 | 3 × 7 | 8 |
| 4 | Rose | Tables de 2, 3, 4, 5 et 10 | 4 × 6 | 10 |
| 5 | Vert clair | Tables de 2 à 6 et 10 | 6 × 7 | 12 |
| 6 | Vert foncé | Tables de 2 à 7 et 10 | 7 × 8 | 15 |
| 7 | Bleu clair | Tables de 2 à 8 et 10 | 8 × 6 | 18 |
| 8 | Bleu foncé | Tables de 2 à 10 | 9 × 7 | 20 |
| 9 | Mauve | Divisions sans reste (diviseur 2 à 10, quotient 1 à 10) | 56 ÷ 7 = 8 | 10 |
| 10 | Violette | Divisions avec reste (diviseur 2 à 9, quotient 1 à 10) | 7 ÷ 3 = 2 reste 1 | 6 |
| 11 | Marron | Mêmes divisions avec reste que la Violette | 58 ÷ 7 = 8 reste 2 | 10 |
| 12 | Noire | Tables de 1 à 12 | 12 × 7 | 20 |

- Toutes les règles sont dans une seule liste (`BELTS` dans `www/game.js`) : changer une règle = modifier une ligne.
- Variété des calculs dans une partie :
  - un calcul ne revient pas tant que tous les autres de la ceinture ne sont pas passés, et 2 × 7 / 7 × 2 comptent
    comme un seul calcul (le sens est tiré au hasard) ;
  - pas de ×1 (sauf ceinture Noire, qui contient la table de 1) et ×10 limité à environ 1 calcul sur 5 (sauf Blanche) ;
  - la table ajoutée par la ceinture (5 en Jaune… 9 en Bleu foncé, 11 et 12 en Noire) revient dans environ 40 % des calculs ;
  - deux calculs qui se suivent n'ont aucun nombre en commun (sauf en Blanche, où c'est souvent impossible).

## 3. Écrans

1. **Accueil (dojo)** : liste des 12 ceintures (gagnée / en cours / verrouillée), record de chacune, gros bouton « Jouer ».
2. **Partie** : barre de temps de 60 s, calcul en gros, compteur de bonnes réponses, pavé numérique à l'écran (gros boutons, pas le clavier Android).
   - L'enfant tape sa réponse (3 chiffres au plus), peut corriger une faute de frappe avec « Effacer », puis la valide avec le bouton « OK ».
   - Si la réponse validée est fausse : l'écran tremble, le téléphone vibre, la saisie s'efface, et un badge rouge « N fautes » s'affiche à côté du score.
3. **Résultat** : score / objectif, nombre de fautes, animation « Nouvelle ceinture ! » en cas de réussite, liste « À revoir » des calculs faux avec la bonne réponse, puis « Rejouer » et « Accueil ».

## 4. Technique

- Application web (HTML/CSS/JS, sans framework) emballée en **APK Android avec Capacitor**. Vibration via le plugin `@capacitor/haptics`.
- Fonctionne 100 % hors-ligne, sans serveur ni hébergement.
- Même code emballé pour iPhone (projet `ios/`), installé depuis Xcode avec un identifiant Apple gratuit :
  l'appli est à réinstaller tous les 7 jours (voir README.md, section 6).
- Progression (records par ceinture) sauvegardée sur le téléphone (localStorage).
- La logique du jeu (`game.js`) est séparée de l'interface et testée avec `node --test`.

### Installation sur le téléphone (sans Play Store)

1. Prérequis sur le Mac : Android Studio (SDK), JDK 21 (`brew install openjdk@21` ; le JDK 25 d’Android Studio est trop récent pour Gradle 8.14), Node 20 ou plus. ✅ installés, détails dans README.md.
2. `npm run apk` → fichier `dist/dojo-des-tables.apk`.
3. Transfert de l'APK sur le téléphone (câble USB, Drive, mail…).
4. Sur le téléphone : autoriser « Installer des applis inconnues », puis ouvrir l'APK.
5. Mise à jour : rebuild, puis réinstallation de l'APK. La progression est conservée.

## 5. Étapes d'implémentation

1. Logique : générateur de calculs par ceinture, règles de déblocage + tests. ✅
2. Interface : écrans Accueil / Partie / Résultat, pavé numérique, minuteur. ✅
3. Sauvegarde de la progression + test manuel dans Chrome (mode mobile). ✅
4. Emballage Capacitor + génération de l'APK + icône. ✅
5. Installation sur le téléphone, puis ajustement des objectifs après une semaine de jeu.

## Hors périmètre (v1)

Additions et soustractions, plusieurs profils, statistiques détaillées, sons, mode chronométré libre.
