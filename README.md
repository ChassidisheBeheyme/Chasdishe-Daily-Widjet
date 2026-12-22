# Chasdishe Daily Widjet

Un widget iPhone (écran d'accueil et écran verrouillé) pour commencer chaque journée avec un peu de 'hassidout : la date hébraïque, la paracha de la semaine, les zmanim du moment et un **פתגם** (pitgam, une parole des Rabbis de Loubavitch) du jour.

Ce dépôt contient les images des pitgamim. Le widget lit chaque jour la page du jour ici.

## Aperçu

| Taille moyenne | Grande taille |
|---|---|
| <img src="captures/widget-moyen.png" width="300"> | <img src="captures/widget-grand.png" width="300"> |

## Le projet

- **Pour qui :** pour avoir sous les yeux, sans ouvrir d'application, l'essentiel de la journée juive à Paris.
- **Ce qu'il montre :**
  - en haut à gauche, la date hébraïque (par exemple « 11 Tevet 5787 ») et la ville ;
  - la paracha de la semaine en gros, du dimanche au samedi (par exemple « Vayechi ») ;
  - juste en dessous, les shiourim du jour du Hayom Yom en hébreu (חומש, תהלים, תניא), en taille Large ;
  - les deux prochains zmanim (Ḥatsot, Minḥa Guedola, Chkia…), qui changent au fil de la journée ;
  - en haut à gauche, le prochain jour Chabad avec son compte à rebours : une pastille bleue « J-10 · 24 Tevet », puis le nom du jour en français ;
  - la page de pitgamim du jour : à droite en taille Medium, en grand sous l'en-tête en taille Large.
- **Toucher la page** l'ouvre en grand, seule, pour la lire et zoomer.
- **Une page par jour, au hasard :** 550 pages, sans répétition pendant environ un an et demi.

Les pitgamim sont rangés dans le dossier `hebreu/`.

## Contenu

| Dossier | Contenu |
|---|---|
| `hebreu/` | 550 pages, `001.png` à `550.png`, une page par jour |
| `scriptable/Zmanim-Paris.js` | le script du widget pour l'app Scriptable |
| `calendrier/` | les jours Chabad à venir (`jours-chabad.*`) et les shiourim du Hayom Yom pour une année de 13 mois (`hayom-yom-shiourim.*`) |
| `captures/` | captures d'écran du widget |

Les pages viennent du PDF « פתגמים » : une image par page, fond blanc, cadre décoratif retiré, recadrée au plus près du texte.

## Utilisation par le widget

- Chaque jour, le widget tire une page au hasard parmi les 550. Elle reste la même toute la journée, et aucune page ne revient avant que les 550 aient été montrées. Chaque iPhone a son propre tirage : deux personnes qui installent le widget ne voient pas la même page le même jour.
- Adresse d'une page :
  `https://cdn.jsdelivr.net/gh/ChassidisheBeheyme/Chasdishe-Daily-Widjet@main/hebreu/001.png`
- Toucher la page dans le widget ouvre cette image seule, qu'on peut agrandir pour la lire.

## Le widget

- Date hébraïque et zmanim (liste par défaut) : flux RSS de chabad.org pour Paris.
- Paracha de la semaine : hebcal.com.
- Shiourim du Hayom Yom : relevés dans les PDF « Année de 13 mois (Adar I et Adar II) », 383 jours. Le widget lit `calendrier/hayom-yom-shiourim.json`, le garde sur l'iPhone et ne le recharge qu'une fois par semaine. En année de 13 mois, il prend Adar I ou Adar II selon le mois ; en année simple, « Adar » prend les textes d'Adar II (celui de Pourim). Le 30 'Hechvan reprend le 29 ; le 30 Kislev n'a pas d'entrée.
- Jours Chabad : relevés sur berel.me/ourdays (« All Chabad days »), du 19 Tevet 5787 au 5 Tevet 5788, plus l'année Hakhel 5790. Le jour commence la veille au soir, à la chkia de Paris.
- Les deux prochains zmanim changent au fil de la journée.

## Installer le widget avec Scriptable

Le widget fonctionne avec l'app gratuite **Scriptable** sur iPhone. On peut aussi le lancer depuis l'app **Raccourcis**.

### 1. Installer Scriptable
Télécharge **Scriptable** depuis l'App Store (gratuit).

### 2. Copier le script
1. Sur ton iPhone, ouvre le script en version texte brut :
   https://raw.githubusercontent.com/ChassidisheBeheyme/Chasdishe-Daily-Widjet/main/scriptable/Zmanim-Paris.js
2. Fais un appui long sur le texte, puis **Tout sélectionner** et **Copier**.

### 3. Créer le script dans Scriptable
1. Ouvre **Scriptable** et touche **+** en haut à droite.
2. Colle le texte.
3. Touche le titre en haut et renomme-le **Zmanim Paris**.
4. Touche **Terminé**.
5. Touche ▶ en bas pour voir un aperçu.

### 4. Ajouter le widget sur l'écran d'accueil
1. Fais un appui long sur un espace vide de l'écran d'accueil, puis touche **Modifier** et **Ajouter un widget**.
2. Choisis **Scriptable**, en taille **Moyenne** ou **Grande**, puis touche **Ajouter le widget**.
3. Fais un appui long sur le widget et touche **Modifier le widget**.
4. **Script** : choisis **Zmanim Paris**.
5. **Lors d'une interaction** : choisis **Ouvrir l'URL**. Toucher le widget ouvre alors la page du jour en grand, pour zoomer.

### 5. Le lancer depuis Raccourcis (facultatif)
1. Ouvre **Raccourcis** et touche **+**.
2. Ajoute l'action **Exécuter le script** (Scriptable) et choisis **Zmanim Paris**.

### Mettre à jour le script
Quand le script change ici, recopie-le (étape 2) et remplace tout le texte du script dans Scriptable.

### Ce que fait le script
- Grande taille : date hébraïque, Paris, paracha et 3 prochains zmanim (en toutes lettres) en haut, une ligne pour le prochain jour Chabad, puis la page du jour aussi grande que possible.
- Taille moyenne : les infos à gauche, la page à droite sur toute la hauteur.
- La taille de la page s'adapte à ton modèle d'iPhone et à la forme de chaque page.
- Le widget se met à jour à chaque nouveau zman.

## Ajouter ou remplacer des pages

Garde des noms à 3 chiffres (`551.png`, `552.png`…) dans le même dossier. Si le nombre de pages change, il faut aussi mettre à jour le nombre de pages dans le widget (`PAGE_COUNT`).
