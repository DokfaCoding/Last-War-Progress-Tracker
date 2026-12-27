# Préparation Pages hors ligne

Exécuter `python package_pages.py /chemin/vers/un-dossier-inexistant` depuis ce dépôt. Le script ne publie rien. Il copie uniquement les fichiers énumérés et vérifie les empreintes CSP des scripts intégrés. Après modification volontaire de ces scripts, relire le diff, exécuter `python package_pages.py --refresh-csp`, vérifier les nouvelles empreintes et tester avant livraison. Ne pas reformater le HTML ensuite. Les styles intégrés restent nécessaires.

## Publication ultérieure sous autorisation distincte

Le déploiement Pages actuel sert la racine du dépôt. Fusionner ces fichiers ne sélectionne pas automatiquement le dossier filtré. Après accord, configurer Pages sur GitHub Actions, produire le dossier dans RUNNER_TEMP et téléverser uniquement son contenu à la racine de l’artefact avec les actions Pages officielles épinglées. Restreindre le déclenchement à main, séparer compilation en lecture seule et déploiement avec pages:write et id-token:write dans github-pages. Contrôler sources, règles de branche, approbations, collaborateurs, applications, clés de déploiement et jetons d’automatisation. La PR contient le workflow filtré, verrouillé par défaut.

Vérifier les deux chemins publics, le périmètre du worker, les empreintes des index et l’absence des fichiers de test et de développement dans l’artefact. Un fichier exclu de Pages reste lisible dans un dépôt public. Recharger en ligne et fermer les anciens onglets. Ne jamais vider les données du site. En cas de régression, restaurer ensemble les fichiers et le worker précédents après export JSON. Les anciennes installations hors ligne ne sont pas mises à jour à distance.

Les deux chemins partagent l’origine. Ni les noms de caches, ni les CSP des documents ne cloisonnent localStorage, IndexedDB et Cache Storage. Ne pas ouvrir le pilote de comptes sur cette origine avant validation de toutes les publications. Les essais ne couvrent ni tous les navigateurs ni les accès historiques.

## Tracker

Conserver la version 5.1.1 des ressources OCR également pour /Rain-VS/heroes/. Publier le dossier filtré avec profils désactivés. Le paquet inclut les modules attendus par le cache, sans SQL ni fixture ni design-preview. Les contributions facultatives ont conservé leur destination et leurs conditions habituelles. Les images de ressources distantes autorisées restent tributaires de leurs hébergeurs. Les essais hors ligne utilisent des données fictives.

La configuration de test de comptes ne fait pas partie des paramètres Pages. Le guide PROFILES-RC.md reste applicable. L’autorisation de publication et celle d’activation des comptes sont distinctes.

## Workflow filtré prêt pour la bascule

La copie active dans .github/workflows est identique à `ops/filtered-pages.yml.example`. Aucun déclenchement manuel, par PR, par tag ou depuis une branche de travail. Il exige un push main du dépôt public exact, la variable de dépôt FILTERED_PAGES valant approved et l’environnement github-pages. Il contrôle la tête publique juste avant le déploiement. Cette vérification réduit le risque de rejeu d’un ancien build sans éliminer une course avec une publication simultanée. Geler les autres changements pendant la bascule.

Les SHA correspondent aux tags officiels actions/checkout v7.0.1, actions/upload-pages-artifact v5.0.1 et actions/deploy-pages v5.0.1. L’action composite d’envoi référence actions/upload-artifact v7.0.1 au SHA 043fb46d1a93c77aae656e7c1c64a875d1fc6a0a. Vérifier ces références avant toute mise à niveau. Le build n’a que contents:read. Le déploiement n’extrait aucun dépôt et reçoit uniquement pages:write et id-token:write. Runner standard Ubuntu sur dépôt public, conservation un jour, aucun service payant requis. Vérifier les quotas et le blocage des dépenses avant activation.

### Contrôles du propriétaire sur chacun des deux dépôts

1. Settings → Collaborators et invitations en attente, puis Deploy keys, Webhooks, Integrations → GitHub Apps. Vérifier toutes les capacités d’écriture et les automatisations. Dans les réglages du compte, examiner Applications → Installed GitHub Apps, Authorized GitHub Apps, Authorized OAuth Apps et Developer settings → Personal access tokens. Ne communiquer ni clé ni jeton.
2. Settings → Rules → Rulesets et Branches. À la vérification, main non protégée et aucune règle publique retournée. Restreindre les modifications et les contournements, interdire force push et suppression, vérifier les possibilités gratuites du compte. Ne pas exiger d’un unique propriétaire qu’il approuve sa propre PR. Examiner les changements aux workflows et à ops au même titre que le code.
3. Settings → Actions → General, vérifier actions autorisées, jeton par défaut en lecture seule et absence de permissions superflues. Settings → Environments → github-pages → Deployment branches and tags doit autoriser uniquement la branche main sans tag. L’API indiquait cette règle et aucun approbateur obligatoire. Vérifier administrateurs de contournement et historique Actions / Deployments. Un garde dans un workflow ne protège pas contre une personne pouvant le modifier.
4. Settings → Pages → Build and deployment. Confirmer que le propriétaire peut sélectionner GitHub Actions. Noter la source exacte précédente, la branche et le dossier, l’URL et l’état HTTPS. Aucune de ces valeurs n’a été changée. Vérifier les autres sites sous la même origine, les publications privées éventuelles, les anciennes routes et les workers installés sur les appareils pilotes. L’accès administrateur du propriétaire ne prouve pas celui du connecteur.

### Bascule après accord distinct

1. Vérifier que main n’a pas avancé depuis le point de retour indiqué ci-dessous. Si elle a changé, arrêter et refaire la référence de retour. Exécuter `python3 -I ops/verify.py /chemin/neuf` avec ops/release à current. Les empreintes dans ops/current.sha256 sont celles du runtime relu. Une nouvelle version, même un changement du numéro affiché, impose une nouvelle revue de ces empreintes, du contrôle de version et du cache. Ne pas déployer une RC sous couvert d’une version finale.
2. Préparer une PR unique par dépôt avec les changements relus et une copie de l’exemple vers `.github/workflows/filtered-pages.yml`. Ne pas fusionner avant la bascule de Source, sinon la publication historique peut servir toute la racine. Vérifier l’absence de builds concurrents et l’accord de publication précis pour chaque site. Ne pas activer d’autre workflow.
3. Après accord, choisir Source → GitHub Actions avant le push sur main. Dans Settings → Secrets and variables → Actions → Variables, créer la variable de dépôt non secrète FILTERED_PAGES avec la valeur approved. Fusionner uniquement le lot autorisé. Chaque push main ultérieur peut publier tant que la variable reste active. La retirer après validation pour limiter l’accord à cette bascule. Désactiver la variable seule ne stoppe pas un job déjà lancé.
4. Procéder d’abord pour le Tracker, vérifier les six fichiers OCR 5.1.1 et leurs SHA, puis Rain-VS et heroes/. Vérifier le SHA du run Pages, les fichiers par rapport aux manifestes, les chemins exclus, la PWA neuve et mise à jour, les exports et le retour hors ligne après fermeture. La validation locale ne garantit pas l’affichage sur Android ni l’état d’un ancien appareil. Garder les comptes inactifs.

### Retour arrière filtré

Sous accord, suspendre les autres publications, sauvegarder les JSON des deux applications et les éléments locaux concernés. Sur une branche dédiée remplacer la seule ligne de ops/release par rollback. Ne modifier ni le workflow actif ni ops/rollback.sha256. Préparer une copie propre de la révision de retour dans previous-runtime, sans aucun fichier d’administration Git. Pour la répétition locale, depuis une copie de travail jetable avec un historique complet, exécuter les commandes ci-dessous. Le workflow réalise le second checkout lui-même.

    mkdir previous-runtime
    git archive d3265962614afb02f0b8ee9ece535c357b993f50 | tar -x -C previous-runtime
    printf "rollback\n" > ops/release
    python3 -I ops/verify.py ../retour-verifie

Ne committer que ops/release, jamais previous-runtime ni le paquet. Après revue et accord, autoriser le push main comme ci-dessus. Le workflow prend le runtime au SHA fixé, contrôle la liste et chacune des empreintes, sans exécuter le code antérieur dans le runner. Vérifier la version servie, la mise à jour du worker et les sauvegardes. Ne pas supprimer le stockage navigateur. Le retour rétablit aussi les limitations des anciennes versions, notamment le CDN historique de heroes/ si Rain-VS revient en arrière. Maintenir les comptes fermés. Revenir à current uniquement après correction validée. Si le workflow lui-même est indisponible, suspendre la bascule. Ne pas réactiver la publication de la racine sur un main contenant les nouveaux fichiers. Une restauration de la source précédente demanderait d’abord un retour Git revu au contenu précédent et une autorisation distincte.

Aucune ouverture de comptes en présence d’un droit d’écriture inconnu, d’une voie de publication non revue ou d’un worker non maîtrisé. Les caches anciens ne peuvent pas être inventoriés à distance. Si la maîtrise des contenus de l’origine ne peut pas être garantie, tester uniquement sur une origine privée isolée et faire décider une séparation durable avant ouverture. Les sauvegardes ne suivent pas automatiquement un changement d’origine.
