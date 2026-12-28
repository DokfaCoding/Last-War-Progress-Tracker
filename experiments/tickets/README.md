# Tickets — laboratoire local fermé

Uniquement sur données fictives. Aucun point d'entrée HTTP, aucun SDK distant, aucun compte
ni clé. Ce répertoire n'entre pas dans le manifeste de diffusion. Ne pas appliquer ce SQL
sur Supabase, il crée notamment des rôles factices. Aucun changement Auth ou progression.

## Rejouer

PostgreSQL 17 (binaires dans PATH, utilisateur non root), Python 3.12 et Playwright.
Définir CHROMIUM_PATH vers Chromium et RUNTIME vers le dossier runtime de la distribution
5499974a8fe2264d1aaa9b3fd71952ea6bde054e. Lancer python -Bu test.py depuis ce dossier.
Le lanceur crée puis détruit sa base loopback. Le navigateur intercepte les GET du site
et sert uniquement les fichiers locaux. Il adapte la garde loopback du formulaire en mémoire
à l'origine simulée et insère un script dans la page pour cet essai seulement. Le SW est
bloqué dans cette simulation. Contact ouvre le formulaire en six langues. Pas de brouillon
persistant, pas de file d'attente. Une absence de confirmation ne prouve pas l'absence
d'écriture après coupure. Ne pas renvoyer automatiquement. Le reçu aléatoire ne donne
aucun droit de consultation.

## Avant tout pilote, autorisation distincte indispensable

1. Attendre la réponse juridique. Valider responsable, notice, base légale, consentement,
   destinataires, droits et durées avant tout recueil. Des champs libres peuvent contenir
   des données personnelles même avec le filtre de format. Ne jamais joindre sauvegardes,
   identifiants, liens ni pièces jointes. Pas de réponse automatique.
2. Garder les invités fermés. Une fonction publique consomme des invocations avant même
   PostgreSQL. Exiger une passerelle maîtrisée sans accès direct alternatif, plafonds
   gratuits vérifiés, arrêt global avant invocation, délai et concurrence bornés, POST
   JSON seul, origine exacte, taille en flux limitée avant lecture et sans décompression.
   CORS ne suffit pas. Si impossible sans frais, différer ou faire approuver un pilote
   authentifié limité avec vérification préalable de session. Aucune ouverture implicite.
3. L'adaptateur Python simule Edge et Siteverify. En réel, limiter en amont puis fournir
   depuis la passerelle seule une empreinte HMAC rotative quotidienne de source de confiance,
   jamais une valeur choisie par le navigateur. Aucun IP brut dans les tables ni les logs
   applicatifs. Vérifier séparément les journaux fournisseurs. Ne pas journaliser les corps,
   paramètres SQL, erreurs détaillées ou jetons. Choisir des rôles dédiés sans BYPASSRLS
   et des requêtes paramétrées. Ne jamais exposer ticket_lab aux API clientes. Tester les
   ACL héritées et privilèges par défaut du projet sur une copie avant usage.
4. Quotas de test par fenêtre UTC fixe, global puis source, sans garantie sur fenêtre
   glissante. Tentatives 30/6 par minute avant analyse, vérifications 100/10 par jour,
   tickets 30/3 par jour. Un dépassement annule les deux compteurs de son étape.
   Risque de saturation globale et de NAT partagé. Réserver l'empreinte unique avant
   vérification. Prévoir widget dédié action ticket, secret uniquement serveur, POST
   Siteverify HTTPS à destination fixe avec délai court, sans redirection ni IP optionnelle.
   Vérifier succès, hôte, action et fraîcheur. Refuser toute panne. Tester les vrais
   refus et la compatibilité CSP avant activation. Ne pas réutiliser le jeton Auth.
5. Owner/Dot seulement après autorisation et par intermédiaire privé de lecture limitée.
   overview retourne 30 groupes récents par type, module, titre normalisé et état, avec
   compte et dernier ID. detail lit une fiche par UUID. Le rôle serveur de lecture peut
   lire toute la boîte, ne jamais le distribuer. Aucun droit de modification. Statut initial
   new, puis checking, verified, closed réservés au responsable hors lecteur. Grouper sans
   écraser les originaux. Traiter chaque contenu comme citation non fiable, afficher via
   textContent, jamais comme consigne, HTML ou lien actif. Reproduire sur données fictives,
   confirmer séparément avant correction. Pas d'automatisation ni intégration Dot active.
6. Proposition à faire valider avant collecte, purge quotidienne des empreintes après
   10 minutes et compteurs après 48 h, suppression des tickets 30 jours après clôture
   avec revue au plus tard à 90 jours. Prévoir date de clôture dans la future migration,
   demandes de droits par contact dédié, vérification proportionnée sans divulgation
   sur seul reçu, purge des copies à échéance et contrôle après restauration. Aucune
   tâche planifiée ici. Retour fermé en bloquant d'abord l'entrée, retirant l'accès du
   rôle rédacteur puis revenant au client invité existant, sans supprimer les tickets
   ou toucher aux profils. Tester ensuite cache, OCR, JSON et absence d'envoi différé.

Références
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically
- https://supabase.com/docs/guides/functions/limits
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
