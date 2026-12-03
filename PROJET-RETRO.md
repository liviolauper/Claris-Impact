# Claris'Impact — projet RETRO : informations regroupées

État au 03.12.2026. Sources : conversations Claude des dossiers `di-retro` et `00-CI-tst` (transcripts + mémoires), synthèse du 22.11 (`~/Desktop/wip/y-di-retro/z-WebProject/synthese-projet-claris-impact.md`), dépôt `00-CI-tst`.

---

## 1. Vision

- **Objectif** : informer sur ClarisImpact, logiciel graphique Mac (années 1990). Versions Windows : hors sujet.
- **Public** : designers UI/UX, mais abordable pour tous.
- **Produit** : page web scrollytelling à chapitres. Texte animé au scroll + narration audio par le grand-père (« Nonno », 82 ans, ancien utilisateur).
- **Titre** : « Claris'Impact » (« Claris' Impact » style AP retenu ; « Claris's Impact » aussi correct ; rester cohérent).
- **Ambiance** : simplicité, caractère rudimentaire de l'OS ; expérience enveloppante, apaisante ; pastels, animations lentes, sons System 7.5.3 retravaillés.
- **Technique apprise (évaluée)** : scrollytelling (GSAP ScrollTrigger, pin ; équivalent CSS `animation-timeline`). Exercices/émulateur = « vibecodés », hors périmètre d'apprentissage.
- **Mot d'ordre** (notes) : « DÉFINIR SCOPE PRÉCIS + RÉALISABLE, kill darlings if necessary ».

## 2. Cadre : cours eikon « DI – RETRO, option Web » (IMD3)

Brief : https://eikon-imd.notion.site/DI-RETRO-option-Web-3cc709599a81805fab74d39bc563294f
Ressources : https://eikon-imd.notion.site/Ressources-3e5709599a8180daba09ce5eb2090d48

| Livrable | Échéance | Évalué | Format |
|---|---|---|---|
| Document d'intention + critères | 12.11 17h30 | non | 1 p. PDF `26_27_IMD3_DI_Retro_Lauper_Livio_Re_1` — **rendu** |
| Dossier de recherche | **10.12 17h30** | oui | PDF ≤ 2 p., `…_Re_2` : contexte, démarche, tâtonnements, recul critique |
| Support didactique | **10.12** | oui | page Notion publiée, pour un·e pair·e |
| Projet final | **17.12** | non | publié sur inside.eikon avant fin de journée |
| Présentation orale | **17.12** | oui | ~10 min + Q&A |

**Notation**
- Support + dossier (note /6, coef. 2) : expérimentation 30 %, qualité support/dossier 30 %, critères personnels 25 %, attitude pro 15 %.
- Oral (note /6, coef. 0,5) : clarté/structure 50 %, contenu 30 %, Q&A 20 %.
- Le site n'est pas noté directement. Ce qui rapporte : sources fiables, processus documenté (essais, impasses, choix), recul critique.

**5 critères de réussite (document d'intention)**

| Critère | Niveau 2 (MVP) | Niveau 3 |
|---|---|---|
| Scrollytelling | texte + visuels ch. 1 animés, fluides | animations, audio, transitions synchronisés partout |
| Narration orale | récit principal enregistré, lié au scroll, pause + muet | anecdotes + ambiance sonore |
| Compréhension | comprendre ClarisImpact et son contexte sans prérequis | comprendre aussi son usage (anecdotes) |
| Univers rétro | couleurs, typos, mise en page cohérentes CI 2.0 / System 7.5.3 | icônes/composants réinterprétés « hi-fi », rythme lent |
| Interface et exercices | capture/maquette intégrée et expliquée | ≥ 1 exercice fonctionnel (bouton « skip ») |

**MVP / ordre de sacrifice** : chapitre 2 (ClarisImpact ↔ Figma) hors MVP ; puis émulation (→ simulation JS) ; puis exercices ; réinterprétation « hi-fi » si temps.

## 3. Planning

| Date | Contenu | Statut (Notion, 22.11) |
|---|---|---|
| 29.10 | lancement, brainstorming, recherche | fait |
| 05.11 | doc d'intention, test émulation | fait |
| 12.11 | rendu intention ; 00-CI-tst en ligne ; NarPrin-v0 ; tstUXI | fait |
| 19.11 | références scrollytelling + refontes 90s ; NarPrin-v1 | fait |
| 20.11 | NarPrin-vFIN, choix polices | fait |
| 22.11 | DA à définir, Figma, enregistrement Nonno, cartes chez Nonni | en cours |
| 26.11 | fin conception, début production | — |
| 03.12 | production | — |
| 10.12 | rendus dossier + support | — |
| 17.12 | oral + publication | — |

Heures supplémentaires estimées : ≈ 11,5 h (pire cas).

## 4. Structure et narration

**Chapitres**
- **Ch. 1** : histoire de ClarisImpact et de Claris.
- **Ch. 1b** : les trois fondateurs de Claris (axe changé le 12.11 : aucun créateur unique de ClarisImpact documenté).
- **Ch. 2** : ClarisImpact ↔ Figma — hors MVP.

**Zoning** (PseudoZoning 05.11, croquis 29.10)
- Narration principale au centre (titre + texte qui défile).
- Narration secondaire (anecdotes/réalisations de Nonno, ex. « Collage anniversaire Carla 6 ans ») sur le côté ; la principale se décale et passe en gris.
- Exercice optionnel et fermable entre deux sections, fenêtre 640×480 (désormais 800×600), bouton jaune « skip l'exercice ».

**Versions du texte (NarPrin)**
1. **v0** (Claude, 12.11) : `narration-principale_ch1-1b.md`, ≈ 2 000 mots, 11 blocs, 11 exercices en commentaires `// … //`, ton factuel. Fil rouge : « mettre l'image au service d'une idée, à la portée de non-graphistes ».
2. **v1, v2** (Notion, retouches perso) : blocs 1–5 seulement.
   1. « Montrer une idée » : accroche (résultats trimestriels ✓, zoo ✓, hôtel en Laponie à Noël ✗). EX-1 : zoo de vos rêves avec les librairies d'images.
   2. « L'origine du logiciel » : Mac 1984, MacWrite/MacPaint/MacDraw, création de Claris 1987.
   3. « Les prédécesseurs » : ClarisWorks (1990-91), ClarisDraw + ClarisImpact (août 1993).
   4. « L'utilisation concrète » : 3 types de fichiers vs Word, Paint, Figma Slides — inachevé.
   5. « L'impact » : titre seul.
3. **v2-lecture** : version épurée à enregistrer — https://app.notion.com/p/NarPrin-v2-lecture-420e7e1ba88c8043bdd9c2c7a55af474

**Règle** : ne jamais inventer d'anecdote pour Nonno.

**Notes perso (22.11)**
- Séparer partie globale (codes System 7) et partie spécifique (codes CI 2.0).
- Changer d'« air visuel » à chaque passage.
- Texte de narration en post-it (réf. fenêtre texte du changelog Infinite Mac).
- Idée : site promotionnel imaginaire de CI 2.0 plutôt qu'archivage (affiche pub qui « pop », boîte japonaise).
- 1re partie de NarPrin > 15 s (chargement émulateur ≈ 13 s).
- Plein écran proposé au chargement.
- Support visuel qui s'agrandit quand un élément s'ajoute.
- Une image/icône par chapitre comme fil rouge.
- Bibliothèque d'illustrations CI ≈ émojis actuels.

## 5. Direction visuelle

**Direction actuelle (26.11) — deux parties distinctes, qui se chevauchent**
1. **Narration** (orale + texte) : codes System 7.5.3 **réinterprétés** en moderne. Ex. ChicagoFLF (non pixelisée) au lieu de Chicago Kare ; dégradés vectoriels lisses au lieu de dégradés à paliers.
2. **Exercices** (émulateur) : **capsule / sas temporel**, codes System 7.5.3 repris **tels quels** (pixelisation artificielle, textures des trames CI 2.0…).
- La narration s'interrompt régulièrement pour un exercice.
- Automatisation prévue plus tard : filtres d'images (CSS ou outil) appliqués à un dossier. **Ne pas construire avant demande.**

**Polices de corps proposées (26.11)**, linéales dispo en 1995 (Adobe Fonts) : **Myriad** (1992, choix conseillé), FF Meta (1991), News Gothic (1908). Attention : chargement Adobe + COEP de l'émulateur à tester.

**Figma — dossier « DI - retro »** (équipe IMD31)
- **RefRech** (`s5MU8uCKZPNqlfPLRjYHHf`), page « DA » (12.11) :
  - Section System7.5.3 (7 cartes), CI2.0(macos) (11 cartes) : captures émulateur 640×480.
  - Section Claris'Impact-NeoRetro : wordmark (Fraunces Light « Claris » / Black « Impact », apostrophe dégradée), palette pastel dérivée des rayures Apple, modes Neo/Rétro, seuil tramé.
  - Tokens (variables) : Primitives, Color/Shape/Motion [Neo/Retro], Space, Layout (page 1440, marge 72, col-main 640, col-side 280, gap 48, menubar 20), Type.
  - Valeurs : platine #E7E7E7, #B8B8BC, #878787 ; sélection #B3B3FF ; rayures #00DA00 #FFFF00 #FF8700 #E70000 #FF00B3 #0000E7 ; pastels #8FE3B0 #FFF08A #FFC183 #FF8F8F #F7A6DC #8C8CFF.
  - Polices 12.11 : Fraunces, DM Sans, Pixelify Sans — **en décalage avec la direction ChicagoFLF du 26.11**.
- **prototype** (`nFYbUOvFEGYY8Y6QhMv01O`) : pages `zoning-v0` (croquis + PseudoZoning), `brainstorm` (captures, cadres `tst`, `tstUXI-home`, `bg-tst-1`, `favicon-base`).
- L'identité actuelle (mélange System 7.5.3 / CI 2.0, modes Neo/Rétro) ne sera **pas retenue** telle quelle (22.11).

**Cartes tutoriel des exercices** (décidé 26.11) : HTML/CSS (Raycast écarté : rendu dans son app seulement). Vidéo de capture en haut, quelques dizaines de mots en bas, à côté de l'émulateur. **Pas encore créées : attendre demande.** Points : colonne 280 px trop étroite (recadrer ou ~400 px) ; vidéos auto-hébergées (COEP bloque YouTube). Workflow : `⇧⌘5` → .mp4 → dossier vidéo → une carte par exercice.

## 6. Audio

**Narration** : voix de Nonno (NarPrin).

**Effet rétro (Adobe Audition, 26.11 — réglages estimés, non testés)**
- Faits Apple : 22,254 kHz courant ; bande ≤ 11 kHz ; MACE 3:1 / 6:1 (≈ 5,5 kHz, voix) ; 8 bits fréquent. Haut-parleur : aucune mesure trouvée. Pitch : ne pas toucher.

| Réglage | Doux | Mac 1996 | Fort |
|---|---|---|---|
| Passe-haut | 150 Hz | 250 Hz | 300 Hz |
| Passe-bas | 9 kHz | 7 kHz | 5,5 kHz |
| Bosse 2,5 kHz | 0 dB | +3 dB | +4 dB |
| Compression | 2:1 | 3:1 | 4:1 |
| Résolution | 16 bits | 8 bits | 8 bits |

- Étapes : dupliquer → mono → Scientific Filter (Butterworth) → Parametric EQ → compresseur → normaliser −3 dB → Convert Sample Type 22254 Hz/8 bits (dither triangulaire) → reconvertir 44,1 kHz/16 bits → MP3. Lot : Favorites + Batch Process.
- Narration longue : Doux ou Mac 1996. Intelligibilité prioritaire.
- Volume : Speech Volume Leveler (voix inégale) ; Match Loudness −16 LUFS en dernier.
- Exemples sons : archive.org/details/macos8_error_sounds ; mackido.com (carillons).

## 7. Recherche historique (faits établis)

**ClarisImpact**
- Annoncé août 1993 avec ClarisDraw (TidBITS), moteur graphique commun (idées d'Aldus IntelliDraw), 399 $.
- v1.0 testée par Macworld (juin 1994) ; v2.0 en 1995 (plan, « table lumineuse », 50+ transitions, DataDraw, Mac ↔ Windows).
- 3 types de documents : rapport, dessin, présentation ; même palette d'outils. Modèles : organigrammes, ordinogrammes, Gantt recalculé, calendriers, graphiques. 3 000+ cliparts.
- Public : cadres et administratifs sans formation graphique (SCMP, 18.10.1994).
- Supports : papier et projection ; aucun web.
- Produit séparé de ClarisWorks (pas un module). Ne pas confondre avec ClarisDraw (héritier de MacDraw Pro).
- Date d'arrêt : introuvable.

**Claris**
- 1987 : séparer logiciels et matériel d'Apple (NYT 29.04.1987 « Apple to Spin Off Software Business »). 5 logiciels au départ.
- 1988 FileMaker II ; 1990 rachat du programme de Hearn & Holdaway → ClarisWorks (1991).
- 1998 FileMaker Inc. ; 2019 retour du nom Claris.
- **Fondateurs** (encadré Wikipédia, non sourcé) : Bill Campbell (1940–2016), Randy Komisar, Yogen Dalal (VP Engineering selon Hearn).
- **Créateur de ClarisImpact** : aucun nommé. Pistes : Philip Haine (annuaire Apple HI, source unique) ; « © 1994 Craig S. Young, CASE » sur l'écran « À propos » de CI 2.0 (lien non établi).

**Chronologie clé** : 1984 MacDraw · 1987 Claris · 1991 ClarisWorks 1.0 · 1993 ClarisImpact annoncé · 1994 CI 1.0 · 1995 CI 2.0 · 1998 AppleWorks · 2007 fin AppleWorks · 2019 Claris.

**Analogie Figma** (ch. 2, hors MVP) : Dessin ≈ Figma Design ; diagrammes ≈ FigJam (cousins réels : Visio) ; présentations ≈ Figma Slides. Dire « équivalent d'époque », « polyvalent » — pas « précurseur ».

**Divergences à signaler** : renommage AppleWorks 1998/1999 ; FileMaker Inc. 1997/1998.

**Sources principales** : Bob Hearn « A Brief History of ClarisWorks » (MIT), TidBITS 02.08.1993, Macworld 1994 (macintoshrepository.org/2038), THE Journal 11.1995, SCMP 1994, Apple Wiki (Fandom), Wikipédia (Claris, AppleWorks, MacDraw), Low End Mac, macintoshrepository.org/342.

**Clip art ClarisWorks** : `.sit` → image HFS → 82 bibliothèques, 706 PICT (script `hfs_tool.py`). PICT illisibles par Aperçu/`sips`. Priorité basse.

## 8. Émulateur et projet web

**Dépôt `liviolauper/00-CI-tst`** (`/Users/school/a-sites/00-CI-tst`)

| Date | Commit | Contenu |
|---|---|---|
| 05.11 | `0a4668b` | System 7.5.3 + ClarisImpact, Drawing vierge au démarrage |
| 05.11 | `d4eb071` | émulateur dans `index.html` (iframe) |
| 12.11 | `ad2c8de` | verrouillage « ClarisImpact seulement » niveau 1 |
| 12.11 | `37ba7ca`…`b2137e1` | prototype `tstUXI` + NarPrin-v0 |
| 22.11 | `8d1da9c` | « peanuts » (titre, `cursor: none`) |
| 26.11 | `fc5b8f9` | verrouillage désactivé |
| 03.12 | `ca5de19` | écran émulateur 800×600 |

**Émulateur (`emu/`)**
- Fork minimal d'Infinite Mac : Basilisk II en WebAssembly, Quadra 650, Vite + TypeScript. Apache-2.0 / GPL (voir `emu/NOTICE.md`).
- Disque « ClarisImpact Kiosk HD » : chunks 256 Ko (≈ 52 Mo). ClarisImpact 2.0 installé dans l'émulateur depuis l'ISO ; s'ouvre seul sur « Untitled 1 – Drawing ».
- `.iso` / `.sit` : servent seulement à construire le disque ; le site ne les charge pas.
- **Résolution : 800×600 natifs** (03.12) — pixels nets, 1:1. Fenêtre ClarisImpact plus petite → bureau visible autour. Compilé, **non testé en navigateur**.
- **Verrouillage niveau 1 désactivé** (26.11) : `KIOSK_ENABLED = false` dans `emu/src/main.ts`. Code `kiosk.ts` conservé ; repères mesurés en 640×480 → à remesurer avant réactivation. Bouton « Réinitialiser » masqué.
- Démarrage : ≈ 13–20 s jusqu'à la page vierge.
- Commandes : racine `npm run dev` / `npm run build` (reconstruit `emu`) ; `cd emu && npm run dev` → http://127.0.0.1:5174/emu/. Paramètres dev : `?persist=1`, `?reset=1`, `?cd=`, `?unlock=1`, `?edit=kiosk`.
- **Hébergement** : en-têtes `Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Embedder-Policy: require-corp` sur page ET `emu/` (`.htaccess`, `_headers`, nginx…). Impossible sur GitHub Pages. Sans : mode lent. Avec COEP : tout contenu tiers bloqué → tout auto-héberger. Hébergeur inside.eikon (WordPress ?) à demander.
- **Droits** : ROM Apple, System 7.5.3, ClarisImpact protégés → accès restreint conseillé.

**Prototype `tstUXI`** (`npm run ux`) : 11 blocs v0, modes Neo/Rétro, seuil damier, lecteur audio fixe (durée simulée). **GSAP/ScrollTrigger pas encore intégré.**

**Nouveau projet `00-Claris-Impact`** (ce dossier) : starter Parcel eikon, commit `pro:start` (03.12).
- Émulateur copié depuis 00-CI-tst (03.12, état `ca5de19`) : `emu/`, `.proxyrc.js`, `scripts/copy-emu.mjs`, `src/scss/modules/_emu.scss`, `src/js/main.js`.
- Page : `src/emu.html` (iframe 800×600, chargée à l'approche de l'écran).
- `npm run dev` / `npm run build` : toutes les pages `src/*.html` + reconstruction de `emu`.
- `emu/local/` (ISO, `.dsk`, captures) resté dans 00-CI-tst : seulement pour refaire le disque.
- Mémoire Claude partagée avec di-retro (`.claude/settings.local.json`).

## 9. Livrables v0 (22.11)

Dossier `00-livrables/SupDid-DosRech-v0/` (di-retro) :
- `26_27_IMD3_DI_Retro_Lauper_Livio_Re_2_v0.docx/.pdf` : dossier de recherche, 2 p.
- `26_27_IMD3_DI_Retro_Lauper_Livio_SupDid_v0.docx/.pdf` : support didactique, 5 p. (scrollytelling, ScrollTrigger, `animation-timeline`, étude de cas, ressources ; code testé GSAP 3.15.1).
- Oral : Figma Slides https://www.figma.com/slides/BSpMI2TJB2Yo264rDMNmtL/ — 13 diapos, notes de présentation (~10 min).
- Placeholders jaunes « [PLACEHOLDER TEMPORAIRE — …] » à remplacer avant 10.12 / 17.12.
- Support didactique à publier sur Notion.

## 10. Références collectées (19.11)

- **Scrollytelling** : The Pudding, Snow Fall (NYT), House of Cards (Miami Herald), A Short History of the Highrise, Bear 71, If the Moon Were Only 1 Pixel, Le Dernier Gaulois, The House That Yauch Built, Warsaw Rising 1944, The Boat, Firestorm (Guardian), Great Green Wall. Contre-exemple : swanh.net.
- **Refontes 90s** : logo arc-en-ciel Apple, hommage Mac 30 ans, Xbox.com 20 ans, Nokia 3210 (2024), Atari, Nintendo Legends, portfolios Windows XP/95, Stardew Valley.
- **Brief** : 98.css, windows93.net, mitchivin.com, Poolsuite, icitoutvabien.net.
- Vidéo : « elliotisacoolguy — I made the same design in every program ever ».

## 11. Outils de suivi

- Notion perso « Design d'Interface - retro » : https://important-persimmon-6f1.notion.site/Design-d-Interface-retro-e7ce7e1ba88c8251a08881f1e89714a2 (planification, JDB, notes, NarPrin v0/v1/v2/lecture).
- Notes PDF : `di-retro/Notes-all/`.
- Archives des sessions du 29.10 : `~/.claude/projects/-Users-school-Desktop-wip-di-retro/archives-sessions/`.
- Mémoire Claude partagée : `~/.claude/projects/-Users-school-Desktop-wip-di-retro/memory/` (00-CI-tst y pointe via `autoMemoryDirectory`).

## 12. Conversations Claude

| Date | Session | Sujet |
|---|---|---|
| 29.10 | « Claris' Impact wording » (0-retro) | graphie, historique, Figma |
| 29.10 | « ((.sit -> m4?)) » | `.sit`, clip art, sources ClarisImpact |
| 30.10 | « Accès à la corbeille Notion » | Notion |
| 05.11 | principale `09d9e859` | vision, intention, émulateur |
| 12.11 | principale + VS Code | verrouillage, tstUXI, NarPrin-v0, fondateurs |
| 12.11 | « ClaudeModel » `91ffd5ff` | Sonnet, effort medium conseillé |
| 12.11 | « FD+UXI » `0ee4c808` | Figma DA + tokens ; `.sit`/`.iso` non chargés |
| 19–22.11 | principale | références, synthèse, livrables v0 |
| 26.11 | `0ee4c808` | DA en 2 parties, Raycast → cartes HTML/CSS, polices, audio Audition |
| 26.11 | `27c1f3a1` | verrouillage désactivé |
| 03.12 | `16c847aa` | émulateur 800×600 |

## 13. Points ouverts / prochaines étapes

1. **Tester** l'émulateur 800×600 dans le navigateur.
2. Figer NarPrin : finir blocs 4–5, reprendre 1b, nettoyer exercices (doublons EX-1/EX-2 « zoo »).
3. Enregistrer Nonno ; appliquer l'effet audio (tester sur 30 s).
4. Trancher la DA finale : polices (ChicagoFLF + Myriad ? vs Fraunces/DM Sans/Pixelify), mettre à jour les tokens Figma.
5. Production : GSAP ScrollTrigger, audio lié au scroll, émulateur intégré, cartes tutoriel (sur demande), filtres d'images (sur demande).
6. Hébergement COOP/COEP, droits d'usage.
7. Remplacer placeholders du dossier, du support (Notion) et des slides avant 10.12 / 17.12.

**À vérifier dans les textes**
- Bloc 2 v2 : « développeurs de l'entreprise » → « développeurs tiers » ; nuancer « délaisser ».
- Bloc 4 v2 : phrase inachevée ; justifier comparaisons Word/Paint/Figma Slides.
- Fondateurs : encadré Wikipédia non sourcé.
