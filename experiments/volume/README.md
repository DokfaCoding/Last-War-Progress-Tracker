# Ouvertures consenties • laboratoire V1.16.11

Recette hors diffusion. Aucun branchement dans le Tracker, aucun domaine de collecte réel, ni script Analytics, SDK distant, clé ou configuration de déploiement. Le harness injecte uniquement en mémoire le panneau dans les préférences de l’accueil invité avec une empreinte CSP recalculée et une seule destination connect-src supplémentaire, https://counter.invalid/open. Le Worker refuse tout autre chemin/hôte et exige MODE=local. Ne pas publier ce dossier.

## Rejouer

Base source da615802d0ad9f96235c8b2bfba720e77a835a48 et copie locale de la diffusion Dokfa-Tracker/dokfa-tracker.github.io à a0af3daf3f3fd0479e62eede224715a9efb1a73d. Depuis ce dossier, Node 24, Python 3.12 avec Playwright et Chromium installé, exécuter

```sh
npm ci --ignore-scripts --no-audit --no-fund
node test.mjs
python browser.py /chemin/vers/diffusion/runtime /chemin/vers/chromium
```

Le test vérifie runtime.sha256 et ses 34 fichiers. Chromium 375 et 1280 px, session synthétique neuve, SW bloqué. Navigation par la vraie racine et les préférences, export par la fonction de l’app. Tous les fichiers proviennent du disque. Les tentatives de chargement des images existantes lastwargame.online et cdn.lastwar-guide.org sont bloquées, distinctes des mesures. Aucune sortie de mesure. Le relais Playwright vérifie la destination, la méthode, le corps vide et l’absence de cookie, autorisation et référent. Il complète les Sec-Fetch manquants avant la couche réseau et transmet seulement les en-têtes utiles au workerd de Miniflare avec vraie D1 locale volatile. Le total revient uniquement au processus de test par lecture directe D1. Ne valide ni TLS/CORS en production ni le SW installé.

## Ce que signifie un total

Une tentative par session d’onglet, à l’ouverture visible en ligne de la racine exacte ou index.html, ou au clic d’acceptation. Pas de mesure des écrans internes, du panneau compte, des iframes ou des retours avec paramètres. Ni visiteurs uniques, ni sessions fiables. Un nouvel onglet peut recompter ou hériter du marqueur. Restauration, blocage, perte réseau, mode arrière-plan, stockage interdit et plafonds peuvent sous-compter. Pas de file, d’envoi à la fermeture, de rattrapage ni de retry. Un navigateur peut annoncer à tort être en ligne.

Choix oui/non local sans identifiant, modifiable au même endroit dans les six langues. Le marqueur de tentative en session ne quitte pas l’onglet. Retrait sans requête, annulation au mieux de celle en cours, notification des autres onglets via storage. Un envoi déjà reçu ne peut être retiré du total. Si les écritures locales échouent, une alerte traduite signale la suspension dans cet onglet. Un ancien choix peut rester si même la suppression échoue. La notice est une maquette. Avant diffusion, valider information, responsable, finalité, prestataires/transferts, durées et renouvellement du choix selon les [recommandations CNIL](https://www.cnil.fr/fr/mesurer-la-frequentation-de-vos-sites-web-et-de-vos-applications). Aucune exemption présumée.

## Sécurité et limites

POST vide sans credentials. Cache interdit. Aucun identifiant, IP, UA, URL de départ, progression ou compte en D1. Le fournisseur réseau peut traiter IP, en-têtes, temps et métadonnées techniques. Aucun journal applicatif. La table conserve seulement jour UTC et compteur. La première insertion d’un nouveau jour purge les dates antérieures à J−89. En l’absence de trafic les anciennes lignes restent, donc prévoir une purge quotidienne indépendante avant d’annoncer 90 jours calendaires stricts. Vérifier aussi la rétention des sauvegardes du fournisseur.

Le filtre Origin et les métadonnées Fetch réduisent les envois involontaires. Un client hors navigateur peut les forger et gonfler les totaux ou épuiser le quota. La preuve inclut une telle requête synthétique acceptée. Limite locale 60 tentatives valides/minute par isolate, remise à zéro possible à chaque redémarrage. Le plafond global atomique de 10 000 incréments/jour ne plafonne ni invocations, ni lectures, ni toutes les écritures physiques. Aucun total ni état de saturation journalier renvoyé. Une erreur D1 renvoie 503 vide. Un abus peut priver le compte Cloudflare de ressources partagées. Ne pas utiliser pour facturation, classement ou décisions individuelles.

## Conditions d’un futur essai, après accord distinct

1. Confirmer Workers Free uniquement et capacité disponible du compte. [Workers](https://developers.cloudflare.com/workers/platform/pricing/) 100 000 requêtes/jour, 10 ms CPU par requête. [D1](https://developers.cloudflare.com/d1/platform/pricing/) 5 M lignes lues et 100 000 écrites/jour, 5 Go au total. Le dépassement Free peut interrompre le service. Aucun achat, abonnement Paid ou surclassement automatique à configurer. Si un autre service critique partage ces quotas ou si un plafond absolu d’invocations est requis, rester désactivé.
2. Créer une D1 dédiée vide, appliquer schema.sql uniquement à celle-ci. Préparer un Worker sans route publique, binding DB vers cette base, aucun secret, [observabilité](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) explicitement désactivée dès la création (activée par défaut), pas de traces ou export de logs. Vérifier les métadonnées obligatoires. Évaluer un filtrage gratuit en amont. La [limitation Cloudflare](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) est approximative.
3. Après revue séparée, remplacer ensemble la garde locale, le nom fixe HTTPS et la seule destination CSP, sans wildcard. Conserver l’origine exacte. Prévoir purge quotidienne, notice définitive et test autorisé sur navigateur réel, sans cookies, SW sans interception du POST. Contrôler charge et erreurs avant toute diffusion. Aucun accès public en lecture. Seul le propriétaire utilise la console D1 privée pour consulter ou exporter le résultat de `SELECT day, opens FROM daily ORDER BY day DESC LIMIT 90;`.
4. En cas d’abus ou de doute retirer la route, revenir à la diffusion précédente, ne pas réessayer ni vider les sauvegardes. Purger les agrégats selon la durée validée. [Environnement local Cloudflare](https://developers.cloudflare.com/d1/best-practices/local-development/).
