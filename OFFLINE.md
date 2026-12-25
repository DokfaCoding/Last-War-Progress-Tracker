# Offline release checklist

The web app is a PWA from version 1.16.1. All local profile keys, loading, saving, reset and import/export are unchanged. Cache Storage stores only the versioned public app shell, not player data or remote APIs. First load and OCR libraries may need the internet. Storage persistence is optional; JSON backups remain important. Installed web apps may have different storage isolation depending on platform/browser.

For **every release**, update `RELEASE` in `sw.js` to match the version in `index.html`, and keep `REQUIRED` in sync with all local runtime scripts (including query strings) and bundled assets. A worker activates only after the app's open tabs have closed; do not call `skipWaiting()` on install. Test with `node test-sw.cjs` and test a real mobile offline launch before wider distribution.

Next step: authenticated, separate account storage with optimistic revision checks, explicit linking of existing local profile and conflict resolution. No account is required to use the PWA.

## V1.16.3 — puissance du mur

Dans V1.16.2, Progression → Importer le mur détecte les lignes localement mais charge ensuite Tesseract.js sur jsDelivr. À froid hors ligne, le script échoue avant la création du worker. Le message générique de reconnaissance incomplète masque cette erreur. Même avec le script déjà chargé, les chemins par défaut du worker, du moteur et du modèle dépendent du réseau ou d’un cache antérieur.

Le lecteur de puissances partagé utilise désormais les fichiers de même origine sous `assets/ocr/5.1.1/`. Aucun changement de découpage, seuil, paramètre de reconnaissance, délai ou sauvegarde. Les autres lecteurs (rapports, inventaire, identification des héros du mur) peuvent encore nécessiter Internet. Le test porte sur la progression des puissances uniquement.

- Sources identiques au paquet préparé par `native/ocr.mjs` et `native/ocr-inputs.json` au commit be67c26c10fc4ec9000ae9a671494d445501c562. Tesseract.js et tesseract.js-core 5.1.1 (Apache-2.0), worker direct, deux moteurs LSTM avec WASM intégré (SIMD ou standard), @tesseract.js-data/eng 1.0.0 (paquet MIT, données Apache-2.0, 4.0.0_best_int). Conserver les avis et licences dans ocr-licenses.txt.
- Six fichiers supplémentaires, 11 068 087 octets avant compression HTTP, environ 5 946 033 octets si gzip niveau 6 sauf modèle déjà compressé. Le transfert réel dépend du serveur. Prévoir aussi la coexistence temporaire des deux caches. Les empreintes SHA-256 de sw.js sont vérifiées à l’installation par Request.integrity. Servir les octets originaux sans transformation du modèle gzip. En cas de téléchargement incomplet, le nouveau worker échoue sans retirer la version active.
- Ouvrir en ligne, attendre la fin du téléchargement, fermer toutes les fenêtres et tous les onglets du Tracker puis rouvrir et vérifier V1.16.3. Pour une première installation, rester connecté jusqu’à la prise de contrôle par le service worker. Ne pas effacer les données du site. Après éviction du cache, une connexion peut être nécessaire. En cas de retour arrière, rétablir la version complète V1.16.2, y compris son sw.js, et refaire le cycle en ligne. Conserver un export JSON de précaution.

Avec Node, Python, Playwright et Chromium, depuis la racine de la candidate, en remplaçant ../v162 par une copie propre de 65494d8 :

```sh
node test-sw.cjs
python test-i18n-update.py ../v162
python test-power-offline.py ../v162
```

CHROMIUM_PATH permet de préciser le navigateur. Le dernier test utilise un serveur local sans cache HTTP, une capture dessinée en mémoire et un contexte mobile 375 × 760. Il reproduit la panne, teste une mise à jour et une installation neuve avant le premier import hors connexion, puis un import en ligne. Vérifier sur Android réel avant diffusion, notamment les performances sur appareil sans SIMD et la distribution des fichiers par Pages.
