import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { initTransitionToCIEx } from "./transition:to-CI-ex.js";
import { initPostIts } from "./narration-POSTIT.js";
import { initNarrationAudio } from "./narration-audio.js";
import { initReleve } from "./narration-releve.js";
import { initPixelVignette } from "./vignette-pixel.js";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// Rechargement de la page : toujours repartir du haut, sans restaurer la
// position de scroll précédente. "manual" : le navigateur ne la restaure
// plus ; ScrollTrigger oublie aussi celles qu'il a mémorisées.
ScrollTrigger.clearScrollMemory("manual");
window.scrollTo(0, 0);

// ScrollSmoother - start
if (document.querySelector("#smooth-content")) {
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      // Temps (s) que met le contenu à rattraper le scroll. 1 = doux sans
      // paraître « mou » ; monter vers 1.5 pour une ambiance plus lente.
      smooth: 1,
      // Écrans tactiles : léger lissage seulement (le doigt est déjà fluide)
      smoothTouch: 0.1,
    });

    // Liens internes (#chapitre-1…) : défilement lissé au lieu du saut natif
    const onLinkClick = (event) => {
      const href = event.target.closest('a[href^="#"]')?.getAttribute("href");
      const target = href && href !== "#" && document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      smoother.scrollTo(target, true, "top top");
    };
    document.addEventListener("click", onLinkClick);

    // Réglage « Réduire les animations » activé pendant la visite :
    // retirer smoother et écouteur, retour au scroll natif.
    return () => {
      smoother.kill();
      document.removeEventListener("click", onLinkClick);
    };
  });
}
// ScrollSmoother - end

// Vignette pixellisée de .secondary (pixels de 20 px, dessinée une fois par taille)
initPixelVignette();
initPostIts();

// Transition primary → secondary (pixellisation + fondu au noir).
// Après ScrollSmoother : les épinglages doivent être créés après lui.
initTransitionToCIEx();

const narration = initNarrationAudio();

// Outil de relevé des temps des phrases : seulement avec index.html?releve
if (new URLSearchParams(window.location.search).has("releve")) initReleve(narration);

// Ordre de calcul des ScrollTrigger = ordre des épinglages dans la page.
// Chaque épinglage ajoute de la hauteur : tout ce qui est plus bas doit être
// calculé après lui. Sans ce tri, les post-its des chapitres 2 à 5 (créés
// avant la transition, mais placés après) ignoraient sa hauteur.
// Épinglages d'abord, du haut vers le bas ; le reste ensuite (n'ajoute rien).
// Épinglage contenu dans un autre (post-its du chapitre 1 dans .primary) :
// l'intérieur d'abord, sa hauteur compte dans celle du contenant.
// GSAP retrie à chaque recalcul selon refreshPriority : l'ordre est donc
// inscrit là (plus haut dans la page = priorité plus forte, autres = 0).
const pageOrder = (a, b) => {
  if (a === b) return 0;
  if (a.contains(b)) return 1;
  if (b.contains(a)) return -1;
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
};
const pins = ScrollTrigger.getAll()
  .filter((t) => t.pin)
  .sort((a, b) => pageOrder(a.pin, b.pin));
pins.forEach((t, i) => (t.refreshPriority = t.vars.refreshPriority = pins.length - i));
ScrollTrigger.sort();
ScrollTrigger.refresh();






// Header et barre de contrôle :
// - disparaissent quand le scroll commence ;
// - réapparaissent quand le curseur entre dans les 40 px du haut (header)
//   ou du bas (barre) du viewport ;
// - restent affichés tant que le curseur est dans cette zone (ou sur la barre),
//   puis disparaissent 2 s après sa sortie ;
// - réapparaissent automatiquement en haut de la page et y restent affichés.
// Réglage système « Réduire les animations » actif : fondu seul, sans glissement.
const EDGE_ZONE = 40; // px
const HIDE_DELAY = 2; // s
const TOP_OFFSET = 1; // px : « en haut de la page » (tolère les scrolls fractionnaires)

const isAtTop = () => window.scrollY <= TOP_OFFSET;

const scrollBars = [
  {
    el: document.querySelector(".site-header"),
    yPercent: -100, // sort par le haut
    inZone: (y) => y <= EDGE_ZONE,
  },
  {
    el: document.querySelector(".ctrl-bar"),
    yPercent: 100, // sort par le bas
    inZone: (y) => y >= window.innerHeight - EDGE_ZONE,
  },
].filter(({ el }) => el);

// Au rechargement, le navigateur restaure la position de scroll : ce n'est pas
// un scroll du visiteur. Les barres ne réagissent qu'après ce délai.
let pageSettled = false;
const settle = () => setTimeout(() => (pageSettled = true), 500);
document.readyState === "complete" ? settle() : window.addEventListener("load", settle, { once: true });

if (scrollBars.length) {
  gsap.matchMedia().add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      fullMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const { reduceMotion } = context.conditions;
      // État propre à chaque barre : curseur dans la zone ? minuterie de masquage ?
      const bars = scrollBars.map((bar) => ({ ...bar, inside: false, timer: null }));

      const cancelHide = (bar) => {
        bar.timer?.kill();
        bar.timer = null;
      };

      const hide = (bar) => {
        cancelHide(bar);
        if (isAtTop()) return; // toujours affichées en haut de la page
        gsap.to(bar.el, {
          yPercent: reduceMotion ? 0 : bar.yPercent,
          autoAlpha: 0,
          duration: 0.3,
          ease: "power2.in",
          overwrite: true,
        });
      };

      const show = (bar) => {
        cancelHide(bar);
        gsap.to(bar.el, {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: "power3.out",
          overwrite: true,
        });
      };

      const setInside = (bar, inside) => {
        if (inside === bar.inside) return;
        bar.inside = inside;
        if (inside) {
          show(bar);
        } else {
          cancelHide(bar);
          bar.timer = gsap.delayedCall(HIDE_DELAY, () => hide(bar));
        }
      };

      // context.add("nom", fn) : fn n'est PAS exécutée tout de suite (contrairement à
      // context.add(fn)) ; ses animations sont rattachées au contexte et annulées si
      // le réglage change.
      const onScrollStart = context.add("onScrollStart", () => {
        if (!pageSettled) return; // scroll restauré par le navigateur au rechargement
        bars.forEach((bar) => bar.inside || hide(bar));
      });

      // Arrivée en haut de la page : réafficher. Départ du haut : masquer (couvre
      // un premier pas de scroll trop petit pour que scrollStart masque les barres).
      let wasAtTop = isAtTop();
      const onScroll = context.add("onScroll", () => {
        const atTop = isAtTop();
        if (atTop === wasAtTop) return;
        wasAtTop = atTop;
        if (atTop) {
          bars.forEach(show);
        } else if (pageSettled) {
          bars.forEach((bar) => bar.inside || hide(bar));
        }
      });

      const onPointerMove = context.add("onPointerMove", (event) => {
        bars.forEach((bar) =>
          setInside(bar, bar.inZone(event.clientY) || bar.el.contains(event.target))
        );
      });

      // Curseur sorti de la fenêtre : plus dans aucune zone
      const onPointerOut = context.add("onPointerOut", (event) => {
        if (!event.relatedTarget) bars.forEach((bar) => setInside(bar, false));
      });

      ScrollTrigger.addEventListener("scrollStart", onScrollStart);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerout", onPointerOut);

      // Réglage modifié pendant la visite : retirer écouteurs et minuteries
      // (gsap.matchMedia remet les barres dans leur état d'origine).
      return () => {
        bars.forEach(cancelHide);
        ScrollTrigger.removeEventListener("scrollStart", onScrollStart);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerout", onPointerOut);
      };
    }
  );
}

// Charge l'iframe de l'émulateur (System 7.5.3 + ClarisImpact 2.0, dossier emu/)
// seulement lorsqu'elle approche de l'écran : son démarrage télécharge plusieurs Mo.
// Exception : data-load="eager" → chargée tout de suite, au chargement de la page.
document.querySelectorAll("iframe[data-src]").forEach((frame) => {
  const load = () => {
    frame.src = frame.dataset.src;
    frame.removeAttribute("data-src");
  };
  if (frame.dataset.load === "eager" || !("IntersectionObserver" in window)) {
    load();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    },
    { rootMargin: "600px 0px" }
  );
  observer.observe(frame);
});

// Bouton « Réinitialiser » : recharge l'iframe, donc l'émulateur redémarre sur un
// disque neuf (ClarisImpact sur un Drawing vierge). Rien n'est conservé entre deux
// chargements.
document.querySelectorAll(".emu__reset").forEach((button) => {
  const frame = button.closest(".emu")?.querySelector("iframe");
  if (!frame) {
    return;
  }
  button.addEventListener("click", () => {
    if (frame.dataset.src) {
      return; // pas encore chargée : rien à réinitialiser
    }
    try {
      frame.contentWindow.location.reload();
    } catch {
      frame.src = frame.src; // page de l'iframe d'une autre origine
    }
  });
});
