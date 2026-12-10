import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(ScrollTrigger, CustomEase);

const easeStandard = CustomEase.create("ease-standard", "M0,0 C0.22,0.61 0.36,1 1,1");

function revealPostIt(card) {
  let played = false;

  gsap.matchMedia().add(
    {
      bigScreen: "(min-width: 1181px)",
      reducedMotion: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { bigScreen, reducedMotion } = context.conditions;

      if (reducedMotion || played) {
        gsap.set(card, { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.set(card, { autoAlpha: bigScreen ? 0 : 1, y: 24 });

      gsap.to(card, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: easeStandard,
        scrollTrigger: {
          trigger: card,
          start: "top+=24 88%",
          once: true,
          onEnter: () => {
            played = true;
          },
        },
      });
    }
  );
}

const STICKY_DISTANCE = 1;

function pinPostIt(pin) {
  const card = pin.querySelector(".post-it");
  if (!card) return;

  const cardTop = () =>
    card.getBoundingClientRect().top -
    gsap.getProperty(card, "y") -
    (gsap.getProperty(card, "yPercent") / 100) * card.offsetHeight;
  const offset = () => cardTop() - pin.getBoundingClientRect().top;

  ScrollTrigger.create({
    trigger: pin,
    start: () => `top+=${offset() + card.offsetHeight / 2} center`,
    end: () => `+=${window.innerHeight * STICKY_DISTANCE}`,
    pin: true,
    pinSpacing: true,
    refreshPriority: 1,
    invalidateOnRefresh: true,
  });
}

// Flottement : assez ample pour être remarqué, assez lent et faible pour lire
const FLOAT_Y = 6; // px de part et d'autre : dérive verticale, la plus visible
const FLOAT_X = 2.5; // px de part et d'autre : dérive horizontale, discrète
const FLOAT_DURATION_Y = 3.2; // s par aller : lent, l'œil suit le texte sans effort
const FLOAT_DURATION_X = 4.6; // s par aller : décalé du vertical, mouvement non mécanique

function floatPostIt(card) {
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const amplitude = () => (FLOAT_Y / card.offsetHeight) * 100;

    gsap.fromTo(
      card,
      { yPercent: () => -amplitude() },
      {
        yPercent: () => amplitude(),
        duration: FLOAT_DURATION_Y,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      }
    );

    gsap.fromTo(
      card,
      { x: -FLOAT_X },
      {
        x: FLOAT_X,
        duration: FLOAT_DURATION_X,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      }
    );
  });
}

export function initPostIts() {
  document.querySelectorAll(".post-it[data-gsap-reveal]").forEach(revealPostIt);
  document.querySelectorAll("[data-postit-pin]").forEach(pinPostIt);
  document.querySelectorAll("[data-postit-pin] .post-it").forEach(floatPostIt);
}
