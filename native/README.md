# Aperçu Capacitor local

Base testée [PR 8, b71160e](https://github.com/DokfaCoding/Last-War-Progress-Tracker/commit/b71160e10dd2e0b4860cf2e14e65c8b0bf68e3cf). Les deux plateformes reprennent le même index et les mêmes scripts que Pages. Aucun compte, client de synchronisation ou serveur de développement. L’identifiant com.example.lwpt.preview est temporaire.

## Préparer les projets

Depuis ce dossier, dans une copie propre, avec [Node 24 ou plus](https://capacitorjs.com/docs/getting-started/environment-setup) et un shell Unix :

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run android:prepare
npm run ios:prepare
```

Capacitor 9.2.1 est épinglé pour le CLI, le cœur et les deux plateformes. Ces commandes créent les projets manquants puis exécutent [cap sync](https://capacitorjs.com/docs/basics/workflow). Les dossiers android, ios et www sont générés et ignorés. Ne pas y conserver de changements manuels. Utiliser un environnement de build propre. Regrouper les versions mobiles sur un même commit audité. Une publication Pages ne met pas à jour les binaires.

- [Android](https://capacitorjs.com/docs/android) dès API 26 pour Capacitor. Le projet généré compile et cible API 37 avec Gradle 9.8.2. Utiliser Android Studio, son JDK compatible et le SDK avec ANDROID_HOME configuré. Exécuter `npm run android:debug` pour assembleDebug. Sortie attendue dans android/app/build/outputs/apk/debug/. Signature de débogage automatique uniquement. Le premier build peut télécharger Gradle et des dépendances. Aucun APK produit sur le poste Linux sans SDK, javac, adb ni émulateur.
- [iOS](https://capacitorjs.com/docs/ios) dès 16 pour Capacitor. Projet Swift Package Manager généré et copie vérifiée sous Linux. Compilation et simulateur nécessitent macOS et Xcode 27 ou plus. Confirmer les cibles, la résolution des dépendances, les permissions et la signature avant distribution.
- Ces minima décrivent le conteneur. Tester aussi les API JavaScript du Tracker et le rendu sur les versions réelles de System WebView et WKWebView.

## Contenu et réseau

inputs.json autorise douze sources par nom et SHA-256. Réexaminer chaque changement avant de mettre à jour les empreintes. stage.mjs ajoute preview.js et prépare uniquement la copie locale. prepare.mjs compare les treize fichiers octet par octet après synchronisation et tolère deux marqueurs Cordova vides. Aucun parcours récursif du dépôt. Aucun brouillon, test, export personnel, cliché de contribution ou fichier de configuration privé dans www.

La copie conserve 31 portraits de base attribués au wiki, les illustrations intégrées d’équipement et de drone et l’icône web. Elle écarte les variantes de portraits provenant de joueurs et les quatre exemples de captures. Cela peut réduire la reconnaissance de certaines apparences. Valider la provenance et les droits de chaque visuel, marque et icône avant diffusion. Les ressources natives du modèle Capacitor restent provisoires.

Le contenu embarqué remplace le manifeste et le service worker de Pages. La [configuration](https://capacitorjs.com/docs/config) ne charge aucune URL distante. Une politique de sécurité bloque les connexions, scripts distants, images externes et workers dans la page. Le code en ligne reste nécessaire à cet index. Le panneau de contribution est masqué, la destination et la clé publique sont retirées. Les liens externes ouverts volontairement nécessitent toujours Internet.

Les parcours qui chargent Tesseract.js 5.1.1 sur jsDelivr nécessitent aussi son worker, le cœur WASM et les données linguistiques. Ces dépendances, les icônes distantes et le modèle OCR distant ne sont pas disponibles dans cet aperçu, même connecté. Les traitements locaux restent à qualifier. Aucun résultat OCR réel validé. Avant activation, examiner licences, taille, chemins locaux, sécurité du bridge et consentement.

## Transfert et vérification

Pages, https://localhost sur Android et capacitor://localhost sur iOS ont des stockages distincts. Depuis Pages, exporter le JSON invité dans Réglages et en conserver une copie. Dans l’application, continuer en invité, sauvegarder tout profil local existant, importer le fichier dans Réglages et confirmer son remplacement. Comparer les escouades, l’historique et les stocks avant de supprimer quoi que ce soit. Aucun transfert automatique sur le même téléphone. Ne compter ni sur les préférences ni sur les portraits personnalisés hors export.

Le [stockage WebView](https://capacitorjs.com/docs/guides/storage) peut être effacé. Garder schéma, hôte et identifiant stables pour les mises à jour. Android demande allowBackup=false, sans garantie contre toutes les migrations constructeur. Tester également sauvegarde iOS, purge système et réinstallation. Conserver des exports externes.

Avec Playwright Python et Chromium installés, donner le chemin d’une copie Pages V1.16.1 (77b7fee) :

```sh
CHROMIUM_PATH=/chemin/chromium python test-preview.py /chemin/vers/pages
```

Le test sert les fichiers locaux par interception et refuse le réseau externe. Le signal navigator.onLine est simulé séparément car Chromium peut le laisser actif avec les routes interceptées. Il exporte via l’interface Pages un profil synthétique, vérifie une origine vide, importe par le sélecteur de fichier avec confirmation, compare les trois escouades, deux relevés de puissance et les ressources, parcourt douze rubriques en six langues, ferme Chromium puis recharge le même profil avec un lot marqué comme mis à jour. La copie iOS sert uniquement de deuxième lot web sous la même origine. Le navigateur source doit rester intact.

À reproduire sur appareils avec deux builds signés de test de même identité et versions croissantes, en mode avion après transfert. Vérifier le sélecteur de fichiers, l’export Blob vers un emplacement récupérable, la fermeture forcée, la mise à jour sans désinstallation, le retour système, les zones sûres et le clavier. La simulation Chromium ne valide ni ces mécanismes natifs ni l’installation. Ne pas distribuer avant cette recette et la revue des droits et de la confidentialité.
