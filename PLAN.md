# Ceintures de calcul — Plan

Appli Android de calcul mental pour un élève de CM1. Principe : 60 secondes pour donner
un nombre minimum de bonnes réponses. Réussir = gagner la ceinture suivante, comme au judo.

## 1. Règles du jeu

- Une partie = 60 s sur une ceinture.
- Objectif atteint (N bonnes réponses) → ceinture gagnée, la suivante se débloque.
- Les ceintures gagnées restent rejouables (entraînement, battre son record).
- Pas de pénalité pour une erreur : on perd seulement du temps.

## 2. Ceintures (adaptées CM1)

| # | Ceinture | Compétence | Objectif en 60 s |
|---|----------|------------|------------------|
| 1 | Blanche  | Additions jusqu'à 10 + 10 | 15 |
| 2 | Jaune    | Soustractions jusqu'à 20 | 15 |
| 3 | Orange   | Tables de 2, 3, 4, 5 | 15 |
| 4 | Verte    | Tables de 6, 7, 8, 9 | 12 |
| 5 | Bleue    | + et − à 2 chiffres (47 + 28, 83 − 46) | 10 |
| 6 | Marron   | Divisions des tables (56 ÷ 7) | 12 |
| 7 | Noire    | Mélange expert : ×10/×100, doubles, moitiés, compléments à 100, 23 × 4 | 10 |

Objectifs à ajuster après les premiers essais.

## 3. Écrans

1. **Accueil (dojo)** : liste des 7 ceintures (gagnée / en cours / verrouillée), record de chacune, gros bouton « Jouer ».
2. **Partie** : barre de temps de 60 s, calcul en gros, compteur de bonnes réponses, pavé numérique à l'écran (gros boutons, pas le clavier Android).
   - Une bonne réponse est validée automatiquement dès qu'elle est tapée, donc sans bouton OK.
   - Dès que le nombre de chiffres tapés est atteint et que la réponse est fausse : l'écran tremble, le téléphone vibre, la saisie s'efface.
   - Un bouton « Passer » est disponible si l'enfant bloque.
3. **Résultat** : score / objectif, animation « Nouvelle ceinture ! » en cas de réussite, liste des calculs ratés avec la bonne réponse, puis « Rejouer » et « Accueil ».

## 4. Technique

- Application web (HTML/CSS/JS, sans framework) emballée en **APK Android avec Capacitor**.
- Fonctionne 100 % hors-ligne, sans serveur ni hébergement.
- Progression (records par ceinture) sauvegardée sur le téléphone (localStorage).
- La logique du jeu (`game.js`) est séparée de l'interface et testée avec `node --test`.

### Installation sur le téléphone (sans Play Store)

1. Prérequis sur le Mac : Android Studio (SDK + JDK), Node.
2. `npx cap add android` puis `npx cap build android` → fichier `app-debug.apk`.
3. Transfert de l'APK sur le téléphone (câble USB, Drive, mail…).
4. Sur le téléphone : autoriser « Installer des applis inconnues », puis ouvrir l'APK.
5. Mise à jour : rebuild, puis réinstallation de l'APK. La progression est conservée.

## 5. Étapes d'implémentation

1. Logique : générateurs de questions, règles de déblocage + tests. ✅ fait
2. Interface : écrans Accueil / Partie / Résultat, pavé numérique, minuteur.
3. Sauvegarde de la progression + test manuel dans Chrome (mode mobile).
4. Emballage Capacitor + génération de l'APK + icône.
5. Installation sur le téléphone, puis ajustement des objectifs après une semaine de jeu.

## Hors périmètre (v1)

Plusieurs profils, statistiques détaillées, sons, mode chronométré libre, publication sur le Play Store.
