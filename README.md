# Chasdishe Daily Widjet

Un widget iPhone pour commencer chaque journée avec un peu de 'hassidout : la date hébraïque, la paracha de la semaine, les zmanim du moment, les shiourim du jour, le prochain jour Chabad et un **פתגם** (pitgam, une parole des Rabbis de Loubavitch) du jour.

Ce dépôt contient le script du widget, les images des pitgamim et les données du calendrier.

## Aperçu

**Grande taille, sur iPhone 12** (mardi soir après la chkia : on est déjà mercredi, יום רביעי, avec une page courte) :

<img src="captures/apercu-grand-iphone12.png" width="360">

**La mise en page s'adapte à la page du jour** : les pages n'ont pas toutes la même forme (certaines courtes et larges, d'autres hautes).

<img src="captures/apercu-formes-de-page.png" width="900">

**Le même widget sur trois tailles d'iPhone** : tout s'adapte aussi à l'écran.

<img src="captures/apercu-grand-3-tailles.png" width="900">

## Ce que montre le widget (grande taille)

De haut en bas :

1. **Première ligne :** la date hébraïque (« 13 Tevet 5787 »), puis le jour et la date en hébreu (« יום רביעי, י״ג טבת ה׳תשפ״ז »), et la ville à droite, avec une épingle.
2. **En dessous, deux colonnes :**
   - **à gauche :** la paracha de la semaine en gros (« Vayechi »), puis son nom en hébreu, « פרשת ויחי », écrit en Ksav Chabad ;
   - **à droite :** les prochains zmanim, avec leur nom complet comme sur chabad.org (« Chatzot HaLailah », « Alot Hashachar »…) et l'heure.
3. **Une carte gris clair, en deux parties :**
   - **à gauche :** le prochain jour Chabad, avec une pastille « J-6 · 19 Tevet » et le nom du jour en français ;
   - **à droite :** les shiourim du jour du Hayom Yom, alignés à droite comme l'hébreu : le nom en bleu (חומש, תהלים, תניא) et le texte en entier.
4. **La page de pitgamim du jour.** **La toucher** l'ouvre en grand, seule, pour la lire et zoomer.

**La mise en page suit la forme de la page du jour, sans jamais modifier l'image :**
- **page courte et large :** il reste de la place, alors le widget affiche 4 ou 5 zmanim et met les shiourim en plus grand, sur un fond arrondi, sur toute la largeur ;
- **page haute :** le widget reste compact (3 zmanim) pour laisser le plus de hauteur à la page. La page est un peu élargie (25 % au plus, le texte reste lisible), sur un fond dégradé bleu-violet.

Tous les textes font au moins 11 points, comme le demande le guide Apple des widgets.

En taille moyenne : la pastille du jour Chabad, la date, Paris, la paracha et 2 zmanim à gauche, la page à droite. Les shiourim ne s'affichent qu'en grande taille.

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
| `paracha-ksav/` | le titre « פרשת … » de chaque paracha en Ksav Chabad (61 images) |
| `captures/` | aperçus et captures du widget |

Les pages viennent du PDF « פתגמים » : une image par page, fond blanc, cadre décoratif retiré, recadrée au plus près du texte.

## D'où viennent les données

- **Date hébraïque et zmanim** : flux RSS de chabad.org pour Paris.
- **Paracha de la semaine** : hebcal.com.
- **Shiourim** : `calendrier/hayom-yom-shiourim.json`. Le widget garde le fichier sur l'iPhone et ne le recharge qu'une fois par semaine : il marche aussi sans réseau.
- **Jours Chabad** : inclus dans le script.
- **Pitgamim** : les images du dossier `hebreu/`, par exemple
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
