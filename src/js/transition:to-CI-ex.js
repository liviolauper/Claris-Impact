import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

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
//    2. Son haut touche le haut de l'écran : .secondary est épinglée.
//    3. Pendant DISTANCE hauteurs d'écran, elle se dépixellise par paliers
//       et s'éclaircit jusqu'à l'image nette (émulateur visible).
//
// Scroll inverse : tout revient en arrière.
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
    pixel.setRegion(regionTop(section, height), section.offsetWidth, height);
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
    // Parent [data-pin-spacer] (voir tst.html) : pin-spacer déjà en place,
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

  return () => {
    section.style.filter = "";
    pixel?.remove();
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
        const cleanOut = pixelTransition(primary, {
          start: "bottom bottom",
          regionTop: (el, height) => Math.max(0, el.offsetHeight - height),
          reveal: false,
          reduceMotion,
        });

        // B. Entrée : haut de .secondary au haut de l'écran ;
        //    partie visible = première hauteur d'écran de .secondary
        const cleanIn = pixelTransition(secondary, {
          start: "top top",
          regionTop: () => 0,
          reveal: true,
          reduceMotion,
        });

        // Réglage « Réduire les animations » changé : nettoyer
        return () => {
          cleanOut();
          cleanIn();
        };
      }
    );
  });
}
