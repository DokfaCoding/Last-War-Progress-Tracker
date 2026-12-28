# Pilote propriétaire sur origine dédiée

Le paquet se construit depuis cette source uniquement. La version invitée de référence est le commit 5c4a46a947de37e265bfd0e6cd19a0c06f8a9d4d de Dokfa-Tracker/dokfa-tracker.github.io. Les générateurs invité et OFF restent disponibles. Le générateur de ce dossier réutilise leurs sorties vérifiées et refuse toute dérive de leurs empreintes. Aucune modification du runtime de l'ancien site.

## Construction et contrôle hors services hébergés

Depuis un checkout propre, avec Python 3.12, Playwright Chromium, OpenSSL, Node et ImageMagick 7.1.1-43 Q16 x86_64 (les PNG sont épinglés). Définir CHROMIUM_PATH et utiliser un dossier de sortie neuf. GUEST désigne la racine du checkout de référence, incluant runtime/. Les tests Chromium utilisent des données fictives, des origines interceptées et un certificat temporaire limité au test. Le panneau répond sur /profiles/index.html et /profiles/. Le retour OAuth reste exclusivement /profiles/index.html.

```sh
export SRC=$PWD
python -IB ops/isolated/pilot/build.py ../candidate-pilot
export BUNDLE=$(realpath ../candidate-pilot)
python -Bu ops/isolated/pilot/check.py "$GUEST" "$BUNDLE"
(cd "$BUNDLE/runtime" && PILOT_LOOPBACK=1 python -Bu "$SRC/test-ocr-modes.py")
node --test tests/profiles/test.mjs
(cd "$BUNDLE/runtime" && sha256sum -c ../runtime.sha256)
```

L'icône provient du PNG Dokfa de 512 px vérifié. Pour une planche de contrôle, lancer dans un dossier de sortie distinct `bash ops/isolated/pilot/icons.sh "$PREVIEW_DIR" "$PREVIEW_DIR/masks.png"`. La grille présente les masques cercle, rectangle arrondi et superellipse, en 48, 64 et 96 px. Ne pas diffuser la planche dans le runtime.

## Conditions du pilote

La racine et /index.html restent invitées, même hors ligne sur appareil de confiance. Le propriétaire doit ouvrir directement https://dokfa-tracker.github.io/profiles/index.html pour accéder au compte. La page et la clé publiable sont publiques. La restriction de données est assurée par l'admission côté serveur, les droits et la RLS. L'absence de lien dans la racine n'est pas un contrôle d'accès.

- Maintenir inscriptions, accès anonyme et liaison manuelle fermés. Vérifier le contrôle exclusif de l'origine. Seul le projet principal est autorisé. Ne déclencher aucune inscription ou invitation depuis ce paquet.
- La confirmation initiale du propriétaire déjà invité utilise le code de type invite. La récupération utilise recovery. Un code reçu ne remplace pas le mot de passe. Seule une adresse confirmée et admise doit accéder aux données. Pour Google, saisir la même adresse et choisir Google. Le retour valide PKCE et les identités puis vérifie à nouveau le droit d'accès avant lecture. Une admission absente bloque le profil. Un compte admis sans ligne obtient le choix explicite de création ou de copie après export JSON et confirmation.
- Tester d'abord le refus sans admission. La confirmation et l'admission unique doivent être contrôlées séparément par l'administrateur autorisé. Sur téléphone, conserver l'invité, utiliser une progression fictive, vérifier les deux connexions sur le même compte, renouveler le mot de passe, tester la fermeture hors ligne et le retrait de confiance. Toute personne ayant accès à l'appareil de confiance peut consulter sa copie locale. Ne pas cocher sur appareil partagé. Les portraits et préférences restent locaux.
- Sur révision divergente, exporter les deux versions. Aucune fusion automatique. Ne jamais transmettre les fichiers exportés, codes ou sessions dans une issue.

## Diffusion et retour après autorisation distincte

Ne pas fusionner ce dépôt source pour publier. Vérifier le commit de provenance, les 33 chemins et les empreintes, puis comparer les fichiers au checkout de diffusion. Vérifier que la tête de distribution n'a pas changé depuis la revue. L'exécution manuelle exige main, le dépôt public exact et APPROVED_RELEASE_SHA égal au SHA final de main. Retirer l'autorisation après l'exécution, même en cas d'échec. Vérifier ensuite les octets servis et le cache sur un profil de test. Aucune exécution depuis une PR.

En cas d'incident, faire suspendre l'admission par l'opérateur autorisé. Sauvegarder les copies locales, les brouillons et les éventuels conflits avant une bascule planifiée. Le retour doit conserver le stockage. Dans une copie propre et dédiée du dépôt de diffusion, vérifier l'absence de changement concurrent, puis créer un nouveau commit sur une branche de retour, sans force.

```sh
git switch -c rollback/guest-reviewed origin/main
ref=5c4a46a947de37e265bfd0e6cd19a0c06f8a9d4d
git restore --source="$ref" --staged --worktree -- .
test "$(git write-tree)" = "$(git rev-parse "$ref^{tree}")"
git commit -m "Restore reviewed guest distribution"
```

Examiner et autoriser ce retour séparément. Il rétablit le workflow à 29 fichiers et son manifeste. Un commit seul ne modifie pas Pages. Vérifier le nouvel identifiant de main avant toute autorisation de diffusion. Fermer ensuite tous les onglets et rouvrir en ligne pour renouveler le worker. Ne pas désinstaller et ne pas effacer les données. L'invité ne lit pas les comptes. Les copies de confiance déjà hors ligne peuvent rester accessibles jusqu'à la reconnexion.
