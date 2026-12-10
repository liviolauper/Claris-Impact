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

export function initPostIts() {
  document.querySelectorAll(".post-it[data-gsap-reveal]").forEach(revealPostIt);
}
