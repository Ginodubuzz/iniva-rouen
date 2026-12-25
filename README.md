# INIVA — Maison du Bien-Être · Rouen

Site vitrine statique, sans dépendance ni build, pour **INIVA — Maison du Bien-Être** à Rouen.
Univers « écrin botanique contemporain » : ivoire, sable, cacao, or, sauge et rose poudré ; titres en Cormorant Garamond, textes en Jost ; archi centrale, fil d'or au défilement et animations sobres.

- **Site en ligne** : https://ginodubuzz.github.io/iniva-rouen/ (GitHub Pages, dépôt `Ginodubuzz/iniva-rouen`)
- **WhatsApp / téléphone** : 07 46 42 57 38 → `https://wa.me/33746425738` et `tel:+33746425738`
- **Horaires affichés** : 16h00 – 19h30 (les jours ne sont pas précisés)
- **Adresse** : `xxxxxxxxx` (provisoire, à remplacer)
- **Boissons signature** : offertes et incluses à l'accueil, sans supplément
- **Mention obligatoire** : « Prestations de bien-être et de confort, non médicales. »

> Tous les éléments non fournis (adresse exacte, avis, note Google, identité juridique, e-mail, hébergeur, réseaux sociaux, conditions des bons cadeaux, jours d'ouverture) sont volontairement laissés sous forme de placeholders `xxxxxxxxx` ou d'emplacements dédiés. Rien n'a été inventé.

---

## 1. Aperçu rapide

Ouvrez simplement `index.html` dans un navigateur : le site fonctionne sans serveur ni compilation (contenus, liens WhatsApp et téléphone, animations, fenêtres).

Pour un rendu rigoureusement identique à la production, ouvrez-le via un petit serveur local : certains navigateurs (Chrome notamment) bloquent le chargement des polices locales depuis `file://` pour des raisons de sécurité — l'affichage reste lisible avec les polices de secours, mais pas exactement celui prévu.

```bash
cd INIVA
python3 -m http.server 8000
# puis http://localhost:8000
```

### Mise en ligne (GitHub Pages)

Le site est hébergé sur **GitHub Pages** : dépôt public `Ginodubuzz/iniva-rouen`, branche `main`, dossier racine `/`.
URL : **https://ginodubuzz.github.io/iniva-rouen/**

Pour publier une mise à jour depuis le dossier `INIVA/` :

```bash
cd INIVA
git add -A
git commit -m "Mise à jour du site INIVA"
git push origin main
```

GitHub Pages republie automatiquement le site en une à deux minutes. Le dossier étant aussi autonome, il peut être déposé tel quel sur n'importe quel autre hébergement statique (OVH, Netlify, Vercel, Infomaniak…) sans variable d'environnement ni build.

---

## 2. Arborescence

```text
INIVA/
├── index.html                  Page unique (hero, La Maison, 10 rituels, relaxologie, accueil, bon cadeau, avis, étapes, FAQ, CTA, footer)
├── mentions-legales.html       Mentions légales (placeholders juridiques)
├── confidentialite.html        Politique de confidentialité (RGPD, WhatsApp, cookies, droits)
├── robots.txt                  Indexation + URL du sitemap (GitHub Pages)
├── sitemap.xml                 Plan du site (3 pages, lastmod à ajuster)
├── css/
│   └── style.css               Tout le style (mobile first, variables CSS, aucune dépendance)
├── js/
│   ├── config.js               Réglages simples : téléphone, adresse, horaires, réseaux, analytics
│   └── main.js                 Menu, réservation WhatsApp, question, FAQ, animations, tracking
└── assets/
    ├── fonts/                  6 fichiers WOFF2 auto-hébergés (Cormorant Garamond + Jost)
    ├── images/                 Images optimisées WebP/JPG/PNG + favicons + image Open Graph
    └── originaux/              Les 12 visuels fournis, non retouchés (référence)
```

### Visuels

| Fichier optimisé | Usage sur le site |
| --- | --- |
| `interior-{800,1152}.webp` | Hero (arche) + préchargement |
| `portrait-blanc-{560,768}.webp` | Section « La Maison » (portrait principal, photo en pull blanc — même original que les avatars) |
| `detail-wood-{560,864}.webp` | Vignette « La Maison » + visuel « Comment réserver » |
| `portrait-cream-{240,480,768}.webp` | Avatars (hero, signature) |
| `detail-candle-{640,997}.webp` | Visuel « Relaxologie — Les Parenthèses INIVA » (arche) + appel à l'action final |
| `drink-chaud-{640,864}.webp` | Les deux boissons chaudes (nouveau visuel commun, recadré sans logo ni texte incrusté) |
| `drink-detox-{640,864}.webp` | L'Eau Botanique Détox (recadrage sans logo ni texte incrusté) |
| `affiche-tarifs-{720,864}.webp` | Fenêtre « Voir l'affiche des tarifs » |
| `logo-iniva-800.webp`, `logo-emblem.webp`, `logo-emblem-transparent.webp` | Logo, sceau du hero, carte cadeau |
| `og-iniva.jpg` (1200×630) | Partage social (Open Graph / Twitter) |
| `favicon.ico`, `favicon-{32,192}.png`, `apple-touch-icon.png` | Icônes d'onglet et d'écran d'accueil |

Les originaux sont conservés dans `assets/originaux/`. Les versions servies sont en WebP (qualité 78–82), avec `width`/`height`, `srcset`/`sizes` et `loading="lazy"` hors hero.

---

## 3. Fonctionnement de la réservation WhatsApp

- Chaque bouton « Réserver », « Offrir un bon cadeau », « Composer mon duo », etc. est un **vrai lien `https://wa.me/33746425738?text=...`** avec message prérempli (sans `target="_blank"`, pour fonctionner aussi dans les navigateurs intégrés et aperçus mobiles). Sans JavaScript, il ouvre directement WhatsApp.
- Avec JavaScript, le clic ouvre une **fenêtre de réservation** (`<dialog>`) : choix du rituel, prénom, date, heure, mot libre (tous facultatifs sauf le rituel). Le message est construit dans le navigateur puis WhatsApp s'ouvre (nouvel onglet si le navigateur l'autorise, sinon même onglet). Un bouton de secours « Ouvrir WhatsApp » et un bouton « Copier le message » sont affichés.
- Robustesse : si `showModal()` est indisponible ou bloqué (anciens navigateurs, aperçus intégrés), les fenêtres s'ouvrent en mode de repli et les liens WhatsApp restent fonctionnels ; si l'ouverture d'un nouvel onglet est bloquée, le message s'ouvre dans le même onglet.
- Le champ **date/heure** est masqué pour « Bon cadeau INIVA ».
- Contrôles côté navigateur : date passée refusée, heure hors 16h00–19h30 refusée. Le formulaire utilise `novalidate` pour afficher des messages français compréhensibles.
- **Aucune donnée n'est envoyée à un serveur ni stockée** par le site. Tout reste local jusqu'à l'envoi dans WhatsApp.
- Le formulaire « Une autre question ? » (FAQ) prépare de la même façon un message WhatsApp ; des raccourcis (chips) préremplissent le champ.
- WhatsApp n'offre pas d'URL officielle d'appel : le site propose donc deux actions distinctes — **« Écrire sur WhatsApp »** (`wa.me`) et **« Appeler »** (`tel:+33746425738`), visibles dans la barre mobile, le CTA final et le pied de page.

### Si vous changez de numéro

Le numéro apparaît à plusieurs endroits, volontairement, pour que les liens fonctionnent sans JavaScript :

1. `js/config.js` → `phone` (format international sans `+` ni espace) et `phoneDisplay`.
2. Dans `index.html`, `mentions-legales.html`, `confidentialite.html` : rechercher/remplacer `33746425738` (liens `wa.me`, `tel:`) et `07 46 42 57 38` (textes), ainsi que dans le JSON-LD.
3. `js/main.js` → `DEFAULT_CONFIG.phone` et `DEFAULT_CONFIG.phoneDisplay`.

---

## 4. À compléter avant la mise en ligne

### 4.1 Coordonnées et identité

| Élément | Où le modifier |
| --- | --- |
| Adresse exacte | `js/config.js` → `address` (reportée automatiquement dans les textes `data-iniva="address"`). Compléter aussi à la main : le JSON-LD `streetAddress` et la réponse FAQ JSON-LD de `index.html` (rechercher `xxxxxxxxx`). |
| Prénom / nom de la praticienne | `js/config.js` → `practitionerName` (ou remplacer le texte directement dans `index.html`, section « La Maison »). |
| Jours d'ouverture | Non renseignés (seuls les horaires 16h00–19h30 sont affichés). Ajouter si souhaité dans `js/config.js` (`hours`) et dans le JSON-LD `openingHoursSpecification` — à ne faire que si l'information est confirmée. |
| Réseaux sociaux | Instagram est renseigné : `https://www.instagram.com/iniva_maison_du_bien_etre/` (dans `js/config.js` → `social.instagram`, `js/main.js` et le lien de secours du pied de page `index.html`, plus `sameAs` du JSON-LD). Facebook n'est pas affiché tant qu'aucune URL n'est fournie (`social.facebook` vide) ; pour l'ajouter, compléter l'URL et réintroduire une icône `data-iniva="facebook"` dans le pied de page. |

### 4.2 Contenus à remplacer (emplacements visibles)

- **Avis clients** — section `#avis` dans `index.html` : 3 cartes avec « À compléter ». Remplacer les textes entre guillemets, les noms `xxxxxxxxx`, l'initiale de l'avatar, puis supprimer `<span class="placeholder-tag">À compléter</span>`. Ne publier que de vrais avis, avec l'accord des personnes.
- **Note Google** — même section : `Note Google : xxxxxxxxx` et le lien « Trouver INIVA sur Google » (actuellement une recherche `INIVA Rouen`). Remplacer par la note réelle et l'URL de la fiche Google Business Profile. Ne pas ajouter de balisage `aggregateRating` sans avis vérifiables.
- **Conditions du bon cadeau** — section `#bon-cadeau` : le site indique aujourd'hui « Conditions et validité communiquées directement par INIVA sur WhatsApp. » Si vous souhaitez afficher des conditions (durée de validité, non-remboursable, report, perte…), ajoutez-les à cet endroit après validation.
- **Titre de la praticienne** — « Praticienne bien-être » est un intitulé générique. Ajustez-le si un intitulé précis est souhaité (sans revendication de titre réglementé).

### 4.3 Pages légales

Dans `mentions-legales.html` et `confidentialite.html`, remplacer tous les `xxxxxxxxx` :

- forme juridique, nom/prénom de l'exploitant·e, adresse, e-mail, SIREN/SIRET, RCS, TVA, responsable de publication, assurance RC pro, médiateur de la consommation ;
- hébergeur (nom, adresse, téléphone, site) et durée de conservation des journaux techniques ;
- crédits photographiques, date de dernière mise à jour ;
- durées de conservation des demandes WhatsApp/téléphone (la politique suggère des exemples entre parenthèses à adapter) ;
- dans `confidentialite.html`, vérifier le tableau des traitements et la section « Cookies et mesure d'audience » si vous activez un outil de mesure.

Les pages légales sont fournies comme structure sérieuse mais **ne remplacent pas une relecture juridique** adaptée à votre situation.

### 4.4 Domaine et SEO local

Le site est actuellement en ligne à l'adresse **https://ginodubuzz.github.io/iniva-rouen/**, déjà reportée dans `canonical`, `og:url`, `og:image`, `twitter:image`, le JSON-LD, les pages légales, `robots.txt` et `sitemap.xml`.

1. **Passer plus tard sur un domaine personnalisé** (ex. `https://iniva-rouen.fr`) : ajouter le domaine dans GitHub (Settings → Pages → Custom domain), puis remplacer `https://ginodubuzz.github.io/iniva-rouen` par le nouveau domaine dans :
   - `index.html` : `canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD (`@id`, `url`, `image`, `logo`) ;
   - `mentions-legales.html` et `confidentialite.html` : `canonical` ;
   - `robots.txt` et `sitemap.xml` (ajuster aussi `lastmod` au format `AAAA-MM-JJ`).
   Penser aussi à mettre à jour l'image `og:image` (`assets/images/og-iniva.jpg`) si le visuel de partage change.
2. Déclarer le site sur **Google Search Console** et créer / réclamer la fiche **Google Business Profile** (catégorie, adresse, horaires 16h00–19h30, lien WhatsApp, photos, description reprenant « Prestations de bien-être et de confort, non médicales »).
3. Le JSON-LD de `index.html` décrit déjà `HealthAndBeautyBusiness` (adresse, téléphone, catalogue des 10 rituels + option Duo + 4 formules de relaxologie) et une `FAQPage`. Vérifiez ces données avec le test des résultats enrichis de Google après mise en ligne. `HealthAndBeautyBusiness` est un type approprié pour une activité de bien-être non médicale ; ne pas utiliser `MedicalBusiness` ni de mentions de soins médicaux.
4. Une fois le domaine en HTTPS actif, contrôlez que l'image `og-iniva.jpg` est bien accessible à l'URL indiquée (elle sert aux aperçus WhatsApp / réseaux).

---

## 5. Mesure d'audience (sans cookies par défaut)

- Par défaut, **aucun script externe, aucun cookie, aucun bandeau** : le site ne charge que ses propres fichiers.
- `main.js` expose une fonction `track()` qui pousse des événements dans `window.dataLayer` (compatible GTM) et, si présents, vers `window.plausible(...)` / `window.umami.track(...)`.
- Événements émis : `booking_open`, `booking_submit`, `whatsapp_click`, `call_click`, `question_submit`, `faq_open`, `poster_open`, `menu_open`, `social_click`, `google_reviews_click`.
- **Activer Plausible (sans cookies)** : dans `js/config.js`, renseigner
  ```js
  analytics: { provider: 'plausible', domain: 'votre-domaine.fr' }
  ```
  Le script `https://plausible.io/js/script.js` n'est alors chargé qu'à cette condition. Mettre à jour `confidentialite.html` (§ Cookies et mesure d'audience) pour le mentionner.
- Pour GTM ou un autre outil : ajoutez le conteneur dans `index.html` et utilisez les événements `dataLayer` déjà émis. Dans ce cas, mettez à jour la politique de confidentialité et ajoutez, si nécessaire, un dispositif de consentement.
- Les clics sur les liens `wa.me` sans ouverture de fenêtre (pied de page, barre mobile, bouton flottant) sont suivis par `whatsapp_click` avec la source (`data-track`).
- Le bouton WhatsApp flottant (bureau) s'efface automatiquement lorsque le bas du pied de page est visible, pour ne jamais recouvrir les liens « Mentions légales · Confidentialité ».

---

## 6. Modifier les prestations et les tarifs

Les prestations sont volontairement écrites **en dur dans le HTML** pour rester lisibles sans JavaScript. Pour ajouter, retirer ou modifier un rituel, mettez à jour :

1. `index.html` → section `#rituels` : la carte `<article class="ritual">` (icône du sprite, numéro, titre, durée, prix, description, lien WhatsApp avec `data-service` et message prérempli).
2. `index.html` → `#bookingService` dans la fenêtre de réservation : `<option value="Nom exact du rituel">Nom — durée · prix</option>`.
3. `index.html` → JSON-LD `hasOfferCatalog` (nom, description, prix) et, si besoin, la FAQ.
4. `js/main.js` → `SERVICES` (durée et prix utilisés pour composer le message WhatsApp). La clé doit être **exactement** le `value` de l'option et le `data-service`.
5. `assets/originaux/affiche-tarifs.jpg` et `assets/images/affiche-tarifs-*.webp` si l'affiche imprimée doit refléter les nouveaux tarifs (l'image n'est pas générée automatiquement).

> Après modification des tarifs, pensez à mettre à jour `meta description`, `og:description` si les montants y figurent (ce n'est pas le cas aujourd'hui) et le JSON-LD `priceRange` (« 20 € – 90 € »).

### Relaxologie — Les Parenthèses INIVA (`#relaxologie`)

La section `#relaxologie` (entre « Les rituels » et « L'accueil ») présente la relaxation guidée : introduction, déroulement d'une séance en 5 temps et 4 formules de 45 minutes (individuelle 50 €, duo 35 €/personne soit 70 €, groupe 20 €/personne, petit groupe privatif 20 €/personne pour 4 à 6 participantes). Chaque formule porte un bouton **« Réserver ma parenthèse »** :

- c'est un lien direct `https://wa.me/33746425738?text=...` (sans `target="_blank"`) avec le message prérempli : « Bonjour INIVA, je souhaite obtenir des renseignements et réserver une séance de relaxation guidée. Merci de me communiquer vos disponibilités. » ;
- il n'ouvre pas la fenêtre de réservation des rituels : le message reste identique pour les 4 formules, comme demandé ;
- pour modifier un tarif ou une description, éditez la carte `<article class="formule">` correspondante dans `index.html`, ainsi que l'offre correspondante du JSON-LD `hasOfferCatalog` ;
- le visuel réutilise `assets/images/detail-candle-{640,997}.webp` (figurine de méditation et bougie) ; aucun nouveau fichier image n'a été ajouté.

Les trois boissons signature sont dans `#accueil` (texte, photos recadrées et carte illustrée). Elles sont présentées comme **offertes et incluses**, jamais comme des produits payants.

---

## 7. Parti pris techniques

- **Zéro dépendance, zéro build** : HTML sémantique, CSS avec variables et `clamp()`, JavaScript vanilla en IIFE.
- **Polices auto-hébergées** : Cormorant Garamond (romain et italique) et Jost, sous licence SIL Open Font License ; sous-ensembles latin et latin-ext, `font-display: swap`, préchargement des trois fichiers principaux.
- **Icônes** : sprite SVG inline de 38 icônes Lucide (licence ISC), aucune requête externe.
- **Animations** : apparitions au défilement via `IntersectionObserver`, respect de `prefers-reduced-motion`, fil d'or de progression, zoom très lent du hero, sceau tournant.
- **Accessibilité** : lien d'évitement, contrastes renforcés, focus visibles (or clair sur fonds sombres), cibles tactiles ≥ 44 px, `aria-*` sur les boutons de menu et fenêtres, fermeture des fenêtres par Échap ou clic sur le fond, FAQ native `<details>`, images décoratives `alt=""` et images utiles décrites.
- **Sans JavaScript** : tout le contenu est visible, tous les boutons WhatsApp / téléphone fonctionnent, la FAQ native reste utilisable ; seules la fenêtre guidée et la question libre sont indisponibles (message `<noscript>`).
- **SEO** : `title`/`description` rédigés pour « maison du bien-être à Rouen » et les prestations, structure Hn cohérente, Open Graph/Twitter, JSON-LD local + FAQ, `robots.txt`, `sitemap.xml`, URL canoniques.
- **Performance** : polices WOFF2, images WebP dimensionnées, préchargement de l'image du hero et des polices principales, scripts non bloquants, pas de librairie tierce.

---

## 8. Tests réalisés

Le site a été contrôlé dans Chromium (Playwright) de 320 px à 1920 px (320, 360, 390, 430, 600, 768, 834, 1024, 1280, 1440, 1920), en JavaScript activé et désactivé :

- absence d'erreur console, de requête en échec et de débordement horizontal (à toutes les largeurs testées) ;
- chargement de toutes les polices et images (l'affiche des tarifs se charge à l'ouverture de sa fenêtre) ;
- contenu entièrement visible sans JavaScript, liens WhatsApp et téléphone fonctionnels ;
- navigation active (soulignement du lien de section, effacé en haut de page) ;
- bouton WhatsApp flottant masqué au niveau du pied de page, liens légaux cliquables ;
- fenêtre de réservation : préselection du rituel, champs facultatifs, validation date/heure, mode bon cadeau, génération du message, bouton de secours, copie du message, fermeture par croix / Échap / clic sur le fond, verrouillage du défilement ;
- formulaire de question (chips, validation, lien de secours), FAQ (une seule réponse ouverte), affiche des tarifs ;
- menu mobile (ouverture, lien ancre, réservation depuis le menu) ;
- section Relaxologie : lien « RELAXOLOGIE » dans le menu principal et le menu mobile, 5 étapes, 4 formules avec tarifs, liens WhatsApp préremplis identiques, absence de débordement de 320 px à 1440 px, chargement du visuel et affichage sans JavaScript ;
- pages légales sur ordinateur et mobile (sommaire, ancres, tableaux déroulants).

Refaites un contrôle visuel après toute modification de contenu important.

---

## 9. Crédits

- Photographies et visuels : fournis par INIVA (originaux dans `assets/originaux/`).
- Polices : Cormorant Garamond (Christian Thalmann / Catharsis Fonts, SIL OFL) et Jost (Owen Earl / indestructible type*, SIL OFL).
- Icônes : [Lucide](https://lucide.dev) (ISC).
- Site conçu et développé sur mesure pour INIVA — Maison du Bien-Être, Rouen.

Pour toute question sur le site : voir les commentaires dans `js/config.js`, `index.html` et ce README.
