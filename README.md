# Chasdishe Daily Widjet

Un widget iPhone pour commencer chaque journée avec un peu de 'hassidout : la date hébraïque, la paracha de la semaine, les zmanim du moment, le prochain jour Chabad et un **פתגם** (pitgam, une parole des Rabbis de Loubavitch) du jour.

Ce dépôt contient le script du widget, les images des pitgamim et les données du calendrier.

## Aperçu

**Le grand widget, sur l'iPhone 12** : la date, la paracha, les zmanim en gros, le compte à rebours, puis le pitgam du jour en texte, une section par partie (page 3 : 3 parties, page 28 : 2 parties, page 420 : un seul texte) :

<img src="captures/apercu-pitgamim-iphone12.png" width="900">

**La même page sur les 5 tailles d'iPhone**, de l'iPhone SE au Pro Max :

<img src="captures/apercu-pitgamim-5-tailles.png" width="900">

**En touchant le pitgam : la vue en grand**, où l'on glisse d'une partie à l'autre :

<img src="captures/apercu-vue-en-grand.png" width="900">

**Le widget moyen** : les infos à gauche, à droite une partie du pitgam (celle de l'heure), à la plus grande taille où elle tient :

<img src="captures/apercu-widget-moyen.png" width="700">

## Ce que montre le widget (grande taille)

De haut en bas :

1. **Première ligne :** la date hébraïque (« 13 Tevet 5787 »), puis le jour et la date en hébreu (« יום רביעי, י״ג טבת ה׳תשפ״ז »), et la ville à droite, avec une épingle.
2. **En dessous, deux colonnes :**
   - **à gauche :** la paracha de la semaine en gros (« Vayechi »), puis son nom en hébreu, « פרשת ויחי », écrit en Ksav Chabad ;
   - **à droite :** les prochains zmanim en gros (16 points), avec leur nom complet comme sur chabad.org (« Chatzot HaLailah », « Alot Hashachar »…) et l'heure : 3 quand le pitgam du jour est court, sinon 2.
3. **Le compte à rebours :** le prochain jour Chabad, avec une pastille « J-6 · 19 Tevet » et le nom du jour en français.
4. **Le pitgam du jour** (voir plus bas), en vrai texte, sur toute la place qui reste. Le toucher l'ouvre en grand.

Le pitgam est écrit en entier quand il tient en 11,5 points ou plus ; sinon le widget en montre au moins 85 %, à la plus grande taille possible (9 points au minimum), et le toucher l'ouvre en entier. Les autres textes font au moins 11 points, comme le demande le guide Apple des widgets.

En taille moyenne : la pastille du jour Chabad, la date, Paris, la paracha et 2 zmanim à gauche ; à droite, une partie du pitgam en texte (celle de l'heure), en entier quand elle tient en 10 points ou plus. 

## Tous les zmanim de chabad.org

**Touche « Tous les horaires › »** sous les zmanim du grand widget (ou la ligne de la paracha et des zmanim, ou les zmanim du widget moyen), ou choisis **« 🕰 Tous les zmanim du jour »** dans le menu qui s'ouvre quand tu lances le script dans Scriptable : une carte s'ouvre avec tous les zmanim du jour de chabad.org, dans l'ordre du site (aube, talit et tefilines, lever du soleil, Chéma, Cha'harit… jusqu'à minuit, avec l'allumage des bougies, la fin du Chabbat ou d'un jeûne les jours où il y en a, et l'heure proportionnelle). Chaque zman a son nom en français, et celui de chabad.org dessous. Ceux déjà passés sont en gris, le prochain est mis en avant avec le temps qu'il reste. Pour changer de jour : **‹ ›** (veille, lendemain), **Aujourd'hui**, ou **📅 Date**, qui ouvre le calendrier de l'iPhone pour choisir n'importe quel jour. Si chabad.org ne donne pas d'horaires pour une date, la carte le dit. « Voir ce jour sur chabad.org » ouvre la page du site pour le jour choisi.

**La liste s'ouvre tout de suite :** le widget garde sur l'iPhone les zmanim de chaque jour qu'il charge, et prépare à l'avance les 2 semaines qui viennent. Il le fait doucement, pour que chabad.org ne le prenne pas pour un robot : une demande à la fois, avec une pause, 4 jours au plus par rafraîchissement ; les jours suivants viennent aux rafraîchissements d'après. Une page de vérification anti-robot n'est jamais gardée à la place des horaires. La carte s'affiche donc sans attendre ; pour un jour pas encore préparé, elle montre « Chargement… ». « Voir ce jour sur chabad.org » s'ouvre dans Safari, où la vérification du site passe normalement.

En haut, **« 📍 Ma position »** et **« Paris »** changent le lieu sur place : la liste se refait aussitôt, et le widget prend le même lieu.

<img src="captures/apercu-tous-les-zmanim.png" width="600">

## Changer de lieu (📍 ma position)

Les zmanim viennent de chabad.org, pour Paris par défaut. Pour avoir ceux de l'endroit où tu es :

1. **Touche « 📍 Paris »** en haut du widget, ou lance le script « Zmanim Paris » dans l'app Scriptable : un menu s'ouvre.
2. **Choisis « 📍 Utiliser ma position ».** La première fois, l'iPhone demande « Autoriser Scriptable à utiliser votre position ? » : réponds « Lorsque l'app est active ».
   Si rien ne se passe ou si la position n'arrive pas (au bout de 20 secondes, le script le dit) : Réglages › Scriptable › Position › « Lorsque l'app est active », et active « Position exacte ».
3. Le script prend ta latitude, ta longitude, le nom de ta ville et ton fuseau horaire, les envoie à chabad.org (comme « Use Coordinates » sur le site), vérifie que chabad.org renvoie bien des horaires, puis **garde ce lieu en mémoire**.
4. Le widget affiche alors les zmanim de chabad.org pour ce lieu, avec le nom de ta ville à la place de « Paris ». Le lieu ne change plus tout seul : pour en changer, refais « Utiliser ma position ». **« Revenir à Paris »** remet Paris.

L'adresse utilisée est celle du flux de chabad.org, avec les coordonnées : `zmanim.xml?locationId=394&locationType=3&coords=LAT%2CLNG&tzname=Europe%2FParis&n=NOM&tdate=…`.

## Le pitgam du jour en texte

Les 550 pages du livre « פתגמים » sont en texte (`calendrier/pitgamim-texte.json`). Le widget écrit le pitgam en vrai texte (l'image de la page reste dans `hebreu/`, pour le lien « Voir la page du livre ») :

- **1 partie, ou un seul texte sans lettre :** il est écrit seul, sur toute la largeur, aussi grand que la place le permet.
- **2 à 4 parties :** toutes s'affichent en même temps, **une section par partie**, séparées par un trait fin. La lettre (א., ב., ג.) est en bleu à droite.
- **5 ou 6 parties :** une partie à la fois, avec une colonne de boutons ronds א ב ג ד ה ו à droite. Le bouton touché garde sa partie affichée (6 heures) ; sinon la partie change avec l'heure.
- **La source** (par exemple « (ספה״ש תרצ״ז עמ׳ 212) ») est écrite sous sa partie, à la fin de la ligne, bien plus petite que le texte, comme dans le livre. Une partie sans source n'en a pas.
- **La taille :** le pitgam est écrit en entier s'il tient en 11,5 points ou plus ; sinon le widget en montre au moins 85 %, à la plus grande taille possible (9 points au minimum). La fin est alors remplacée par « … », et le toucher ouvre tout. Les parties courtes restent toujours entières.
- **Les corrections :** l'iPhone relit le fichier des textes chaque jour ; une page corrigée sur GitHub s'affiche corrigée dès le lendemain.
- **La vue en grand** (en touchant le pitgam) montre chaque partie en entier, une par écran : on glisse du doigt pour passer à la suivante (la première à droite, comme un livre en hébreu). Les points en bas montrent où l'on est. Elle s'adapte de l'iPhone SE à l'iPad.

### La police Heilig

Le texte des pitgamim est écrit en **Heilig** (OT Heilig, de Levi Chyrek, OTZAR Fonts, https://fonts.otzar.io/font/heilig), le caractère des Likoutei Si'hot. Sa licence permet de l'installer sur 3 appareils au plus, mais pas de diffuser le fichier : **la police n'est donc pas dans ce dépôt**, chacun met la sienne sur son iPhone.

1. **Pour le widget :** installe le fichier `OT Heilig.otf` sur l'iPhone avec une app d'installation de polices (par exemple Fontcase ou iFont).
2. **Pour la vue en grand :** copie le même fichier, nommé exactement `OT Heilig.otf`, dans iCloud Drive › Scriptable (ou Sur mon iPhone › Scriptable).

Sans Heilig, mets `PIT_CHOICE = "frank"` en haut du script pour la police libre **Frank Ruhl Libre** (dans `polices/`, licence SIL OFL), ou `PIT_CHOICE = ""` pour la police normale de l'iPhone.

### Tailles et tests

Toutes les tailles sont calculées pour l'écran de l'iPhone : le texte des pitgamim fait entre 9 et 18 points (13 en général), et la largeur de chaque lettre de la police (Heilig ou Frank Ruhl Libre) est relevée dans le script, pour savoir combien de lignes prend un texte.

Le script a été testé dans un simulateur qui reproduit Scriptable et mesure chaque texte :
- les 795 parties des 550 pages, sur les 5 tailles d'iPhone (largeurs 320, 375, 390, 414 et 430 points) ;
- les 61 noms de paracha, doubles compris ;
- chaque jour du 20 décembre 2026 au 31 décembre 2028, avec la vraie date hébraïque, la vraie paracha, le vrai jour Chabad et la vraie page du jour ;
- le widget moyen, avec les 550 pages, sur les 5 tailles d'iPhone.

Résultat : aucun texte qui déborde. Sur l'iPhone 12, 408 pages sur 550 s'affichent en entier et 539 montrent au moins 85 % du texte.

## Les nouveautés

- **Jour Chabad avec compte à rebours (« J-6 »).** Les 41 jours de la liste « All Chabad days » de [berel.me/ourdays](https://berel.me/ourdays/), du 19 Tevet 5787 au 5 Tevet 5788, plus l'année Hakhel 5790. Les noms sont traduits en français. La pastille affiche « J-x », puis « Demain » et « Aujourd'hui ».
- **Shiourim du Hayom Yom.** Relevés dans les 385 PDF « Année de 13 mois (Adar I et Adar II) » : seulement la partie שיעורים (חומש, תהלים, תניא), en texte hébreu. Les 383 jours sont dans `calendrier/`.
- **חומש de l'année en cours.** Les PDF suivent le calendrier d'une ancienne année : leur montée du חומש ne tombe pas le même jour de la semaine. Le widget écrit donc le חומש lui-même : la paracha de la semaine (hebcal.com) et la montée selon le jour.

  | Jour | | Montée du חומש |
  |---|---|---|
  | Dimanche | יום ראשון | פרשה ראשונה |
  | Lundi | יום שני | שני |
  | Mardi | יום שלישי | שלישי |
  | Mercredi | יום רביעי | רביעי |
  | Jeudi | יום חמישי | חמישי |
  | Vendredi | יום שישי | שישי |
  | Chabbat | שבת | שביעי |

  Les תהלים et le תניא restent ceux du Hayom Yom, selon la date hébraïque. Les semaines sans paracha (fêtes), le widget garde le texte du Hayom Yom.
- **Le jour commence à la chkia.** Après la chkia de Paris, tout passe au jour hébreu suivant : la date, le jour de la semaine, la paracha, les shiourim et le compte à rebours. Mardi soir, c'est déjà mercredi (יום רביעי).
- **Adar.** Une année de 13 mois, le widget prend Adar I ou Adar II selon le mois. Une année simple, « Adar » prend les textes d'Adar II (celui de Pourim). Le 30 'Hechvan reprend le 29 ; le 30 Kislev n'a pas de shiourim.
- **Nouvelle mise en page, sans espace vide.** Elle s'adapte à la forme de la page du jour (voir plus haut). La ville est en haut à droite. Le prochain jour Chabad est sous la paracha. Les zmanim ont leur nom en entier, avec l'heure dans une colonne réservée, jamais coupée. Les shiourim sont écrits en entier, sur 2 lignes si besoin. La page de pitgamim gagne de la hauteur.
- **Responsive.** Les polices, les colonnes et la page sont calculées d'après la taille du widget de chaque iPhone, du SE au Pro Max.
- **Une page au hasard pour chacun.** Chaque iPhone tire son propre ordre des 550 pages au premier lancement : deux personnes n'ont pas la même page le même jour. Une page reste la même toute la journée, et aucune ne revient avant que les 550 soient passées.

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `scriptable/Zmanim-Paris.js` | le script du widget pour l'app Scriptable |
| `hebreu/` | 550 pages de pitgamim, `001.png` à `550.png` |
| `calendrier/jours-chabad.json` et `.txt` | les jours Chabad à venir, avec la date et le nom en français |
| `calendrier/hayom-yom-shiourim.json` et `.txt` | les shiourim du Hayom Yom pour une année de 13 mois (383 jours) |
| `calendrier/pitgamim-texte.json` | le texte des pages 1 à 150 de « פתגמים » : pour chaque page, ses parties (lettre, texte, source) |
| `paracha-ksav/` | le titre « פרשת … » de chaque paracha en Ksav Chabad (61 images) |
| `polices/` | la police Frank Ruhl Libre (Regular et Bold) et sa licence OFL |
| `captures/` | aperçus et captures du widget |

Les pages viennent du PDF « פתגמים » : une image par page, fond blanc, cadre décoratif retiré, recadrée au plus près du texte.

## D'où viennent les données

- **Date hébraïque et zmanim** : flux RSS de chabad.org pour Paris.
- **Paracha de la semaine** : hebcal.com.
- **Shiourim** : `calendrier/hayom-yom-shiourim.json`. Le widget garde le fichier sur l'iPhone et ne le recharge qu'une fois par semaine : il marche aussi sans réseau.
- **Jours Chabad** : inclus dans le script.
- **Texte des pitgamim** : `calendrier/pitgamim-texte.json`, gardé sur l'iPhone, relu au plus une fois par semaine.
- **Pitgamim en image** : les images du dossier `hebreu/`, par exemple
  `https://cdn.jsdelivr.net/gh/ChassidisheBeheyme/Chasdishe-Daily-Widjet@main/hebreu/001.png`

## Police Ksav Chabad

Le titre « פרשת … » est écrit avec la police **Ksav Chabad** de Levi Chyrek (OTZAR Fonts, https://fonts.otzar.io/font/ksavchabad). Sa licence permet de l'utiliser dans des images fixes, mais pas de diffuser ni de modifier le fichier de la police : le dépôt contient donc seulement les images des titres, pas la police.

Dans cette police, le פ est plus grand que les autres lettres et descend sous la ligne. Pour les titres, il est dessiné plus petit, aligné sur les autres lettres. Toutes les paracha ont la même taille de lettres ; seuls les noms trop longs pour la colonne sont un peu réduits.

## Installer le widget

Le widget fonctionne avec l'app gratuite **Scriptable** sur iPhone. On peut aussi le lancer depuis l'app **Raccourcis**.

### 1. Installer Scriptable
Télécharge **Scriptable** depuis l'App Store (gratuit).

### 2. Copier le script
1. Sur ton iPhone, ouvre le script en texte brut :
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
2. Choisis **Scriptable**, en taille **Grande** (ou **Moyenne**), puis touche **Ajouter le widget**.
3. Fais un appui long sur le widget et touche **Modifier le widget**.
4. **Script** : choisis **Zmanim Paris**.
5. **Lors d'une interaction** : choisis **Ouvrir l'URL**. Toucher le widget ouvre alors la page du jour en grand, pour zoomer.

### 5. Le lancer depuis Raccourcis (facultatif)
1. Ouvre **Raccourcis** et touche **+**.
2. Ajoute l'action **Exécuter le script** (Scriptable) et choisis **Zmanim Paris**.

### Mettre à jour le script
Quand le script change ici (attends 5 minutes après une mise à jour : GitHub met un peu de temps à servir la nouvelle version) :
1. Rouvre le lien de l'étape 2 et copie tout le texte.
2. Dans Scriptable, ouvre **Zmanim Paris**, sélectionne tout le texte et colle le nouveau à la place.
3. Touche **Terminé**. Le widget se met à jour à son prochain rafraîchissement.

Si la page affiche encore l'ancienne version, attends une minute et recharge-la.

## Ajouter ou remplacer des pages

Garde des noms à 3 chiffres (`551.png`, `552.png`…) dans le dossier `hebreu/`. Si le nombre de pages change, il faut aussi mettre à jour le nombre de pages dans le script (`PAGE_COUNT`).
