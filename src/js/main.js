import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Header et barre de contrôle : disparaissent quand le scroll commence,
// réapparaissent en douceur quand il s'arrête (scrollEnd ≈ 200 ms sans scroll).
// Réglage système « Réduire les animations » actif : fondu seul, sans glissement.
const scrollBars = [
  { el: document.querySelector(".site-header"), yPercent: -100 }, // vers le haut
  { el: document.querySelector(".ctrl-bar"), yPercent: 100 }, // vers le bas
].filter(({ el }) => el);

if (scrollBars.length) {
  gsap.matchMedia().add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      fullMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const { reduceMotion } = context.conditions;

      const hide = () =>
        scrollBars.forEach(({ el, yPercent }) =>
          gsap.to(el, {
            yPercent: reduceMotion ? 0 : yPercent,
            autoAlpha: 0,
            duration: 0.3,
            ease: "power2.in",
            overwrite: true,
          })
        );

      const show = () =>
        scrollBars.forEach(({ el }) =>
          gsap.to(el, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: "power3.out",
            overwrite: true,
          })
        );

      ScrollTrigger.addEventListener("scrollStart", hide);
      ScrollTrigger.addEventListener("scrollEnd", show);

      // Réglage modifié pendant la visite : retirer ces écouteurs
      // (gsap.matchMedia remet aussi les barres dans leur état d'origine).
      return () => {
        ScrollTrigger.removeEventListener("scrollStart", hide);
        ScrollTrigger.removeEventListener("scrollEnd", show);
      };
    }
  );
}

// Charge l'iframe de l'émulateur (System 7.5.3 + ClarisImpact 2.0, dossier emu/)
// seulement lorsqu'elle approche de l'écran : son démarrage télécharge plusieurs Mo.
document.querySelectorAll("iframe[data-src]").forEach((frame) => {
  const load = () => {
    frame.src = frame.dataset.src;
    frame.removeAttribute("data-src");
  };
  if (!("IntersectionObserver" in window)) {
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
