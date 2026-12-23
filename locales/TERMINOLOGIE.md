# Terminologie du Tracker

Le [relevé horodaté](VIDEOS.md) remplace les premières propositions. Il distingue les textes lus dans le jeu, les confirmations de Christopher et les descriptions de l’application. Il contient la seule liste de vérifications restantes.

Les identifiants des héros, les grades UR, SSR et SR, EW et les repères de saison restent inchangés.

## Contrôle des traductions

Les 236 clés signalées le 1er passage comprennent 231 textes traduits par langue, trois codes de rareté (`UR`, `SSR`, `SR`), le libellé hérité `Ultimate Overlord` (anomalie documentée séparément) et le domaine `lastwargame.online`. Ces cinq derniers restent identiques. Les noms de héros et de sources cités dans les phrases sont conservés.

Le contrôle supplémentaire des exemples d’import couvre aussi le singulier et le pluriel du titre, la consigne et la commande d’agrandissement, le titre du mur et l’avertissement sur le dernier portrait. Les unités de durée du drone sont localisées. Le test de parcours vérifie les appels à `tr` sur un profil synthétique. Il ne garantit pas la couverture de toutes les combinaisons de comptes, d’objectifs ou de messages d’erreur.

Depuis la racine, exécuter `node test-i18n.cjs`, `node test-sw.cjs`, `python test-i18n-browser.py` et `python test-i18n-update.py ../baseline`. Le dernier test attend une copie de V1.16.1 dans `../baseline` au commit `77b7fee`. Les tests Python utilisent Chromium avec Playwright et acceptent la variable `CHROMIUM_PATH`.
