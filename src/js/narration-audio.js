import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const SCROLL_SPEED = 700;
const SCROLL_DURATION = { min: 1.2, max: 3.5 };
const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
const PAUSE_WEIGHT = { ",": 1, ";": 1.5, ":": 1.5, ".": 2, "?": 2, "!": 2, "…": 2 };
const SYLLABLE_MAX = 0.6;
const DIGIT_SYLLABLES = 1.5;
const VOWELS = /[aeiouyàâäéèêëîïôöùûüÿœæ]+/g;

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getScroll = () => ScrollSmoother.get()?.scrollTop() ?? window.scrollY;
const setScroll = (y) => {
  const smoother = ScrollSmoother.get();
  smoother ? smoother.scrollTop(y) : window.scrollTo(0, y);
};

function pageTop(el) {
  const smoother = ScrollSmoother.get();
  return smoother ? smoother.offset(el, "top top") : el.getBoundingClientRect().top + window.scrollY;
}

function cueTarget(card) {
  const pin = card.closest("[data-postit-pin]");
  const trigger = pin && ScrollTrigger.getAll().find((t) => t.pin === pin);
  if (trigger) return trigger.start;
  const box = card.getBoundingClientRect();
  return getScroll() + box.top + box.height / 2 - window.innerHeight / 2;
}

function interpolate(lengths, anchors, end) {
  const times = [...anchors];
  let i = 0;
  while (i < times.length) {
    let j = i + 1;
    while (j < times.length && times[j] === null) j++;
    const next = j < times.length ? times[j] : end;
    const total = lengths.slice(i, j).reduce((sum, length) => sum + length, 0) || 1;
    let done = 0;
    for (let k = i + 1; k < j; k++) {
      done += lengths[k - 1];
      times[k] = times[i] + ((next - times[i]) * done) / total;
    }
    i = j;
  }
  return times;
}

function syllables(word) {
  const letters = word.toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüÿœæç]/g, "");
  const digits = word.replace(/\D/g, "").length * DIGIT_SYLLABLES;
  const groups = letters.match(VOWELS)?.length ?? 0;
  const silent = groups > 1 && /[^aeiouy]es?$/.test(letters) ? 1 : 0;
  return groups - silent + digits;
}

function wordWeight(word) {
  return syllables(word) + (PAUSE_WEIGHT[word.trim().slice(-1)] ?? 0);
}

function splitWords(el) {
  const parts = el.textContent.split(/(\s+)/).filter(Boolean);
  el.textContent = "";
  return parts.flatMap((part) => {
    if (!part.trim()) {
      el.append(part);
      return [];
    }
    const span = document.createElement("span");
    span.className = "post-it__word";
    span.textContent = part;
    el.append(span);
    return [{ el: span, weight: wordWeight(part) }];
  });
}

function spreadWords(words, start, end) {
  const total = words.reduce((sum, word) => sum + word.weight, 0) || 1;
  const step = Math.min((end - start) / total, SYLLABLE_MAX);
  let done = 0;
  return words.map((word) => {
    const time = start + done * step;
    done += word.weight;
    return time;
  });
}

export function initNarrationAudio() {
  const bar = document.querySelector(".ctrl-bar");
  const audio = bar?.querySelector(".ctrl-bar__audio");
  if (!audio) return null;

  const button = (name) => bar.querySelector(`[data-ctrl="${name}"]`);
  const playButton = button("play");
  const soundButton = button("sound");
  const prevButton = button("prev");
  const nextButton = button("next");

  const cards = [...document.querySelectorAll("[data-cue]")];
  const cueTime = (card) => parseFloat(card.dataset.cue);

  const chapters = [...document.querySelectorAll("[data-chapter]")].map((el) => {
    const secondary = el.querySelector(".secondary");
    return {
      time: () => parseFloat(el.dataset.audioStart) || 0,
      target: () => Math.max(0, pageTop(el)),
      exercise: () =>
        ScrollTrigger.getAll().find((t) => t.pin === secondary)?.end ??
        (secondary ? pageTop(secondary) : pageTop(el)),
    };
  });
  if (!chapters.length) chapters.push({ time: () => 0, target: () => 0, exercise: () => 0 });

  const cues = [
    ...chapters.map((chapter) => ({ time: chapter.time, target: chapter.target })),
    ...cards.map((card) => ({ time: () => cueTime(card), target: () => cueTarget(card) })),
  ].sort((a, b) => a.time() - b.time());

  const phrases = cards.flatMap((card) =>
    [...card.querySelectorAll(".post-it__phrase")].map((el) => ({ el, card, words: splitWords(el) }))
  );

  const speechEnd = () => parseFloat(audio.dataset.speechEnd) || audio.duration || 0;
  const explicitTime = (phrase) =>
    phrase.el.dataset.phrase ? parseFloat(phrase.el.dataset.phrase) : null;

  let times = null;
  let wordTimes = null;
  const phraseTimes = () => {
    if (times) return times;
    times = cards.flatMap((card, c) => {
      const list = phrases.filter((phrase) => phrase.card === card);
      const end = c + 1 < cards.length ? cueTime(cards[c + 1]) : speechEnd();
      const anchors = list.map((phrase, i) => explicitTime(phrase) ?? (i === 0 ? cueTime(card) : null));
      return interpolate(
        list.map((phrase) => phrase.el.textContent.trim().length),
        anchors,
        end
      );
    });
    wordTimes = phrases.map((phrase, i) =>
      spreadWords(phrase.words, times[i], i + 1 < phrases.length ? times[i + 1] : speechEnd())
    );
    return times;
  };

  const renderPhrases = () => {
    const list = phraseTimes();
    const time = audio.currentTime + 0.01;
    const now = list.findLastIndex((start) => start <= time);
    phrases.forEach((phrase, i) => {
      phrase.el.classList.toggle("is-said", i < now);
      phrase.el.classList.toggle("is-current", i === now);
      const word = i === now ? wordTimes[i].findLastIndex((start) => start <= time) : -1;
      phrase.words.forEach((w, j) => w.el.classList.toggle("is-current", j === word));
    });
  };

  const setNarrating = (on) => document.body.classList.toggle("is-narrating", on);

  const atStop = () => audio.currentTime >= parseFloat(audio.dataset.speechEnd) - 0.05;
  const checkStop = () => {
    if (audio.paused || !atStop()) return;
    follow = false;
    audio.pause();
    setNarrating(false);
  };

  const cueAtTime = (time) => cues.findLastIndex((cue) => cue.time() <= time + 0.01);
  const cueAtScroll = (y) => Math.max(0, cues.findLastIndex((cue) => cue.target() <= y + 2));

  const chapterAtTime = (time) =>
    Math.max(0, chapters.findLastIndex((chapter) => chapter.time() <= time + 0.01));

  let follow = false;
  let current = 0;
  let tween = null;
  let pausedAt = null;

  const setAutoScroll = (on) => document.body.classList.toggle("is-autoscrolling", on);

  const stopScroll = () => {
    tween?.kill();
    tween = null;
    setAutoScroll(false);
  };

  const scrollToY = (to) => {
    stopScroll();
    const from = getScroll();
    const distance = Math.abs(to - from);
    if (distance < 1) return;
    const proxy = { y: from };
    setAutoScroll(true);
    tween = gsap.to(proxy, {
      y: to,
      duration: reduceMotion()
        ? 0
        : gsap.utils.clamp(SCROLL_DURATION.min, SCROLL_DURATION.max, distance / SCROLL_SPEED),
      ease: "sine.inOut",
      onUpdate: () => setScroll(proxy.y),
      onComplete: () => {
        tween = null;
        setAutoScroll(false);
      },
    });
  };

  const scrollToCue = (index) => scrollToY(cues[index].target());

  const jump = (time, y) => {
    pausedAt = null;
    audio.currentTime = time;
    current = cueAtTime(time);
    follow = !audio.paused;
    scrollToY(y);
    renderPhrases();
  };

  const goToChapter = (index) => jump(chapters[index].time(), chapters[index].target());

  const atExercise = (index) => getScroll() >= chapters[index].exercise() - 2;

  audio.addEventListener("loadedmetadata", () => (times = null));

  audio.addEventListener("timeupdate", () => {
    renderPhrases();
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
    follow = true;
    if (tween && pausedAt !== null && Math.abs(getScroll() - pausedAt) < 2) {
      setAutoScroll(true);
      tween.resume();
    } else {
      const here = cueAtScroll(getScroll());
      if (audio.ended || atStop() || here !== cueAtTime(audio.currentTime)) audio.currentTime = cues[here].time();
      current = cueAtTime(audio.currentTime);
      scrollToCue(current);
    }
    pausedAt = null;
    audio.play();
  });

  prevButton?.addEventListener("click", () => {
    const index = chapterAtTime(audio.currentTime);
    const restart = atExercise(index) || audio.currentTime - chapters[index].time() > 2;
    goToChapter(restart ? index : Math.max(0, index - 1));
  });

  nextButton?.addEventListener("click", () => {
    const index = chapterAtTime(audio.currentTime);
    if (index + 1 < chapters.length) goToChapter(index + 1);
    else if (!atExercise(index)) jump(speechEnd(), chapters[index].exercise());
  });

  const emuFrames = [...document.querySelectorAll(".emu__frame")];
  const syncEmu = (frame) =>
    frame.contentWindow?.postMessage({ type: "claris:audio", muted: audio.muted }, window.location.origin);
  emuFrames.forEach((frame) => frame.addEventListener("load", () => syncEmu(frame)));

  soundButton?.addEventListener("click", () => {
    audio.muted = !audio.muted;
    soundButton.setAttribute("aria-pressed", String(!audio.muted));
    soundButton.dataset.state = audio.muted ? "audio:off" : "audio:on";
    emuFrames.forEach(syncEmu);
  });

  const tick = () => {
    renderPhrases();
    checkStop();
  };

  const setPlayState = (playing) => {
    playButton?.setAttribute("aria-pressed", String(playing));
    if (playButton) playButton.dataset.state = playing ? "pause" : "play";
  };

  audio.addEventListener("play", () => {
    setPlayState(true);
    setNarrating(true);
    gsap.ticker.add(tick);
  });
  audio.addEventListener("pause", () => {
    setPlayState(false);
    if (follow && tween) {
      tween.pause();
      pausedAt = getScroll();
      setAutoScroll(false);
    }
    follow = false;
    gsap.ticker.remove(tick);
    renderPhrases();
  });
  audio.addEventListener("ended", () => setNarrating(false));

  const takeOver = () => {
    if (!tween && !follow) return;
    follow = false;
    pausedAt = null;
    stopScroll();
  };
  window.addEventListener("wheel", takeOver, { passive: true });
  window.addEventListener("touchstart", takeOver, { passive: true });
  window.addEventListener("keydown", (event) => SCROLL_KEYS.includes(event.key) && takeOver());

  return {
    audio,
    phrases,
    phraseTimes,
    setPhraseTime(index, time) {
      const phrase = phrases[index];
      phrase.el.dataset.phrase = time.toFixed(2);
      if (phrase.card.querySelector(".post-it__phrase") === phrase.el) {
        phrase.card.dataset.cue = time.toFixed(2);
      }
      times = null;
      renderPhrases();
    },
    snapshot(index) {
      const phrase = phrases[index];
      return { phrase: phrase.el.dataset.phrase ?? null, cue: phrase.card.dataset.cue };
    },
    restore(index, snapshot) {
      const phrase = phrases[index];
      if (snapshot.phrase === null) delete phrase.el.dataset.phrase;
      else phrase.el.dataset.phrase = snapshot.phrase;
      phrase.card.dataset.cue = snapshot.cue;
      times = null;
      renderPhrases();
    },
  };
}
