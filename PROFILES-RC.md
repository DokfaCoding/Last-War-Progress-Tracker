# V1.16.5-rc1 · recette privée

Le site par défaut reste invité. Le module profiles/ est relié à l’accueil et aux réglages de index.html. Le service worker inclut les pages de compte seulement à l’origine locale de recette. La configuration est absente par défaut. Le pilote tests/profiles/lab_test.py fournit avant navigation un objet trackerTestConfig de mode loopback avec la clé anonyme temporaire ou le substitut du test simulé. Aucune URL libre, valeur dans la barre d’adresse ou configuration persistante. Le cache ne contient aucun jeton. Ne jamais utiliser une clé privilégiée côté client.

## Reproduire

Depuis la racine avec Chromium et Playwright, définir CHROMIUM_PATH puis exécuter les commandes suivantes avec des profils vierges.

    node test-sw.cjs
    node test-i18n.cjs
    node --test tests/profiles/test.mjs
    python tests/profiles/guest.py
    python tests/profiles/cold_start.py
    python tests/profiles/lab_test.py --mock
    python test-i18n-update.py /chemin/vers/V1.16.4

Le workflow isolé utilise exclusivement des adresses fictives, Mailpit et la table sample_progress jetable. Ne pas exécuter fixture.sql sur un service hébergé. Les écrans de recette indiquent le caractère fictif des accès. Les textes OTP, de confiance et de conflit proposent six langues. Les messages techniques et modèles de courrier restent à finaliser.

## Avant toute recette hébergée

1. Obtenir une autorisation distincte. Utiliser une origine HTTPS de recette sous contrôle d’accès, un projet de recette séparé et une liste de testeurs autorisés. Garder les inscriptions publiques fermées. Préparer une configuration de build dédiée avec origine et API fixes autorisées, clé publiable uniquement, CSP, portée PWA et cache séparés. Remplacer les restrictions de boucle locale et de domaine fictif seulement dans cette construction. Ne jamais utiliser les identifiants du banc.
2. Comparer le schéma cible et le contrat de révision avant toute migration. Vérifier RLS propriétaire, refus anonyme, création unique, absence de PATCH direct sans révision, limites 2 Mio et 500 héros, révisions concurrentes et restauration. Aucun accès au service hébergé n’est implémenté par cette candidate.
3. Sauvegarder les modèles et paramètres de recette. Configurer côté serveur SMTP, expéditeur vérifié, quotas, délai de renvoi et durée de validité. Vérifier six chiffres et utiliser les modèles sans URL de tests/profiles/emails. Un administrateur autorisé invite les testeurs hors application. Tester invite et recovery, saisie du mot de passe, erreurs, expiration, rejeu, refus de l’ancien mot de passe et réauthentification. L’inscription signup reste testée localement tant que la création publique est fermée. Vérifier la délivrabilité et l’absence de codes dans les journaux.
4. Pour Google, préparer un écran de consentement en test, testeurs explicites, client OAuth Web et URI de retour exacte fournie par Supabase (/auth/v1/callback). Déclarer l’origine privée et le retour applicatif exact dans les listes autorisées. Secret client uniquement chez le fournisseur Auth. Décider avant essai du rapprochement des identités de même adresse et vérifier la politique d’inscription. Remplacer la simulation par le flux PKCE avec contrôle d’état, échange du code et vérification de l’identité avant accès aux données. Tester refus, annulation, expiration, changement de compte et déconnexion. Garder Google inactif jusque-là.

## Données et retour arrière

Conserver id, scope, start_url et la clé invitée rain.hero.progress.v1. Avant copie sur compte vide, exporter et vérifier le JSON invité puis consentir explicitement. L’original reste local. Exporter séparément préférences et portraits. Ne jamais associer automatiquement deux identités. Exporter les deux versions en cas de conflit. L’appareil de confiance permet de lire localement sans chiffrement supplémentaire. Une révocation distante est indétectable hors connexion. Après reprise locale, le retour réseau impose une nouvelle connexion.

Avant retour arrière, exporter chaque profil, les éléments locaux et les brouillons. Retirer la confiance et fermer les éditeurs. Restaurer ensemble les fichiers de la version précédente, dont le service worker et le manifeste. Recharger en ligne et fermer les anciens onglets sans effacer le stockage ni désinstaller. Vérifier historique, inventaire et export invité. Les partitions de comptes restent séparées et inaccessibles depuis V1.16.4. Restaurer les réglages de recette sauvegardés si modifiés ultérieurement. Ne supprimer aucune ligne.
