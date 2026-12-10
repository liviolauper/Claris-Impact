import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// ##########################################################################
// TRANSITION section:primary → section:secondary (fin du récit → exercice)
//
// A. SORTIE de .primary
//    1. Le bas de .primary touche le bas de l'écran (= fin du récit) :
//       .primary est épinglée, la dernière image du chapitre reste figée.
//    2. Pendant DISTANCE hauteurs d'écran de scroll, cette image se pixellise
//       par paliers et s'assombrit jusqu'au noir complet.
//    3. Fin de l'épinglage : .primary (noire) remonte, suivie de .inter
//       (bande noire, voir _chapter.scss).
//
// B. ENTRÉE de .secondary (effet inverse)
//    1. .secondary monte entièrement noire : le noir continue sans coupure.
//    2. Le centre de l'émulateur atteint le centre vertical de l'écran :
//       .secondary est épinglée (émulateur centré, quelle que soit la
//       hauteur de l'écran ou de la section).
//    3. Pendant DISTANCE hauteurs d'écran, elle se dépixellise par paliers
//       et s'éclaircit jusqu'à l'image nette (émulateur visible).
//
// Scroll inverse : tout revient en arrière.
//
// C. AIMANT : dès que le visiteur entre dans la zone de transition (un peu
//    avant la fin du récit en descendant, un peu avant la fin de la
//    dépixellisation en remontant), la page défile seule jusqu'au bout :
//    .secondary nette (vers le bas) ou fin du récit nette (vers le haut).
//    Scroll dans l'autre sens pendant le trajet : l'aimant repart en arrière.
//
// Indépendant des hauteurs : sortie déclenchée par le bas de .primary,
// entrée par le haut de .secondary, durées en hauteurs d'écran. Changer la
// hauteur des sections ne change rien (recalcul à chaque ScrollTrigger.refresh).
//
// Pixellisation : filtre SVG créé ici, appliqué en CSS à la section.
// Principe : un point de couleur prélevé par case (feFlood + feTile +
// feComposite), puis étalé sur toute la case (feMorphology).
// Calcul limité à la partie visible de la section pendant l'épinglage.
//
// Mouvement réduit : fondu au noir / depuis le noir seul, sans pixellisation.
// ##########################################################################

// Durée de chaque moitié (sortie, entrée), en hauteurs d'écran de scroll
const DISTANCE = 1.5;
// Tailles successives des pixels (px CSS, paires) : paliers rétro
const SIZES = [4, 6, 8, 12, 16, 24, 32, 48, 64];

// Aimant (C)
// Activation anticipée, en hauteurs d'écran avant chaque bord de la transition
const MAGNET_MARGIN = 0.35;
// Durée (s) du trajet automatique complet (entrée de zone → bout opposé),
// quelle que soit la taille de l'écran. Trajet partiel (demi-tour, départ en
// cours de route) : durée au prorata, jamais moins de MAGNET_MIN_DURATION.
const MAGNET_FULL_DURATION = 4.5;
const MAGNET_MIN_DURATION = 0.8;
// Durée (s) du retour au centrage de l'émulateur après un scroll trop bas
const MAGNET_SETTLE_DURATION = 0.5;
const MAGNET_EASE = "sine.inOut";

const SVG_NS = "http://www.w3.org/2000/svg";
let filterCount = 0;

// Filtre SVG de pixellisation, un par section (id unique)
function createPixelFilter() {
  const id = `ci-pixelate-${++filterCount}`;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  // Pas de display: none (le filtre ne marcherait plus dans certains navigateurs)
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  svg.innerHTML = `
    <filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB">
      <feFlood flood-color="#fff" result="dot" />
      <feOffset in="dot" dx="0" dy="0" result="cell" />
      <feTile in="cell" result="grid" />
      <feComposite in="SourceGraphic" in2="grid" operator="in" result="samples" />
      <feMorphology in="samples" operator="dilate" />
    </filter>`;
  document.body.append(svg);

  const filter = svg.querySelector("filter");
  const [flood, cell, , , dilate] = filter.children;
  const set = (el, attrs) =>
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));

  return {
    id,
    // Zone filtrée = partie visible de la section (top = haut de cette zone)
    setRegion(top, width, height) {
      set(filter, { x: 0, y: top, width, height });
      this.top = top;
    },
    // Case de `size` px : point 2×2 au centre, étalé de size/2 − 1 px
    setSize(size) {
      const half = size / 2;
      set(flood, { x: half - 1, y: this.top + half - 1, width: 2, height: 2 });
      set(cell, { x: 0, y: this.top, width: size, height: size });
      set(dilate, { radius: half - 1 });
    },
    remove: () => svg.remove(),
  };
}

// Épingle `section` et applique pixellisation + noir selon le scroll.
//  - start : moment de l'épinglage (vocabulaire ScrollTrigger) ;
//  - regionTop(section, viewportHeight) : haut de la partie visible pendant
//    l'épinglage (calcul limité à cette zone) ;
//  - reveal : false = net → noir (sortie), true = noir → net (entrée).
function pixelTransition(section, { start, regionTop, reveal, reduceMotion }) {
  const pixel = reduceMotion ? null : createPixelFilter();
  let currentSize = null;

  const measure = () => {
    if (!pixel) return;
    const height = window.innerHeight;
    // Marge de 4 px autour de la partie visible : à position fractionnaire
    // (scroll lissé), le bord de la zone ne doit pas tomber dans l'écran
    // (sinon fine ligne non filtrée en haut ou en bas)
    pixel.setRegion(regionTop(section, height) - 4, section.offsetWidth, height + 8);
    currentSize = null; // forcer la mise à jour de la case
  };

  // amount : 0 = image nette, 1 = noir complet
  const render = (progress) => {
    const amount = reveal ? 1 - progress : progress;
    if (amount <= 0) {
      section.style.filter = "";
      return;
    }
    if (amount >= 1) {
      section.style.filter = "brightness(0)"; // noir complet, sans calcul de pixels
      return;
    }
    const brightness = (1 - amount).toFixed(3);
    if (!pixel) {
      section.style.filter = `brightness(${brightness})`;
      return;
    }
    const size = SIZES[Math.min(SIZES.length - 1, Math.floor(amount * SIZES.length))];
    if (size !== currentSize) {
      pixel.setSize(size);
      currentSize = size;
    }
    section.style.filter = `url(#${pixel.id}) brightness(${brightness})`;
  };

  const trigger = ScrollTrigger.create({
    trigger: section,
    start,
    end: () => `+=${window.innerHeight * DISTANCE}`,
    pin: true,
    // Parent [data-pin-spacer] (voir index.html) : pin-spacer déjà en place,
    // ScrollTrigger ne déplace pas la section dans le DOM. Indispensable si
    // elle contient une iframe (sinon rechargement + erreur, scroll bloqué).
    pinSpacer: section.parentElement.matches("[data-pin-spacer]") ? section.parentElement : undefined,
    invalidateOnRefresh: true,
    onRefresh: (self) => {
      measure();
      render(self.progress);
    },
    onUpdate: (self) => render(self.progress),
  });
  measure();
  render(trigger.progress); // état de départ (ex. .secondary déjà noire)

  return {
    trigger,
    clean: () => {
      section.style.filter = "";
      pixel?.remove();
    },
  };
}

// C. AIMANT
// Bords : top = fin du récit nette (début de A), bottom = .secondary nette,
// émulateur centré dans l'écran (fin de B).
// Zone active = [top − marge, bottom + max(marge, after)].
//  - Descente dans la zone, avant bottom → trajet automatique vers bottom.
//    Descente au-delà de bottom → libre : la page continue (chapitres 2 à 5).
//  - Montée depuis le dessous de bottom → retour doux à bottom (émulateur
//    centré). Montée entre top et bottom → trajet automatique vers top.
// Pendant le trajet : molette / tactile / clavier bloqués ; molette dans
// l'autre sens = demi-tour. Bornes reprises des deux épinglages : elles
// suivent leurs recalculs (hauteurs des sections libres).
function createMagnet(trigger, outTrigger, inTrigger, after = () => 0) {
  const margin = () => window.innerHeight * MAGNET_MARGIN;
  const top = () => outTrigger.start;
  const bottom = () => inTrigger.end;
  let tween = null;
  let heading = 0; // 1 = vers bottom, −1 = vers top
  let lastY = null; // dernière position vue par la zone (sens du mouvement)

  // ScrollSmoother présent : positionner son scroll sans lissage (le trajet
  // est déjà animé) ; sinon scroll natif
  const getScroll = () => ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
  const setScroll = (y) => {
    const smoother = ScrollSmoother.get();
    smoother ? smoother.scrollTop(y) : window.scrollTo(0, y);
  };

  const travel = (direction) => {
    const target = direction > 0 ? bottom() : top();
    const from = getScroll();
    const distance = Math.abs(target - from);
    if (distance < 1) return;
    tween?.kill();
    heading = direction;
    const proxy = { y: from };
    tween = gsap.to(proxy, {
      y: target,
      // Retour au centrage depuis le bas : court. Sinon : part du trajet
      // complet (bout de zone → bout opposé) restant à parcourir.
      duration:
        from > target
          ? MAGNET_SETTLE_DURATION
          : Math.max(
              MAGNET_MIN_DURATION,
              (MAGNET_FULL_DURATION * distance) / (bottom() - top() + margin())
            ),
      ease: MAGNET_EASE,
      onUpdate: () => setScroll(proxy.y),
      onComplete: () => {
        tween = null;
        heading = 0;
      },
    });
  };

  const zone = ScrollTrigger.create({
    trigger,
    start: () => top() - margin(),
    end: () => bottom() + Math.max(margin(), after() + 2),
    onUpdate: (self) => {
      // Sens mesuré ici plutôt que self.direction : à la fin d'un défilement
      // automatique, ScrollTrigger envoie une mise à jour « vers le haut » sans
      // mouvement réel, qui renvoyait l'aimant au début de la transition.
      const y = self.scroll();
      const moved = lastY === null ? 0 : y - lastY;
      lastY = y;
      if (tween) return; // trajet en cours
      // Défilement piloté par la narration (boutons de la ctrl-bar) : laisser faire
      if (document.body.classList.contains("is-autoscrolling")) return;
      if (Math.abs(moved) < 2) return; // pas de vrai mouvement du visiteur
      // Vers le bas avant l'émulateur : le rejoindre. Après lui : sortie
      // libre vers la suite de la page (chapitres 2 à 5).
      if (moved > 0) {
        if (y < bottom() - 1) travel(1);
      }
      // Vers le haut depuis la suite : revenir se poser sur l'émulateur ;
      // depuis l'émulateur ou la transition : remonter au récit.
      else if (y > bottom() + 1) travel(1);
      else if (y > top() + 1) travel(-1);
    },
  });

  // Pendant le trajet : bloquer le scroll du visiteur (il se battrait avec
  // l'aimant). Molette dans l'autre sens : demi-tour.
  const onWheel = (event) => {
    if (!tween) return;
    event.preventDefault();
    const direction = Math.sign(event.deltaY);
    if (direction && direction !== heading) travel(direction);
  };
  const onTouchMove = (event) => tween && event.preventDefault();
  const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
  const onKeyDown = (event) => tween && SCROLL_KEYS.includes(event.key) && event.preventDefault();

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKeyDown);

  return () => {
    tween?.kill();
    zone.kill();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("keydown", onKeyDown);
  };
}

export function initTransitionToCIEx() {
  document.querySelectorAll('.inter[data-transition="primary-to-secondary"]').forEach((inter) => {
    const primary = inter.previousElementSibling;
    // .secondary peut être enveloppée dans son pin-spacer [data-pin-spacer]
    const next = inter.nextElementSibling;
    const secondary = next?.matches("[data-pin-spacer]") ? next.firstElementChild : next;
    if (!primary?.classList.contains("primary") || !secondary?.classList.contains("secondary")) return;

    gsap.matchMedia().add(
      {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        fullMotion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { reduceMotion } = context.conditions;

        // A. Sortie : fin du récit, bas de .primary au bas de l'écran ;
        //    partie visible = dernière hauteur d'écran de .primary
        const out = pixelTransition(primary, {
          start: "bottom bottom",
          regionTop: (el, height) => Math.max(0, el.offsetHeight - height),
          reveal: false,
          reduceMotion,
        });

        // B. Entrée : épinglée quand le centre de l'émulateur est au centre
        //    vertical de l'écran ; partie visible = une hauteur d'écran
        //    centrée sur l'émulateur. Recalculé à chaque refresh : suit les
        //    changements de hauteur, de bordures, de marges de .secondary.
        const emu = secondary.querySelector(".secondary__emu") ?? secondary;
        const emuCenter = () => {
          const box = emu.getBoundingClientRect();
          return box.top + box.height / 2 - secondary.getBoundingClientRect().top;
        };
        const into = pixelTransition(secondary, {
          // Haut de la section + (centre émulateur − demi-écran) au haut de l'écran
          start: () => `top+=${emuCenter() - window.innerHeight / 2} top`,
          regionTop: (_, height) => emuCenter() - height / 2,
          reveal: true,
          reduceMotion,
        });

        // C. Aimant. Mouvement réduit : pas d'aimant (défilement animé).
        //    `after` : partie de .secondary sous l'écran une fois l'émulateur
        //    centré (scroll possible au-delà du centrage, à annuler).
        const after = () => Math.max(0, secondary.offsetHeight - emuCenter() - window.innerHeight / 2);
        const magnet = reduceMotion ? null : createMagnet(primary, out.trigger, into.trigger, after);

        // Réglage « Réduire les animations » changé : nettoyer
        return () => {
          out.clean();
          into.clean();
          magnet?.();
        };
      }
    );
  });
}
