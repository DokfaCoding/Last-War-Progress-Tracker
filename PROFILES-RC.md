# V1.16.5-rc1 · Comptes facultatifs sur Pages

**État livré** — Invité uniquement. Dans `profiles/config.js`, enabled, google et signup sont faux et la clé est vide. Le code de test injecté sur loopback est ignoré sur Pages. Aucun changement serveur dans ce lot. Le chemin de compte reste inaccessible sans build autorisé. Le cache du module ne donne aucun droit.

## Ce que montrent les essais

- Recette privée distincte, selon le propriétaire sur Xiaomi et le contrôle serveur communiqué. Invitation par code à huit chiffres, mot de passe, récupération et sauvegarde validés. Après correction du secret Google côté fournisseur, un compte confirmé, identités e-mail et Google sur le même UID, unique profil toujours à la révision 3. Inscriptions fermées. Cette preuve ne couvre ni Pages ni la création publique.
- Simulation Chromium sur origine Pages interceptée, sans service worker dans ce test. Invité par défaut malgré injection, mot de passe, inscription OTP, refus serveur avant lecture, Google fermé sans ligne, première entrée autorisée sans ligne et reprise existante. À 390 px, largeur utile et largeur du document de 390 px dans les deux modes. Quatre visuels UR décodés avec les images distantes bloquées. Les rangs non UR utilisent les indicateurs prévus dans gearVisual. Cela ne garantit pas tous les visuels externes ni le rendu Android.
- Loopback séparé pour sessions simulées, conflit sur deux appareils, confiance et démarrage à froid, six langues, OCR et mise à jour PWA. Panneau, erreurs et actions de secours disponibles dans les six langues. Faire relire les traductions par des locuteurs avant ouverture. Aucun essai réel du nouvel accès serveur Pages.

## Recette finale et activation par étapes

1. **Audit en lecture seule, après accord.** Inventorier dans le projet principal les colonnes, types, valeurs par défaut et contraintes via information_schema.columns et pg_constraint, les droits de table et de colonne, pg_policies, pg_class.relrowsecurity, pg_trigger, fonctions exposées et droits EXECUTE. Vérifier les autres clients, anciennes politiques permissives, vues et RPC qui pourraient contourner les contrôles. Confirmer le statut des comptes autorisés sans modifier un invité ni supposer qu’une ligne existe. Sauvegarder schéma, réglages et données par procédure privée, tester la restauration sur copie isolée. Arrêt si contrat incompatible.
2. **Delta privé préparé, non appliqué.** Suivre [la procédure SQL et les critères de blocage](profiles/sql/README.md). Le contrôle de précondition complète la comparaison manuelle. Tester sur copie privée puis obtenir une autorisation distincte. Conserver le trigger de révision existant. Le nouveau trigger consomme la révision attendue. La nouvelle règle restrictive s’ajoute aux trois politiques du propriétaire. L’admission est vide par défaut, y compris pour le compte initial.
3. **Configurer uniquement après autorisation.** Garder inscriptions, anonymat et liaison manuelle fermés. Aucune reprise de configuration ou d’identité de recette. Vérifier SMTP, quotas, délais, confirmation obligatoire et modèles invitation, inscription et récupération avec `{{ .Token }}` sans lien. Tester code de 6 à 10 chiffres, zéro initial, refus, expiration, rejeu et rejet de l’ancien mot de passe. Le mot de passe reste requis à la connexion e-mail.
   - Origine JavaScript exacte `https://dokfacoding.github.io`, Site URL `https://dokfacoding.github.io/Last-War-Progress-Tracker/`. Confirmer sur l’entrée réelle le retour unique `https://dokfacoding.github.io/Last-War-Progress-Tracker/profiles/index.html` sans joker ni perte de la query. Callback du client Google Web `https://rkxitpawkrvswktkcmgo.supabase.co/auth/v1/callback`. Secret Google côté Auth seulement. Vérifier PKCE S256 dans le même onglet, scopes openid/profile/email, retour nettoyé, refus et expiration. Vérifier la liaison Supabase de même adresse vérifiée et l’UID inchangé. Le contrôle client après retour ne peut empêcher une création chez Auth. Tester le refus serveur de toute autre identité en mode fermé.
   - Auditer tous les contenus de cette origine Pages partagée, scripts, CSP, CORS, absence de journalisation des codes et jetons et caches. Un sous-chemin ne cloisonne pas localStorage. Bloquer si l’origine n’est pas maîtrisée. Tester en accès restreint avec clé publiable du projet cible uniquement et build dédié, enabled puis google, signup faux. Une URL Pages publique ne constitue pas une recette privée. En mode fermé, Google exige une sauvegarde existante. Valider d’abord l’accès e-mail et la création volontaire du premier profil.
4. **Migration joueur facultative.** Depuis l’accueil ou les réglages, exporter et vérifier le JSON invité avant de choisir explicitement une copie vers un compte vide ou un démarrage vierge. Conserver rain.hero.progress.v1. Exporter séparément les préférences, portraits et brouillons locaux. Vérifier historique, escouades, inventaire et OCR. Tester deux appareils et exporter les deux versions en conflit sans fusion silencieuse. Sur appareil personnel seulement, consentir à la reprise locale sans chiffrement supplémentaire. Fermer complètement, relancer hors ligne, modifier puis revalider en ligne avant synchronisation. Une révocation distante reste invisible hors ligne. Tester changement de compte, retrait de confiance et déconnexion.
5. **Ouverture sur permission distincte uniquement.** Après ces contrôles, coordonner admission serveur, inscription Auth et build signup. Vérifier un nouvel utilisateur e-mail et Google sans ligne initiale, puis une reconnexion du même UID. Incrémenter versions de cache et ressources ensemble, conserver id, scope, start_url et stockage. Vérifier ancienne PWA et installation neuve. Ne jamais inclure de clé privilégiée.

## Retour arrière

Suspendre les inscriptions. Si le delta est installé, verrouiller les accès des clients avec profiles/sql/lock.sql selon la procédure SQL. Exporter profils, deux copies des conflits et brouillons avant retrait de confiance. Fermer les éditeurs. Revenir au build invité avec cache neuf ou restaurer V1.16.4 complète, manifeste et worker compris. Recharger en ligne, fermer les anciens onglets, vérifier historique, inventaire et JSON. Ne pas désinstaller ni effacer les données. Les partitions de compte restent sur l’appareil, invisibles en V1.16.4. Conserver les lignes et les révisions. Restaurer uniquement les réglages et droits préalablement vérifiés sûrs, maintenir le refus en cas de doute.

## Reproduction locale

Avec Chromium dans CHROMIUM_PATH et Playwright, utiliser des profils synthétiques vierges.

    node test-sw.cjs
    node test-i18n.cjs
    node --test tests/profiles/test.mjs
    python tests/profiles/guest.py
    python tests/profiles/cold_start.py
    python tests/profiles/lab_test.py --mock
    python tests/profiles/oauth_test.py
    python tests/profiles/pages_test.py
    python test-i18n-browser.py
    python test-i18n-update.py /chemin/vers/V1.16.4
    python test-ocr-modes.py
    python test-power-offline.py /chemin/vers/V1.16.2

## Origine Pages partagée — condition bloquante avant ouverture

L’inventaire public GitHub du propriétaire a indiqué deux dépôts avec has_pages actif. Le site frère [Rain-VS](https://dokfacoding.github.io/Rain-VS/) répond à cette origine. Son index utilise deux scripts intégrés, la clé rain_vs_project_v2, un éditeur et un import JSON. Son worker ./sw.js utilise le cache rain-vs-app-v1. Le périmètre de navigation du worker et les noms de clés distincts ne protègent ni les autres caches ni les bases ni les clés du Tracker. Aucune modification de Rain-VS. Cet inventaire public ne prouve pas l’absence d’autres publications privées, redirections ou contenus déjà mis en cache.

Dans le Tracker, index.html charge les scripts locaux i18n, guides, portraits, stratégie, mur, inventaire, drone et hors ligne. design-preview.html contient aussi du JavaScript. Les modèles HTML des tests sont distincts du parcours. Les scripts du document principal, ses dépendances, les contributeurs pouvant livrer du contenu actif et tout autre chemin partagé sont dans le périmètre de confiance. Contrôler le contenu effectif de l’artefact Pages, les workflows, les droits de publication et les imports de tous les sites. Exclure du livrable public les tests, les scripts SQL et la prévisualisation. Vérifier notamment le traitement comme texte des noms et champs JSON avant affichage HTML dans chaque application. Vérifier les anciens workers et les dépendances externes. Aucun audit exhaustif des autres applications n’a été effectué.

Le panneau refuse le chargement en cadre et la configuration libre. Sur Pages, il coupe opener, ajoute une CSP limitant ses requêtes à l’API fixe et son cadre à l’index prévu, sans référent. Les préférences invitées sont lues par liste de clés connues sans parcourir le stockage partagé. Le profil est partitionné par UID. Ces mesures ne peuvent pas empêcher un script voisin de lire ou modifier les données locales, les brouillons IndexedDB ou les marqueurs de confiance. Même un profil verrouillé n’est pas chiffré. Le serveur RLS protège les accès serveur, pas les copies locales. **Garder les comptes désactivés tant que le propriétaire ne peut pas garantir la maîtrise et la revue de tous les contenus exécutables de cette origine.** Si ce contrôle est impossible, demander une décision sur l’isolation avant ouverture. Aucun déplacement dans cette candidate.
