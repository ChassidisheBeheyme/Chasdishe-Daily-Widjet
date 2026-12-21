# Chasdishe Daily Widjet

Un widget iPhone (écran d'accueil et écran verrouillé) pour commencer chaque journée avec un peu de 'hassidout : la date hébraïque, la paracha de la semaine, les zmanim du moment et un **פתגם** (pitgam, une parole des Rabbis de Loubavitch) du jour.

Ce dépôt contient les images des pitgamim. Le widget lit chaque jour la page du jour ici.

## Le projet

- **Pour qui :** pour avoir sous les yeux, sans ouvrir d'application, l'essentiel de la journée juive à Paris.
- **Ce qu'il montre :**
  - en haut à gauche, la date hébraïque (par exemple « 11 Tevet 5787 ») et la ville ;
  - la paracha de la semaine en gros, du dimanche au samedi (par exemple « Vayechi ») ;
  - les deux prochains zmanim (Ḥatsot, Minḥa Guedola, Chkia…), qui changent au fil de la journée ;
  - la page de pitgamim du jour : à droite en taille Medium, en grand sous l'en-tête en taille Large.
- **Toucher la page** l'ouvre en grand, seule, pour la lire et zoomer.
- **Une page par jour, au hasard :** 550 pages, sans répétition pendant environ un an et demi.

Les pitgamim sont rangés dans le dossier `hebreu/`.

## Contenu

| Dossier | Contenu |
|---|---|
| `hebreu/` | 550 pages, `001.png` à `550.png`, une page par jour |

Les pages viennent du PDF « פתגמים » : une image par page, fond blanc, cadre décoratif retiré.

## Utilisation par le widget

- Chaque jour, le widget tire une page au hasard parmi les 550. Elle reste la même toute la journée, et aucune page ne revient avant que les 550 aient été montrées.
- Adresse d'une page :
  `https://cdn.jsdelivr.net/gh/ChassidisheBeheyme/Chasdishe-Daily-Widjet@main/hebreu/001.png`
- Toucher la page dans le widget ouvre cette image seule, qu'on peut agrandir pour la lire.

## Le widget

- Date hébraïque et zmanim (liste par défaut) : flux RSS de chabad.org pour Paris.
- Paracha de la semaine : hebcal.com.
- Les deux prochains zmanim changent au fil de la journée.

## Ajouter ou remplacer des pages

Garde des noms à 3 chiffres (`551.png`, `552.png`…) dans le même dossier. Si le nombre de pages change, il faut aussi mettre à jour le nombre de pages dans le widget (`PAGE_COUNT`).
