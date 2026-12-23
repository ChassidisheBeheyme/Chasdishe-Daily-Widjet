# Tests du widget

Un simulateur qui fait tourner le vrai script Scriptable (`scriptable/Zmanim-Paris.js`) avec de fausses API, dessine le widget dans un navigateur (Playwright) et mesure chaque texte : rien ne doit déborder ni être coupé sans le vouloir.

À lancer depuis la racine du dépôt (Node et Python avec Playwright) :

- `python3 tests/stress.py` : chaque partie des 550 pages de texte, sur les 5 tailles d'iPhone ;
- `python3 tests/stress2.py` : chaque page, avec la partie affichée par défaut ;
- `python3 tests/stress3.py` : les 61 noms de paracha ;
- `python3 tests/stress_medium.py` : le widget moyen, avec les 550 pages ;
- `node tests/harness.mjs '{"zmanim":1}'` : la page « tous les zmanim » (le HTML de la carte) ;
- `node tests/test_cache_zmanim.mjs '{"twoRuns":1}'` : un rafraîchissement du widget prépare les zmanim, puis la liste s'ouvre sans rien charger ;
- `node tests/test_lieu.mjs '{"choice":1}'` : le menu (0 = « Tous les zmanim du jour », 1 = « 📍 Utiliser ma position », position simulée à Lyon ; 2 = « Revenir à Paris » quand un lieu est enregistré) ;
- `python3 tests/run.py '[{"name":"Page 28","opt":{"page":28}}]' capture.png "Titre"` : une capture d'une page sur les 5 tailles ;
- `python3 tests/stress_year.py` : chaque jour du 20/12/2026 au 31/12/2028 (vraie date hébraïque, paracha, jour Chabad, page du jour ; données dans `year.json`, calculées avec pyluach).
- La police Heilig n'est pas dans le dépôt : pour les tests, mets ta copie dans `polices-locales/OT Heilig.otf` (ce dossier est ignoré par git).
