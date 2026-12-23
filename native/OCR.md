## OCR local du prototype

Depuis native/, exécuter les commandes de préparation ci-dessus puis :

```sh
CHROMIUM_PATH=/chemin/chromium python test-ocr.py
```

Les changements concernent les copies Capacitor uniquement. Le service worker Pages et le site public conservent leurs dépendances réseau. npm ci doit avoir accès aux paquets ou à un cache préparé. Au démarrage du Tracker, le moteur reste chargé à la demande. Le paquet contient environ 10,6 Mio supplémentaires avant compression.

### Composants et licences

- [Tesseract.js 5.1.1](https://github.com/naptha/tesseract.js/tree/v5.1.1) et son worker, [tesseract.js-core 5.1.1](https://www.npmjs.com/package/tesseract.js-core/v/5.1.1) sous Apache-2.0. Les fichiers lstm.wasm.js intègrent le WASM, avec et sans SIMD. Aucun moteur legacy. Le worker dédié est autorisé uniquement sur la même origine. La page garde connect-src 'none'. Le worker charge ses ressources par chemins locaux explicites, sans cache de modèle IndexedDB.
- Les trois créations de worker utilisent eng avec OEM 1. La langue de l’interface ne change pas le modèle. [@tesseract.js-data/eng 1.0.0](https://www.npmjs.com/package/@tesseract.js-data/eng/v/1.0.0) est déclaré MIT. Le [conditionnement](https://github.com/naptha/tessdata) fournit 4.0.0_best_int/eng.traineddata.gz. Conserver également Apache-2.0 pour les [données anglaises Tesseract](https://github.com/tesseract-ocr/tessdata_best).
- Les binaires et le modèle public proviennent des paquets verrouillés. Aucun binaire ni modèle ajouté au dépôt. ocr-inputs.json vérifie les empreintes SHA-256, y compris les licences. ocr-licenses.txt rassemble les notices des distributions JS, des modules identifiés dans leurs source maps et de [Leptonica](https://github.com/DanBloomberg/leptonica/blob/master/leptonica-license.txt). buffer et ieee754 sont épinglés comme dépendances de développement pour leurs textes de licence. Conserver ces avis, les attributions et les conditions Apache, MIT et BSD lors de toute redistribution. Ces autorisations ne couvrent pas les visuels du jeu.

### Portée des contrôles

Le test compare dans deux contextes Chromium vierges le chargement du Tracker web et le lot Android. Les URL jsDelivr de référence sont interceptées et reçoivent les mêmes octets npm, sans joindre le CDN. Seuls les scripts web nécessaires au parcours sont utilisés avec les portraits filtrés. Les autres requêtes distantes sont refusées. Les ressources locales sont servies en mémoire par Playwright et le signal hors ligne du navigateur est simulé. Le test porte sur le chargement et la parité à versions fixes, sans mesure de disponibilité du CDN.

- Progression → Importer le mur : PNG synthétique créé en mémoire. Trois valeurs attendues et lues dans les deux versions, 12345678, 23456789 et 34567890. Aucune confirmation d’écriture. La clé de progression reste inchangée.
- Rapports et inventaire : test numérique du worker partagé brOCR, plus un essai explicite du cœur sans SIMD. Les écrans réels, la segmentation, les glyphes, les coffres et la reconnaissance des noms restent à tester séparément.
- Mur défensif avec portraits : worker séparé de wall-scan.js redirigé localement. Analyse des identités et niveaux non validée. Le modèle appris distant, les contributions et les variantes de portraits de joueurs restent exclus.
- Drone : reconnaissance visuelle locale indépendante, inchangée et non testée ici.

La synchronisation vérifie les deux copies des ressources. Sur WebView réelle, contrôler les chemins de worker, les types MIME, la lecture de .gz sans double décompression, la mémoire et le mode avion à froid. Ni installation Android ou iOS, ni import de capture réelle, ni validation de tous les modes.
