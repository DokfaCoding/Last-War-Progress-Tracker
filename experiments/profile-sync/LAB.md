# Profils fictifs sur machine isolée

Le point d’entrée de cette expérience est http://127.0.0.1:4173/index.html pendant le test. Le site public ne charge aucun de ces fichiers. Le test démarre un serveur temporaire lié à la boucle locale, fournit au navigateur la clé publique anonyme de la pile jetable et arrête le serveur. Le formulaire ne prend que des adresses fictives @example.com. Ne jamais le connecter à une base hébergée. Les sessions restent en mémoire et les partitions locales non chiffrées sont limitées au banc d’essai.

Depuis la racine, avec Python Playwright et CHROMIUM_PATH pointant sur Chromium, lancer :

    python experiments/profile-sync/lab_test.py --mock
    python experiments/profile-sync/guest.py
    node --test experiments/profile-sync/test.mjs
    node experiments/profile-sync/reopen.mjs

Le premier parcours simule Auth et REST. Dans le workflow isolé, après les tests du contrat existant, une seconde pile vierge utilise la même table et les confirmations par code. Le pilote de test lit les cinq messages dans Mailpit uniquement sur 127.0.0.1:54324. Le formulaire ne lit jamais la boîte de réception. Seule la pile éphémère de test autorise cinq messages pour deux inscriptions, deux récupérations et une invitation. Aucun SMTP externe. Ne pas enregistrer de traces, captures, corps HTTP, sessions ni messages dans les journaux.

## Test V1.16.4 et périmètre

Le pilote sert directement le dépôt, sans génération de page. L’accueil et les réglages du Tracker proposent le compte uniquement sur la boucle locale du banc, avec une clé anonyme éphémère fournie par le pilote. Le compte ouvre le même index dans un cadre dont le stockage est remplacé avant les scripts du Tracker. Les modifications restent en brouillon jusqu’à validation explicite. Le service worker du Tracker ajoute trois ressources statiques uniquement à cette origine. Les anciens utilitaires tracker_lab.py et cache-worker.js ne sont plus utilisés.

Le test cold_start.py ferme Chromium puis relance un autre processus sans serveur et hors réseau. Le profil invité reste disponible. Le compte synthétique reste verrouillé, sa partition est conservée. Ce contrôle ne simule ni un déverrouillage hors ligne ni une restauration automatique des onglets par le système. La session de cet onglet ne constitue pas une protection cryptographique du disque.

Le test passe par la création invité du Tracker, la saisie du serveur et un profil synthétique avec héros, escouades, stock de coffres et historique de puissance. Les valeurs d’inventaire et d’historique sont injectées via les fonctions du Tracker. La validation explicite prend une copie de l’état complet en mémoire. Vérification du JSON intégral sur le second navigateur avant ouverture de l’éditeur. Après synchronisation, deux éditions indépendantes sur le serveur de jeu et les médailles produisent deux exports distincts. L’application peut normaliser le JSON à la lecture. Un chargement en erreur interdit la validation d’un profil de remplacement. Tester les anciens formats et mutations asynchrones avant tout branchement réel.

- L’invité reste séparé. Copie volontaire vers un compte vide après export et confirmation, sans suppression. Profils et éléments locaux sont enregistrés ensemble par identité, avec contrôle de génération et verrou navigateur. Le thème, la langue, les indicateurs des guides et le pack personnalisé demeurent locaux. L’export séparé peut être chargé explicitement dans une partition vierge. Aucun envoi automatique de portraits. Les illustrations fournies par le Tracker restent dans ses scripts. Le test utilise des images WebP synthétiques.
- En cas de dépassement local de 2 Mio ou d’échec de quota lors de la validation, le laboratoire tente une copie de secours distincte dans IndexedDB, exportable par profil. Si ce stockage échoue aussi, le brouillon reste ouvert pour téléchargement. Le serveur compte les octets JSONB, qui peuvent être plus nombreux. Un refus distant conserve la version locale en attente. Aucun écrasement ou effacement de secours automatique.
- Reprise directe hors ligne uniquement après consentement explicite lors de la connexion vérifiée. Sans consentement, même un rechargement impose une nouvelle connexion. Un nouvel accès par mot de passe invalide le choix précédent.
- En cas de divergence, l’écriture est bloquée et les deux versions restent exportables. Restent à arbitrer la migration de sauvegardes existantes, les éventuels transferts automatiques des préférences et images, la récupération et la résolution des conflits. La validation en laboratoire ne constitue pas une activation publique.

## Google, simulation uniquement

Le bouton construit les paramètres de signInWithOAuth pour le fournisseur google, sans navigation ni identité simulant une authentification réussie. Aucun identifiant Google nécessaire ici.

Avant un essai réel distinct, décider de la politique d’association des identités. Supabase peut associer automatiquement les identités ayant la même adresse vérifiée. Évaluer ce comportement avant toute activation. Préparer un client Google Web, l’écran de consentement et les origines autorisées. Enregistrer chez Google le callback Auth de Supabase (/auth/v1/callback), et chez Supabase l’URL de retour exacte de l’application. Conserver le secret uniquement dans la configuration serveur du fournisseur. Utiliser un SDK épinglé, PKCE, vérification de l’état et échange du code, tester refus, retour sur le bon appareil et absence de changement de profil involontaire. Ni callback ni fournisseur réels ne sont configurés par ce test.

Les règles de récupération et de révocation, l’association de comptes, la migration et les choix de résolution des conflits restent à valider. Le fournisseur de courriel intégré hébergé est limité à deux courriels par heure selon la documentation consultée. Aucune capacité de livraison publique n’est déduite du test Mailpit.

[Mot de passe](https://supabase.com/docs/guides/auth/passwords) · [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Identités](https://supabase.com/docs/guides/auth/auth-identity-linking) · [Limites](https://supabase.com/docs/guides/auth/rate-limits)

## Codes de vérification et validation ultérieure

L’inscription et la connexion utilisent un mot de passe. Le code confirme l’adresse ou autorise ponctuellement le changement du mot de passe. Le banc appelle directement POST /auth/v1/verify avec email, token et type signup, recovery ou invite selon le parcours. La session renvoyée ne sert jamais à ouvrir le profil. Vérifier l’adresse, appliquer le nouveau mot de passe pour récupération ou invitation, fermer cette session locale et demander une connexion normale. Une révocation locale ne garantit pas l’invalidation immédiate des JWT déjà émis. Les codes erronés, périmés ou consommés donnent le même message. Ne pas multiplier les tentatives.

Les trois fichiers FR de emails/ utilisent uniquement {{ .Token }}. Le pilote Python crée l’invitation fictive sur la boucle locale avec le rôle de service de la pile jetable lu sur entrée standard. Aucun rôle privilégié dans le navigateur. L’expiration locale de 60 secondes permet un contrôle après 65 secondes. Ce délai et le quota du test ne sont pas des réglages proposés pour le site.

Avant tout essai hébergé, obtenir une autorisation distincte et utiliser un environnement de recette privé. Sauvegarder les modèles et paramètres précédents. Vérifier la longueur du code (six chiffres ici), le délai de renvoi, les limites SMTP et Auth et l’expiration commune aux autres parcours. La documentation indique par défaut une heure de validité, 60 secondes entre demandes OTP et 30 vérifications par IP par cinq minutes. Contrôler les valeurs effectives. Ne pas activer la connexion sans mot de passe. Si un SDK remplace REST, vérifier les types acceptés par sa version et isoler la session temporaire sans persistance.

Installer séparément les modèles de confirmation, récupération et invitation. Vérifier sur boîtes de recette autorisées la réception sans URL, les codes invalides, expirés ou rejoués, le refus de l’ancien mot de passe, la révocation et l’isolation des profils. Vérifier la gestion des coupures après consommation du code et des messages génériques anti-énumération. Valider les textes provisoires des six langues et traduire les e-mails avant ouverture. En cas d’échec restaurer les paramètres de recette et garder les inscriptions fermées. Aucun changement du fournisseur Google.

[Modèles](https://supabase.com/docs/guides/auth/auth-email-templates) · [Vérification](https://supabase.com/docs/reference/javascript/auth-verifyotp) · [Types REST](https://github.com/supabase/auth/blob/master/internal/api/verify.go) · [Expiration](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Limites](https://supabase.com/docs/guides/auth/rate-limits)

## Migration et retour arrière

1. Avant tout élargissement, valider les politiques de session et de récupération, les traductions restantes du banc et la protection du stockage local. Utiliser une origine dédiée de recette. Ne jamais transférer la clé privilégiée au client.
2. Conserver la clé invitée historique. Exporter son JSON, contrôler la sauvegarde et consentir explicitement à la copie uniquement sur compte vide. Portraits et préférences se transfèrent séparément. Si le compte contient déjà une progression, exporter les deux profils et suspendre toute fusion.
3. Avant retour arrière, sauvegarder chaque profil et ses brouillons, les deux versions des conflits et les éléments locaux. Fermer les éditeurs après vérification. Restaurer les fichiers précédents et installer un cache de version distincte, sans effacer les données du site. Les partitions de comptes demeurent sur l’appareil et ne sont pas chargées comme invité. Le retour à la version invitée seule ne synchronise pas les modifications en attente.

## Appareil de confiance

Sur cette origine expérimentale, lab_test.py ferme le navigateur persistant après connexion, redémarre hors réseau depuis index.html puis vérifie modification, export, verrouillage au retour du réseau et revalidation. cold_start.py couvre le cas sans consentement. Le choix est décoché par défaut. Le retrait et la déconnexion invalident le marqueur sans effacer les partitions.

Seule la dernière identité confirmée peut être rouverte. Un identifiant et un marqueur aléatoire doivent correspondre aux valeurs locale et active. Aucun mot de passe ou jeton cloud dans ce marqueur. Le consentement ne chiffre pas le stockage et ne protège pas contre un utilisateur ayant accès au navigateur ou à son disque. Éviter les appareils partagés.

Une ouverture locale ne crée aucun adaptateur distant. Hors ligne, une suppression ou révocation distante est indétectable. Au retour du réseau le profil rouvert localement est verrouillé. Il faut alors se reconnecter en ligne. Une session en mémoire doit de nouveau vérifier son propriétaire avant toute synchronisation. Un refus explicite de cette vérification verrouille le profil. Si le compte a disparu, aucune réassociation automatique, même avec une adresse identique. Exporter les modifications avant de revenir en ligne si la récupération du compte est incertaine. Les modifications non validées dans le cadre restent des brouillons dont la copie de secours dépend de la disponibilité du stockage.
