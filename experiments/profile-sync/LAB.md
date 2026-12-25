# Profils fictifs sur machine isolée

Le point d’entrée de cette expérience est http://127.0.0.1:4173/lab/ pendant le test. Le site public ne charge aucun de ces fichiers. Le test démarre un serveur temporaire lié à la boucle locale, fournit au navigateur la clé publique anonyme de la pile jetable et arrête le serveur. Le formulaire ne prend que des adresses fictives @example.com. Ne jamais le connecter à une base hébergée. Les sessions restent en mémoire et les partitions locales non chiffrées sont limitées au banc d’essai.

Depuis la racine, avec Python Playwright et CHROMIUM_PATH pointant sur Chromium, lancer :

    python experiments/profile-sync/lab_test.py --mock
    python experiments/profile-sync/guest.py
    node --test experiments/profile-sync/test.mjs
    node experiments/profile-sync/reopen.mjs

Le premier parcours simule Auth et REST. Dans le workflow isolé, après les tests du contrat existant, une seconde pile vierge utilise la même table et les confirmations par code. Le pilote de test lit les deux messages dans Mailpit uniquement sur 127.0.0.1:54324. Le formulaire ne lit jamais la boîte de réception. Le plafond local de deux messages est conservé. Aucun SMTP externe. Ne pas enregistrer de traces, captures, corps HTTP, sessions ni messages dans les journaux.

## Choix de sécurité du prototype

- L’invité reste disponible séparément. Seuls des profils minimaux synthétiques sont traités. Le stockage du Tracker est laissé intact.
- Un compte vide peut commencer vide ou recevoir une copie explicite après téléchargement JSON et confirmation. L’original invité reste intact. Aucune proposition de copie sur un compte déjà rempli.
- Les modifications hors ligne restent dans une partition locale. Après fermeture, une nouvelle authentification en ligne est requise. La session n’est pas restaurée hors ligne. En cas de divergence, le mode lecture seule permet d’exporter les deux versions. Aucune décision de remplacement, fusion ou suppression.
- Le formulaire est un test mobile en français sur un seul champ. Restent à concevoir la validation de la sauvegarde complète, le renouvellement de session, les onglets multiples, la protection sur téléphone partagé, la révocation après déconnexion hors ligne et la récupération en cas de perte du navigateur.

## Google, simulation uniquement

Le bouton construit les paramètres de signInWithOAuth pour le fournisseur google, sans navigation ni identité simulant une authentification réussie. Aucun identifiant Google nécessaire ici.

Avant un essai réel distinct, décider de la politique d’association des identités. Supabase peut associer automatiquement les identités ayant la même adresse vérifiée. Évaluer ce comportement avant toute activation. Préparer un client Google Web, l’écran de consentement et les origines autorisées. Enregistrer chez Google le callback Auth de Supabase (/auth/v1/callback), et chez Supabase l’URL de retour exacte de l’application. Conserver le secret uniquement dans la configuration serveur du fournisseur. Utiliser un SDK épinglé, PKCE, vérification de l’état et échange du code, tester refus, retour sur le bon appareil et absence de changement de profil involontaire. Ni callback ni fournisseur réels ne sont configurés par ce test.

La stratégie de confirmation, les règles de récupération et de révocation, l’association de comptes, la migration et les choix de résolution des conflits restent à valider. Le fournisseur de courriel intégré hébergé est limité à deux courriels par heure selon la documentation consultée. Aucune capacité de livraison publique n’est déduite du test Mailpit.

[Mot de passe](https://supabase.com/docs/guides/auth/passwords) · [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Identités](https://supabase.com/docs/guides/auth/auth-identity-linking) · [Limites](https://supabase.com/docs/guides/auth/rate-limits)
