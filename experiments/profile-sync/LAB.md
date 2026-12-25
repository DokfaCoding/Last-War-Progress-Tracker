# Profils fictifs sur machine isolée

Le point d’entrée de cette expérience est http://127.0.0.1:4173/lab/ pendant le test. Le site public ne charge aucun de ces fichiers. Le test démarre un serveur temporaire lié à la boucle locale, fournit au navigateur la clé publique anonyme de la pile jetable et arrête le serveur. Le formulaire ne prend que des adresses fictives @example.com. Ne jamais le connecter à une base hébergée. Les sessions restent en mémoire et les partitions locales non chiffrées sont limitées au banc d’essai.

Depuis la racine, avec Python Playwright et CHROMIUM_PATH pointant sur Chromium, lancer :

    python experiments/profile-sync/lab_test.py --mock
    python experiments/profile-sync/guest.py
    node --test experiments/profile-sync/test.mjs
    node experiments/profile-sync/reopen.mjs

Le premier parcours simule Auth et REST. Dans le workflow isolé, après les tests du contrat existant, une seconde pile vierge utilise la même table et les confirmations par code. Le pilote de test lit les trois messages dans Mailpit uniquement sur 127.0.0.1:54324. Le formulaire ne lit jamais la boîte de réception. Seule la pile éphémère de test autorise trois messages pour deux inscriptions et une récupération. Aucun SMTP externe. Ne pas enregistrer de traces, captures, corps HTTP, sessions ni messages dans les journaux.

## Test V1.16.4 et périmètre

Le pilote construit dans un dossier temporaire une copie de l’entrée index.html et de ses scripts depuis le même commit. Un cadre à connexion réseau interdite utilise un tampon isolé à la place du stockage du Tracker. Le service worker de laboratoire ne met en cache que les fichiers statiques autorisés. Le service worker public, les appels de contribution et les imports OCR ne sont pas utilisés dans ce cadre. Le parcours invité de l’application sans adaptation est testé séparément avec guest.py.

Le test passe par la création invité du Tracker, la saisie du serveur et un profil synthétique avec héros, escouades, stock de coffres et historique de puissance. Les valeurs d’inventaire et d’historique sont injectées via les fonctions du Tracker. La validation explicite prend une copie de l’état complet en mémoire. Vérification du JSON intégral sur le second navigateur avant ouverture de l’éditeur. Après synchronisation, deux éditions indépendantes sur le serveur de jeu et les médailles produisent deux exports distincts. L’application peut normaliser le JSON à la lecture. Un chargement en erreur interdit la validation d’un profil de remplacement. Tester les anciens formats et mutations asynchrones avant tout branchement réel.

- L’invité reste séparé. Copie volontaire vers un compte vide après export et confirmation, sans suppression. Profils et éléments locaux sont enregistrés ensemble par identité, avec contrôle de génération et verrou navigateur. Le thème, la langue, les indicateurs des guides et le pack personnalisé demeurent locaux. L’export séparé peut être chargé explicitement dans une partition vierge. Aucun envoi automatique de portraits. Les illustrations fournies par le Tracker restent dans ses scripts. Le test utilise des images WebP synthétiques.
- En cas de dépassement local de 2 Mio ou d’échec de quota lors de la validation, le laboratoire tente une copie de secours distincte dans IndexedDB, exportable par profil. Si ce stockage échoue aussi, le brouillon reste ouvert pour téléchargement. Le serveur compte les octets JSONB, qui peuvent être plus nombreux. Un refus distant conserve la version locale en attente. Aucun écrasement ou effacement de secours automatique.
- Reprise locale explicite après rechargement hors connexion du même onglet déjà authentifié. Un marqueur aléatoire de session est invalidé à la déconnexion. Le jeton réseau n’est pas conservé. Un rechargement impose une nouvelle authentification avant tout transfert. Après fermeture complète, aucune promesse d’accès sans réauthentification. La déconnexion hors ligne retire l’accès dans l’interface sans garantir la révocation distante. Les partitions ne sont pas chiffrées. Ce laboratoire ne protège pas contre une personne contrôlant le navigateur ni contre un script malveillant de même origine.
- En cas de divergence, l’écriture est bloquée et les deux versions restent exportables. Restent à arbitrer le déverrouillage local après fermeture, la sécurité des appareils partagés, la migration de sauvegardes existantes, les éventuels transferts automatiques des préférences et images, la récupération et la résolution des conflits. La validation en laboratoire ne constitue pas une activation publique.

## Google, simulation uniquement

Le bouton construit les paramètres de signInWithOAuth pour le fournisseur google, sans navigation ni identité simulant une authentification réussie. Aucun identifiant Google nécessaire ici.

Avant un essai réel distinct, décider de la politique d’association des identités. Supabase peut associer automatiquement les identités ayant la même adresse vérifiée. Évaluer ce comportement avant toute activation. Préparer un client Google Web, l’écran de consentement et les origines autorisées. Enregistrer chez Google le callback Auth de Supabase (/auth/v1/callback), et chez Supabase l’URL de retour exacte de l’application. Conserver le secret uniquement dans la configuration serveur du fournisseur. Utiliser un SDK épinglé, PKCE, vérification de l’état et échange du code, tester refus, retour sur le bon appareil et absence de changement de profil involontaire. Ni callback ni fournisseur réels ne sont configurés par ce test.

La stratégie de confirmation, les règles de récupération et de révocation, l’association de comptes, la migration et les choix de résolution des conflits restent à valider. Le fournisseur de courriel intégré hébergé est limité à deux courriels par heure selon la documentation consultée. Aucune capacité de livraison publique n’est déduite du test Mailpit.

[Mot de passe](https://supabase.com/docs/guides/auth/passwords) · [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Identités](https://supabase.com/docs/guides/auth/auth-identity-linking) · [Limites](https://supabase.com/docs/guides/auth/rate-limits)
