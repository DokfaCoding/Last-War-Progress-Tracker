# Préparation Pages hors ligne

Exécuter `python package_pages.py /chemin/vers/un-dossier-inexistant` depuis ce dépôt. Le script ne publie rien. Il copie uniquement les fichiers énumérés et vérifie les empreintes CSP des scripts intégrés. Après modification volontaire de ces scripts, relire le diff, exécuter `python package_pages.py --refresh-csp`, vérifier les nouvelles empreintes et tester avant livraison. Ne pas reformater le HTML ensuite. Les styles intégrés restent nécessaires.

## Publication ultérieure sous autorisation distincte

Le déploiement Pages actuel sert la racine du dépôt. Fusionner ces fichiers ne sélectionne pas automatiquement le dossier filtré. Après accord, configurer Pages sur GitHub Actions, produire le dossier dans RUNNER_TEMP et téléverser uniquement son contenu à la racine de l’artefact avec les actions Pages officielles épinglées. Restreindre le déclenchement à main, séparer compilation en lecture seule et déploiement avec pages:write et id-token:write dans github-pages. Contrôler sources, règles de branche, approbations, collaborateurs, applications, clés de déploiement et jetons d’automatisation. Aucun workflow de publication fourni ni activé ici.

Vérifier les deux chemins publics, le périmètre du worker, les empreintes des index et l’absence des fichiers de test et de développement dans l’artefact. Un fichier exclu de Pages reste lisible dans un dépôt public. Recharger en ligne et fermer les anciens onglets. Ne jamais vider les données du site. En cas de régression, restaurer ensemble les fichiers et le worker précédents après export JSON. Les anciennes installations hors ligne ne sont pas mises à jour à distance.

Les deux chemins partagent l’origine. Ni les noms de caches, ni les CSP des documents ne cloisonnent localStorage, IndexedDB et Cache Storage. Ne pas ouvrir le pilote de comptes sur cette origine avant validation de toutes les publications. Les essais ne couvrent ni tous les navigateurs ni les accès historiques.

## Tracker

Conserver la version 5.1.1 des ressources OCR également pour /Rain-VS/heroes/. Publier le dossier filtré avec profils désactivés. Le paquet inclut les modules attendus par le cache, sans SQL ni fixture ni design-preview. Les contributions facultatives ont conservé leur destination et leurs conditions habituelles. Les images de ressources distantes autorisées restent tributaires de leurs hébergeurs. Les essais hors ligne utilisent des données fictives.

La configuration de test de comptes ne fait pas partie des paramètres Pages. Le guide PROFILES-RC.md reste applicable. L’autorisation de publication et celle d’activation des comptes sont distinctes.
