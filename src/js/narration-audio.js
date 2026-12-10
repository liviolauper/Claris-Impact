import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const SCROLL_SPEED = 700;
const SCROLL_DURATION = { min: 1.2, max: 3.5 };
const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getScroll = () => ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
const setScroll = (y) => {
  const smoother = ScrollSmoother.get();
  smoother ? smoother.scrollTop(y) : window.scrollTo(0, y);
};

function cueTarget(card) {
  const pin = card.closest("[data-postit-pin]");
  const trigger = pin && ScrollTrigger.getAll().find((t) => t.pin === pin);
  if (trigger) return trigger.start;
  const box = card.getBoundingClientRect();
  return getScroll() + box.top + box.height / 2 - window.innerHeight / 2;
}

export function initNarrationAudio() {
  const bar = document.querySelector(".ctrl-bar");
  const audio = bar?.querySelector(".ctrl-bar__audio");
  if (!audio) return;

  const button = (name) => bar.querySelector(`[data-ctrl="${name}"]`);
  const playButton = button("play");
  const soundButton = button("sound");
  const prevButton = button("prev");
  const nextButton = button("next");

  const cues = [
    { time: 0, target: () => 0 },
    ...[...document.querySelectorAll("[data-cue]")].map((card) => ({
      time: parseFloat(card.dataset.cue),
      target: () => cueTarget(card),
    })),
  ].sort((a, b) => a.time - b.time);

  const cueAtTime = (time) => cues.findLastIndex((cue) => cue.time <= time + 0.01);
  const cueAtScroll = (y) => Math.max(0, cues.findLastIndex((cue) => cue.target() <= y + 2));

  let follow = false;
  let current = 0;
  let tween = null;

  const scrollToCue = (index) => {
    tween?.kill();
    const from = getScroll();
    const to = cues[index].target();
    const distance = Math.abs(to - from);
    if (distance < 1) return;
    const proxy = { y: from };
    tween = gsap.to(proxy, {
      y: to,
      duration: reduceMotion()
        ? 0
        : gsap.utils.clamp(SCROLL_DURATION.min, SCROLL_DURATION.max, distance / SCROLL_SPEED),
      ease: "sine.inOut",
      onUpdate: () => setScroll(proxy.y),
      onComplete: () => (tween = null),
    });
  };

  const goToCue = (index) => {
    current = index;
    audio.currentTime = cues[index].time;
    scrollToCue(index);
  };

  audio.addEventListener("timeupdate", () => {
    const index = cueAtTime(audio.currentTime);
    if (index === current) return;
    current = index;
    if (follow) scrollToCue(index);
  });

  playButton?.addEventListener("click", () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    const here = cueAtScroll(getScroll());
    if (audio.ended || here !== cueAtTime(audio.currentTime)) audio.currentTime = cues[here].time;
    current = cueAtTime(audio.currentTime);
    follow = true;
    scrollToCue(current);
    audio.play();
  });

  prevButton?.addEventListener("click", () => {
    const index = cueAtTime(audio.currentTime);
    const restart = audio.currentTime - cues[index].time > 2;
    goToCue(restart ? index : Math.max(0, index - 1));
  });

  nextButton?.addEventListener("click", () => {
    goToCue(Math.min(cues.length - 1, cueAtTime(audio.currentTime) + 1));
  });

  soundButton?.addEventListener("click", () => {
    audio.muted = !audio.muted;
    soundButton.setAttribute("aria-pressed", String(!audio.muted));
  });

  audio.addEventListener("play", () => playButton?.setAttribute("aria-pressed", "true"));
  audio.addEventListener("pause", () => {
    playButton?.setAttribute("aria-pressed", "false");
    follow = false;
  });

  const takeOver = () => {
    if (!follow) return;
    follow = false;
    tween?.kill();
    tween = null;
  };
  window.addEventListener("wheel", takeOver, { passive: true });
  window.addEventListener("touchstart", takeOver, { passive: true });
  window.addEventListener("keydown", (event) => SCROLL_KEYS.includes(event.key) && takeOver());
}
