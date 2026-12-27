# Candidate dédiée, comptes désactivés

Base source 192ccc8bdfef6dee45ef536996cb3ed1aa77e3cb. Référence invitée en diffusion 5c4a46a947de37e265bfd0e6cd19a0c06f8a9d4d. Les anciennes pages, les sources runtime, le SQL et le générateur invité restent inchangés. Le nouveau générateur livre 33 fichiers, leurs empreintes et la provenance sans workflow de diffusion. Interdit de transférer ce répertoire directement dans le dépôt Pages. Le workflow existant refuse tout inventaire différent de 29 fichiers.

## Reproduction depuis un checkout propre

Avec Python, Playwright, Chromium, OpenSSL et Node, choisir un chemin neuf hors du dépôt. Exporter CHROMIUM_PATH vers le binaire. Utiliser un environnement de test sans accès aux services hébergés.

```sh
python -IB ops/isolated/profiles_rc.py ../rc-off
(cd ../rc-off/runtime && sha256sum -c ../runtime.sha256)
python -B ops/isolated/test.py --profiles-off
DEDICATED_RUNTIME=../rc-off/runtime python -B tests/profiles/pages_test.py
node --test tests/profiles/test.mjs
# Avec @electric-sql/pglite installé pour les tests uniquement
node tests/profiles/delta.mjs
```

Le premier test navigateur intercepte les deux hôtes HTTPS sur loopback, utilise de fausses données et coupe les serveurs avant relance en invité. Le second bloque les workers, intercepte toutes les requêtes et active les options dans les réponses de test seulement. Il couvre les restrictions, le code à huit chiffres, le retour PKCE simulé, l’annulation, les deux états de profil et la reprise locale de confiance après navigation. Le vrai paquet n’accepte aucune option d’activation par URL ou navigateur. La CSP permet au panneau uniquement l’API prévue et son éditeur interne. La reconnaissance OCR locale ne charge aucun modèle hébergé et n’envoie aucune contribution. PGlite est mono-connexion, sans GoTrue ni PostgREST.

## Conditions préalables à une autre version pilote

1. Reconfirmer le contrôle de toute l’origine, des publications, des anciens caches et des accès GitHub. Vérifier une mise à niveau depuis le paquet invité et son retour sur appareils de test. Les utilisateurs conservent leur JSON. Le stockage local de confiance est accessible à toute personne utilisant l’appareil, sans code. Tester fermeture complète, révocation, appareil partagé, perte de confiance, changement de compte et expiration.
2. Relever à nouveau le schéma, les droits par colonne, les fonctions, politiques, triggers et identités du projet principal en lecture autorisée. Vérifier sauvegarde restaurable des données et du schéma, fenêtre de verrouillage et répétition sur copie isolée. Après accord séparé seulement, examiner profiles/sql/up.sql, valider le catalogue, recharger le schéma REST si nécessaire. Cette migration n’admet personne. Garder les inscriptions fermées. Admission contrôlée côté serveur pour un UID confirmé, non anonyme, sans UID dans le dépôt. Vérifier aussi retrait d’admission lors de révocation et durée des JWT existants. Tester deux sessions simultanées, refus intercomptes, révision absente ou périmée, 2 Mio et 500 héros, conservation et export des deux versions. Aucune fusion automatique.
3. Confirmer Site URL https://dokfa-tracker.github.io/ et seule redirection https://dokfa-tracker.github.io/profiles/index.html sans joker. Client web Google avec origine https://dokfa-tracker.github.io et callback https://rkxitpawkrvswktkcmgo.supabase.co/auth/v1/callback. Vérifier les templates OTP sans lien, SMTP, expiration et limites, récupération et ancien mot de passe, identité Google vérifiée et UID initial conservé. Ne pas activer la liaison manuelle ou anonyme.
4. Nouvelle revue obligatoire pour intégrer la seule clé publiable du projet prévu, les options de pilote et l’inventaire du workflow. Recalculer les empreintes et le cache. Vérifier sur Android le compte admis, les refus directs, la reprise après fermeture et les conflits entre appareils. L’export JSON préalable et le consentement sont requis pour copier l’invité dans un compte vide. Vérifier le fichier téléchargé manuellement. Aucune ouverture publique implicite.

## Retour

En cas d’incident, suspendre les admissions et les écritures côté serveur après autorisation. Le script profiles/sql/lock.sql est un verrou après migration, conserve les lignes et ne rétablit pas les anciens droits. Contrôler les refus REST. Préserver les brouillons et exporter les versions locales et distantes avant une bascule planifiée. Restaurer par nouveau commit le paquet invité de référence avec son workflow et ses empreintes, vérifier le SHA et autoriser manuellement cette seule livraison. Fermer les fenêtres pour la mise à jour du worker. Ne supprimer ni données ni stockage. Un client déjà hors ligne peut encore consulter ses données de confiance. L’invité ne lit pas les brouillons des comptes. Ne pas réimporter automatiquement.
