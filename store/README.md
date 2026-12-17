# Publication sur le Play Store

Tout ce qu'il faut copier-coller ou envoyer dans la Play Console.

| Fichier | Où le mettre dans la Play Console |
|---|---|
| `../dist/dojo-des-tables.aab` (fabriqué par `npm run aab`) | *Tester et publier › Versions* |
| `icon-512.png` | *Présence sur le Store › Fiche principale › Icône de l'appli* |
| `feature-graphic.png` | *Fiche principale › Image de présentation* (1024 × 500) |
| `screenshots/*.png` | *Fiche principale › Captures d'écran de téléphone* (dans l'ordre 1 à 4) |
| `privacy-policy.html` | à mettre en ligne (voir plus bas), puis coller l'adresse dans *Règles › Contenu de l'appli › Règles de confidentialité* |

Les captures sont faites dans Chrome en mode téléphone (1080 × 2160).

---

## Fiche du Store

**Nom de l'appli** (30 caractères max) :

```
Dojo des Tables
```

**Description courte** (80 caractères max) :

```
Apprends tes tables de multiplication en 60 s et gagne toutes les ceintures !
```

**Description complète** (4000 caractères max) :

```
Bienvenue au Dojo des Tables ! Comme au judo, l'enfant passe de la ceinture blanche à la ceinture noire… en calcul mental.

LE PRINCIPE
• Une partie dure 60 secondes.
• Il faut donner assez de bonnes réponses pour atteindre l'objectif de la ceinture… sans aucune faute !
• Objectif atteint sans faute : la ceinture est gagnée et la suivante se débloque.
• Aller vite ou ne pas se tromper ? À l'enfant de trouver son rythme.

12 CEINTURES À GAGNER
• De la Blanche à la Bleu foncé : les tables de multiplication, ajoutées une par une (2 et 10, puis 5, 3, 4, 6, 7, 8 et 9).
• Mauve : les divisions sans reste.
• Violette et Marron : les divisions avec reste.
• Noire : toutes les tables de 1 à 12.

PENSÉ POUR LES ENFANTS
• Gros pavé numérique, pas de clavier à gérer.
• Une faute de frappe ? On efface, et on valide avec le bouton OK quand on est sûr.
• En cas d'erreur, l'enfant cherche la bonne réponse avant de continuer.
• À la fin, la liste « À revoir » montre les fautes avec leur bonne réponse.
• Les calculs varient à chaque partie et insistent sur la nouvelle table.

SANS PUBLICITÉ, SANS COMPTE, HORS-LIGNE
Aucune publicité, aucun achat intégré, aucune donnée collectée. L'appli fonctionne sans connexion internet.

Idéal en CE2, CM1 et CM2 pour réviser les tables quelques minutes par jour.
```

**Catégorie** : Éducation (type : Appli).

**Tags** : Éducation, Mathématiques (si proposés).

**Adresse e-mail de contact** : obligatoire et visible publiquement. Utiliser une adresse dédiée de préférence.

---

## Formulaires « Contenu de l'appli » (*Règles › Contenu de l'appli*)

| Formulaire | Réponse |
|---|---|
| Règles de confidentialité | adresse de `privacy-policy.html` une fois en ligne |
| Accès à l'appli | Toutes les fonctionnalités sont disponibles sans restriction (pas de connexion) |
| Annonces | Non, l'appli ne contient pas d'annonces |
| Classification du contenu | Catégorie « Toutes les autres types d'appli » (ou « Référence, actualités ou éducation ») ; répondre **Non** à toutes les questions (violence, sexualité, langage, drogues, jeux d'argent, interactions entre utilisateurs, partage de position, achats numériques) → classement PEGI 3 / Tout public |
| Public cible | Tranches d'âge : **6-8 ans** et **9-12 ans** (cocher aussi 13 ans et plus fait sortir du cadre « enfants », à éviter). L'appli est alors soumise au **programme Familles** : il faut accepter ses règles |
| Sécurité des données | « Votre application collecte-t-elle ou partage-t-elle des types de données utilisateur requis ? » → **Non**. Tout est automatiquement « Aucune donnée collectée / partagée » |
| Applis gouvernementales | Non |
| Fonctionnalités financières | Aucune |
| Santé | Aucune |
| Appli d'actualités | Non |

Pour le programme Familles, Google vérifie surtout : pas de publicité inadaptée, pas de SDK non certifiés,
politique de confidentialité présente, pas de collecte de données d'enfants. L'appli coche tout.

---

## Mettre en ligne la politique de confidentialité

Google exige une **adresse web publique** (pas un PDF). Remplacer d'abord `CONTACT_EMAIL` dans
`privacy-policy.html` par l'adresse de contact, puis au choix :

- **Google Sites** (le plus simple, gratuit) : créer un site, coller le texte de la page, publier.
- **GitHub Pages** : créer un dépôt public, y déposer le fichier sous le nom `index.html`, activer Pages.
- **Netlify Drop** (<https://app.netlify.com/drop>) : glisser-déposer le fichier, l'adresse est donnée tout de suite.

---

## Ordre conseillé dans la Play Console

1. Créer l'appli : nom « Dojo des Tables », langue par défaut Français (France), *Appli*, *Gratuite*.
2. Remplir *Contenu de l'appli* (tableau ci-dessus) et la *Fiche principale*.
3. *Tester et publier › Tests › Test fermé* : créer une version avec `dojo-des-tables.aab`, accepter
   « Play App Signing », ajouter la liste des testeurs (adresses Gmail).
4. Attendre 14 jours avec au moins 12 testeurs inscrits (compte personnel récent), puis demander l'accès
   à la production.
