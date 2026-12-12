PokémonTunisie — Mise à niveau professionnelle
===============================================

Contenu de l'archive :
- index.html  : Structure complète avec panier, aperçu rapide, filtres et sections de confiance.
- style.css   : Thème officiel inspiré Pokémon Center (Or Électrique, Rouge Pokéball, Bleu Dresseur).
- script.js   : Gestion dynamique du catalogue, panier multi-articles WhatsApp, favoris et modales.
- products.js : Votre catalogue exact d'articles, prix, catégories et chemins d'images d'origine.

Installation :
1. Décompressez les fichiers dans votre dossier principal (où se trouve déjà votre dossier `images/`).
2. Remplacez `index.html`, `style.css` et `script.js` (gardez votre dossier `images/` intact).
3. Ouvrez `index.html` dans votre navigateur ou déployez sur votre hébergement.


Open-source review files:
- LICENSE: BSD-3-Clause License (OSI-approved).
- CODE_OF_CONDUCT.md: Contributor Covenant-based Code of Conduct.
- The website footer links directly to both documents and to Netlify.

GitHub + Netlify publication (required to complete the review):
1. Create a PUBLIC GitHub repository and upload the contents of this archive to its root.
2. In Netlify, open the existing PokémonTunisie site and go to Site configuration > Build & deploy > Continuous deployment.
3. Connect that site to the new public GitHub repository and authorize access. For a plain static site with index.html at the repository root, leave the build command empty and set the publish directory to the repository root (or `.` if requested).
4. Confirm the Netlify site is deploying from that repository. A link in the website alone does not replace this Netlify repository connection.
