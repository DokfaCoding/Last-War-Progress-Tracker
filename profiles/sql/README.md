# Pilote fermé · procédure à approuver

Aucun fichier de ce dossier n’est une migration automatique. Aucun changement d’Auth, d’inscription, de FK, de limite, de modèle OCR ou de compte invité. Ne pas exécuter la fixture sur un service. Ne pas utiliser de client privilégié embarqué.

## Avant exécution

1. Reconfirmer la cible, le rôle de maintenance autorisé et l’absence de clients actifs. Garder inscriptions et build fermés. Le relevé transmis indiquait zéro progression et un invité non confirmé. Ne jamais confirmer, supprimer ou recréer cet invité pour la migration. Si le relevé diffère, arrêter et revoir le delta.
2. Conserver hors dépôt et hors journaux une sauvegarde privée chiffrée du DDL, politiques, ACL de table et de colonne, fonctions, triggers, dépendances et configuration d’exposition. Vérifier le point de restauration existant et tester la reconstruction sur copie isolée. Avec zéro ligne, aucune exportation de comptes ou de secrets Auth n’est nécessaire. Si la table a été alimentée entre-temps, prévoir une sauvegarde cohérente des lignes et révisions avec leurs références, et sa restauration vérifiée avant accord. Aucun besoin d’activer une option payante. Conserver aussi les JSON et les éléments locaux des appareils.
3. Comparer les définitions complètes avec pg_get_constraintdef, pg_get_triggerdef, pg_get_functiondef, pg_policies, pg_default_acl et les droits effectifs. Les contrôles dans up.sql ne prouvent pas l’équivalence sémantique. Vérifier user_id UUID clé primaire par défaut auth.uid(), FK auth.users(id) ON DELETE CASCADE existante, revision bigint initiale 1 positive et updated_at timestamptz now(). Vérifier JSONB objet version 1, tableau heroes de 500 maximum, 2 097 152 octets de payload::text et IS TRUE. Les trois politiques authenticated doivent imposer propriétaire et refus anonyme. Aucun autre chemin d’écriture, privilège hérité, vue, RPC ou droit de contournement. Vérifier que le seul trigger est BEFORE UPDATE FOR EACH ROW invoker sans condition, chemin vide, incrémentant une seule fois et datant la ligne, sans changer les autres colonnes. Un libellé de défaut différent ou un second trigger bloque volontairement le script.
4. Vérifier la présence de auth.users.email_confirmed_at, is_anonymous, banned_until et deleted_at et la lecture autorisée de ces seuls attributs pour le contrôle administratif. Vérifier auth.uid(), le claim signé is_anonymous explicitement faux et l’absence d’exposition de lwpt_private via Data API. Vérifier les privilèges par défaut du créateur, y compris d’éventuels rôles supplémentaires. Pas de droit CREATE client. Examiner [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) et [sécurisation de l’API](https://supabase.com/docs/guides/api/securing-your-api).

## Application conditionnelle après accord

Exécuter up.sql en entier dans une transaction, avec arrêt sur erreur. La limite d’attente du verrou est de quatre secondes. En cas d’échec vérifier ROLLBACK et le catalogue, sans forcer. L’admission reste vide. Vérifier que la RPC sans paramètre renvoie NULL pour un utilisateur non admis, que le rôle anon ne peut pas l’appeler et que le REST direct ne rend aucune ligne. Le seul nouveau droit d’écriture client concerne expected_revision, nulle au repos. Toute mise à jour exige le texte décimal exact de OLD.revision. PT400 indique l’absence et PT409 le conflit. La politique restrictive et les droits du propriétaire s’appliquent même sans appel préalable à la RPC.

Après confirmation réelle et autorisation du pilote, le responsable pourra lier un paramètre UUID dans son canal administratif privé, sans substitution dans un fichier ni journal. Instruction préparée à part, jamais dans le client :

    INSERT INTO lwpt_private.admission(uid) VALUES ($1::uuid);

Le trigger invoker consulte Auth au moment de l’admission. Une confirmation absente, un compte anonyme, supprimé ou suspendu sont refusés. Le client valide aussi l’identité en ligne. La RPC ne relit pas auth.users à chaque requête. En cas de suspension, retrait de confirmation ou révocation, retirer d’abord l’admission par paramètre privé avec DELETE FROM lwpt_private.admission WHERE uid=$1::uuid, vérifier le refus avec la session précédente puis gérer la session Auth selon autorisation. Ne jamais supprimer le compte pour révoquer le pilote, vu la cascade existante. Une session JWT déjà émise peut rester valide. Si le retrait coordonné ne peut être garanti, bloquer le pilote. Aucune admission automatique des futures inscriptions.

Vérifier en environnement isolé le cache PostgREST après notification, les refus directs et intercomptes, puis deux sessions concurrentes à même révision. Un succès et un conflit sont requis. Refaire le test sur les clients mobiles autorisés avant toute ouverture. Ne jamais copier de JWT ou de profil dans les traces.

## Inverse de sécurité

Après installation réussie seulement, exécuter lock.sql en entier. Ce retour arrière ferme la lecture et l’écriture API, retire les droits de colonne et de RPC, et ajoute une politique restrictive de refus. Il conserve la liste privée, les lignes, les contraintes et le garde de révision. Restaurer les anciens droits rouvrirait les écritures sans précondition. Aucune suppression de colonne, table ou donnée. Vérifier le commit et tester à nouveau les droits, y compris avec une session déjà ouverte. Si la transaction échoue, le verrouillage n’est pas acquis. Maintenir le build fermé et faire contrôler les droits hérités. Aucun déverrouillage automatique, ne pas rejouer up.sql. La réouverture nécessitera un delta revu séparément.

## Preuve locale

Depuis la racine, utiliser Node et un dossier temporaire hors dépôt.

    tmp=$(mktemp -d)
    npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund @electric-sql/pglite@0.3.14
    cp tests/profiles/delta.mjs "$tmp/"
    node "$tmp/delta.mjs"

PostgreSQL WASM en mémoire, rôles et fonctions Auth synthétiques. Les noms de politiques et le corps du trigger initial sont reconstruits selon l’inventaire, pas extraits de la production. Le test inclut une dérive de droits, deux identités, admission confirmée, refus direct, révisions manquantes et périmées, limites et comparaison des deux lignes après verrouillage. Une seule connexion séquentielle. Ne valide ni concurrence réelle, ni PostgREST, ni restauration d’une sauvegarde hébergée.
