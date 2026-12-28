# Ouverture standard • candidate bloquée jusqu’à validation

Ce guide remplace les consignes du pilote pour cette variante uniquement. Aucun script ne configure un projet réel. Le générateur conserve le pilote par défaut.

## Recette isolée

À la racine source propre, fournir un checkout du pilote de diffusion 409c72f89064d4400621cb9a514c78357361a461 dans ../pilot-dist, un répertoire de sortie inexistant, Python avec Playwright, Chromium, Node, OpenSSL et les binaires PostgreSQL 17 dans PATH. LAB désigne le dossier local vérifié contenant auth (Supabase Auth v2.200.0), migrations et mailpit. Les deux bases sont jetables et les messages restent en mémoire sur loopback. Utiliser uniquement un environnement de test isolé.

```sh
python -IB ops/isolated/pilot/build.py ../standard-dist --standard
STANDARD_TEST=1 CHROMIUM_PATH=/chemin/chromium python -Bu ops/isolated/pilot/check.py ../pilot-dist ../standard-dist
python -B ops/isolated/standard/local_pg.py
LAB=/chemin/lab python -B ops/isolated/standard/local_auth.py
node --test tests/profiles/test.mjs
src=$PWD
(cd ../standard-dist/runtime && PILOT_LOOPBACK=1 CHROMIUM_PATH=/chemin/chromium python -Bu "$src/test-ocr-modes.py")
```

Chromium simule Auth, Google PKCE et REST. La vérification de l’adresse, du fournisseur et du même UID précède le chargement. L’association d’identités relève de [Supabase](https://supabase.com/docs/guides/auth/auth-identity-linking), jamais d’une recherche cliente par adresse. Vérifier séparément la liaison réelle sur une même adresse vérifiée, le refus d’une autre identité pour le profil existant, la création indépendante et les sessions mobiles. Auth local teste les vrais codes de confirmation et de récupération, le refus après expiration ou réutilisation et le changement de mot de passe. Les tests PG injectent des claims fictifs, sans passer par PostgREST. Aucun test de délivrabilité, de charge ou de quota fournisseur réel.

## Conditions préalables à une décision distincte

1. Conserver les inscriptions fermées. Valider responsable, confidentialité, durée de conservation, suppression, support, mentions et écran de consentement. [Google](https://developers.google.com/identity/protocols/oauth2/production-readiness/policy-compliance) exige une page publique représentative et une politique de confidentialité accessible. Vérifier la maîtrise des domaines, les liens et la validation de marque requise dans la console avant de passer à une audience externe en production. Si le domaine Pages ou le callback pose problème, suspendre. Origine JavaScript https://dokfa-tracker.github.io et callback Web unique https://rkxitpawkrvswktkcmgo.supabase.co/auth/v1/callback pour ce client, scopes openid email profile, secret uniquement côté fournisseur. [Guide Google Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).
2. Dans Auth, Site URL https://dokfa-tracker.github.io/ et seule redirection https://dokfa-tracker.github.io/profiles/index.html sans joker. Email et Google actifs, confirmation obligatoire, anonyme et liaison manuelle désactivés. Vérifier politique de mot de passe (8 caractères minimum côté formulaire), changement d’adresse sécurisé et réauthentification. Codes de 8 chiffres, durée 3600 s, [modèles](https://supabase.com/docs/guides/auth/auth-email-templates) inscription et récupération avec {{ .Token }} sans lien ni suivi. Garder tout secret hors du client. Tester avec une boîte contrôlée sur projet isolé après accord.
3. Bloquer l’ouverture tant que l’expéditeur dédié [Brevo](https://developers.brevo.com/reference/createsender) et le Reply-To ne sont pas vérifiés, sans adresse personnelle. Contrôler SPF/DKIM/DMARC et réception. [SMTP](https://supabase.com/docs/guides/auth/auth-smtp) personnalisé, vérifier le plafond effectif (30 messages/h initialement), 60 s entre demandes et [limites par IP](https://supabase.com/docs/guides/auth/rate-limits), y compris vérification. Le délai local et le message 429 ne protègent pas l’API. Valider la stratégie anti-abus avant ouverture. [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha) non intégré, son activation exige une adaptation du formulaire, de la CSP et un nouvel examen de confidentialité. Ne pas l’activer seul.
4. Recontrôler [Brevo gratuit](https://www.brevo.com/pricing/) (300 messages/jour partagés) et [Supabase Free](https://supabase.com/pricing) (500 Mo base, 50 000 utilisateurs actifs/mois, 5 Go sortants hors cache). Les 2 Mio et 500 héros limitent un profil, sans garantir une capacité globale. Suivre volume base, trafic, erreurs 429 et échecs SMTP en agrégats. Fermer les nouvelles inscriptions avant saturation, sans forfait payant.
5. Sauvegarder en privé et chiffrer schéma ciblé, fonctions, politiques, triggers, ACL et données de progression et admission sous autorisation distincte. Le précédent export de structure vide ne suffit plus. Aucun export Auth, secret ou sauvegarde dans Git, journaux ou CI. Répéter la restauration isolée avec références FK de substitution et vérifier nombres, révisions et intégrité. Garder les JSON de secours privés. Vérifier le contrat du pilote, le propriétaire postgres, les droits de lecture du propriétaire sur les colonnes Auth de open.sql, la présence de session_id, le schéma privé non exposé, les droits par colonne et les politiques exactes. Stopper en cas d’écart.

## Bascule après accord explicite uniquement

1. Avec les inscriptions fermées, vérifier que tous les comptes confirmés existants sont autorisés à entrer. Appliquer open.sql transactionnellement. La fonction privée sans argument et à chemin vide vérifie la session et le compte sans accorder de lecture Auth aux clients. La RPC publique reste invoker. Vérifier les permissions, le refus visiteur, les révisions, la préservation du profil pilote et le refus intercomptes sur environnement isolé. Une session absente ou expirée bloque la synchronisation. Le stockage de confiance hors ligne reste lisible sur cet appareil personnel jusqu’à retrait local.
2. Vérifier provenance et 33 empreintes. Après revue distincte fusionner uniquement la diffusion validée, définir temporairement APPROVED_RELEASE_SHA au SHA exact de main, déclencher Filtered Pages manuellement et retirer la variable même en cas d’échec. Vérifier l’accueil invité, le panneau, le cache, les exports et la reconnexion du pilote. Ouvrir Allow new users to sign up en dernier après feu vert explicite. Vérifier création, confirmation, récupération, Google et deux appareils. Aucun transfert automatique. Exporter et vérifier le JSON invité avant copie vers un compte vide. Préférences et portraits restent locaux.
3. Incident — désactiver immédiatement les nouvelles inscriptions. En cas de risque sur les accès appliquer close.sql sans attendre. Sinon prévenir les utilisateurs d’exporter les modifications locales avant fermeture du portail. Le retour au contrôle du pilote conserve toutes les lignes et la liste initiale, sans révoquer les sessions Auth ni effacer les copies hors ligne. Vérifier le refus des autres UID et préserver les deux JSON en conflit. Sur branche neuve depuis la diffusion courante propre, exécuter la restauration ci-dessous et vérifier l’arbre avant un nouveau commit revu et le même processus manuel. Ne jamais forcer, vider les caches ou réimporter une sauvegarde par-dessus une révision récente.

```sh
old=409c72f89064d4400621cb9a514c78357361a461
git restore --source="$old" --staged --worktree -- .
test "$(git write-tree)" = "$(git rev-parse "$old^{tree}")"
```
