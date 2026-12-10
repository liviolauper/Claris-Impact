import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const SCROLL_SPEED = 700;
const SCROLL_DURATION = { min: 1.2, max: 3.5 };
const PHRASE_LEAD = 2;
const AUTO_START_GRACE = 1500;
const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];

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

  const chapterEls = [...document.querySelectorAll("[data-chapter]")];
  const chapters = chapterEls.map((el, i) => {
    const secondary = el.querySelector(".secondary");
    const time = () => parseFloat(el.dataset.audioStart) || 0;
    return {
      el,
      time,
      end: () =>
        parseFloat(el.dataset.speechEnd) ||
        parseFloat(chapterEls[i + 1]?.dataset.audioStart) ||
        audio.duration ||
        Infinity,
      stops: () => el.hasAttribute("data-narration-stop"),
      target: () => Math.max(0, pageTop(el)),
      firstCard: el.querySelector("[data-cue]"),
      exercise: () =>
        secondary
          ? ScrollTrigger.getAll().find((t) => t.pin === secondary)?.end ?? pageTop(secondary)
          : null,
    };
  });
  if (!chapters.length) {
    chapters.push({
      el: null,
      time: () => 0,
      end: () => audio.duration || Infinity,
      stops: () => false,
      target: () => 0,
      firstCard: cards[0] ?? null,
      exercise: () => null,
    });
  }
  const chapterOf = (el) => chapters.find((chapter) => chapter.el?.contains(el)) ?? chapters[0];

  const cues = [
    ...chapters.map((chapter) => ({ time: chapter.time, target: chapter.target })),
    ...cards.map((card) => ({ time: () => cueTime(card), target: () => cueTarget(card) })),
  ].sort((a, b) => a.time() - b.time());

  const phrases = cards.flatMap((card) =>
    [...card.querySelectorAll(".post-it__phrase")].map((el) => ({ el, card }))
  );

  const lead = () => {
    const value = parseFloat(audio.dataset.phraseLead);
    return Number.isNaN(value) ? PHRASE_LEAD : value;
  };

  const explicitTime = (phrase) =>
    phrase.el.dataset.phrase ? parseFloat(phrase.el.dataset.phrase) : null;

  let times = null;
  const phraseTimes = () => {
    if (times) return times;
    times = cards.flatMap((card, c) => {
      const list = phrases.filter((phrase) => phrase.card === card);
      const next = cards[c + 1];
      const end = next && chapterOf(next) === chapterOf(card) ? cueTime(next) : chapterOf(card).end();
      const anchors = list.map((phrase, i) => explicitTime(phrase) ?? (i === 0 ? cueTime(card) : null));
      return interpolate(
        list.map((phrase) => phrase.el.textContent.trim().length),
        anchors,
        end
      );
    });
    return times;
  };

  const renderPhrases = () => {
    const list = phraseTimes();
    const time = audio.currentTime + 0.01;
    const now = list.findLastIndex((start) => start <= time);
    const shown = list.findLastIndex((start) => start <= time + lead());
    phrases.forEach((phrase, i) => {
      phrase.el.classList.toggle("is-shown", i <= shown);
      phrase.el.classList.toggle("is-said", i < now);
      phrase.el.classList.toggle("is-current", i === now);
    });
  };

  const setNarrating = (on) => document.body.classList.toggle("is-narrating", on);

  const atStop = () => {
    const chapter = chapters[chapterAtTime(audio.currentTime)];
    return chapter.stops() && audio.currentTime >= chapter.end() - 0.05;
  };
  const checkStop = () => {
    if (audio.paused || !atStop()) return;
    follow = false;
    audio.pause();
    setNarrating(false);
  };

  const cueAtTime = (time) => cues.findLastIndex((cue) => cue.time() <= time + lead() + 0.01);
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

  const jump = (time, y = null) => {
    pausedAt = null;
    audio.currentTime = time;
    current = cueAtTime(time);
    follow = !audio.paused && !unlocking;
    if (unlocking) keepUnlockTime = true;
    scrollToY(y ?? cues[current].target());
    renderPhrases();
  };

  const goToChapter = (index) => jump(chapters[index].time());

  const atExercise = (index) => {
    const exercise = chapters[index].exercise();
    return exercise !== null && getScroll() >= exercise - 2;
  };

  audio.addEventListener("loadedmetadata", () => (times = null));

  audio.addEventListener("timeupdate", () => {
    renderPhrases();
    const index = cueAtTime(audio.currentTime);
    if (index === current) return;
    current = index;
    if (follow) scrollToCue(index);
  });

  const play = () => {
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
    return playAudio();
  };

  const playAudio = () =>
    audio.play().catch(() => {
      if (audio.muted) return;
      setMuted(true);
      return audio.play().catch(() => {});
    });

  const startAt = (time) => {
    jump(time);
    follow = true;
    playAudio();
  };

  playButton?.addEventListener("click", () => {
    if (!audio.paused) {
      audio.pause();
      return;
    }
    play();
  });

  prevButton?.addEventListener("click", () => {
    const index = chapterAtTime(audio.currentTime);
    const restart = atExercise(index) || audio.currentTime - chapters[index].time() > 2;
    goToChapter(restart ? index : Math.max(0, index - 1));
  });

  nextButton?.addEventListener("click", () => {
    const index = chapterAtTime(audio.currentTime);
    const exercise = chapters[index].exercise();
    if (exercise !== null && !atExercise(index)) jump(chapters[index].end(), exercise);
    else if (index + 1 < chapters.length) goToChapter(index + 1);
  });

  document.querySelectorAll("[data-skip-exercise]").forEach((skip) =>
    skip.addEventListener("click", () => {
      const next = chapters[chapters.indexOf(chapterOf(skip)) + 1];
      if (next) startAt(next.time());
    })
  );

  const emuFrames = [...document.querySelectorAll(".emu__frame")];
  const syncEmu = (frame) =>
    frame.contentWindow?.postMessage({ type: "claris:audio", muted: audio.muted }, window.location.origin);
  emuFrames.forEach((frame) => frame.addEventListener("load", () => syncEmu(frame)));

  const setMuted = (muted) => {
    audio.muted = muted;
    soundButton?.setAttribute("aria-pressed", String(!muted));
    if (soundButton) soundButton.dataset.state = muted ? "audio:off" : "audio:on";
    emuFrames.forEach(syncEmu);
  };

  soundButton?.addEventListener("click", () => setMuted(!audio.muted));

  let hasPlayed = false;
  let graceUntil = 0;
  let unlocking = false;
  let keepUnlockTime = false;
  const reachedFirst = () =>
    chapters[0].firstCard !== null && getScroll() >= cueTarget(chapters[0].firstCard) - 2;

  const autoStart = (index) => {
    if (tween || !answered || !audio.paused || !chapters[index].firstCard) return;
    const fresh = !hasPlayed && index === 0;
    const resume = hasPlayed && atStop() && index === chapterAtTime(audio.currentTime) + 1;
    if (!fresh && !resume) return;
    if (resume) audio.currentTime = chapters[index].time();
    graceUntil = performance.now() + AUTO_START_GRACE;
    const wasUnlocking = unlocking;
    unlocking = false;
    play();
    if (wasUnlocking && !audio.paused) onPlay();
  };

  const unlock = () => {
    if (!audio.paused) return;
    unlocking = true;
    audio
      .play()
      .then(() => unlocking && audio.pause())
      .catch(() => (unlocking = false));
  };

  const dialog = document.querySelector("[data-sound-dialog]");
  let answered = !dialog || navigator.getAutoplayPolicy?.(audio) === "allowed";

  const answer = (soundOn) => {
    answered = true;
    setMuted(!soundOn);
    dialog.close();
    if (reachedFirst()) autoStart(0);
    else if (soundOn) unlock();
  };

  if (!answered) {
    dialog.querySelectorAll("[data-sound-choice]").forEach((choice) =>
      choice.addEventListener("click", () => answer(choice.dataset.soundChoice === "on"))
    );
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      answer(false);
    });
    dialog.showModal();
  }

  chapters.forEach((chapter, index) => {
    if (!chapter.firstCard) return;
    ScrollTrigger.create({ start: () => cueTarget(chapter.firstCard), onEnter: () => autoStart(index) });
  });

  const tick = () => {
    renderPhrases();
    checkStop();
  };

  const setPlayState = (playing) => {
    playButton?.setAttribute("aria-pressed", String(playing));
    if (playButton) playButton.dataset.state = playing ? "pause" : "play";
  };

  const onPlay = () => {
    hasPlayed = true;
    setPlayState(true);
    setNarrating(true);
    gsap.ticker.add(tick);
    document.dispatchEvent(new CustomEvent("narration:play"));
  };
  audio.addEventListener("play", () => unlocking || onPlay());
  audio.addEventListener("pause", () => {
    if (unlocking) {
      unlocking = false;
      if (!keepUnlockTime) audio.currentTime = 0;
      keepUnlockTime = false;
      return;
    }
    setPlayState(false);
    if (follow && tween) {
      tween.pause();
      pausedAt = getScroll();
      setAutoScroll(false);
    }
    follow = false;
    gsap.ticker.remove(tick);
    renderPhrases();
    if (!audio.ended && !atStop()) document.dispatchEvent(new CustomEvent("narration:pause"));
  });
  audio.addEventListener("ended", () => setNarrating(false));

  const takeOver = () => {
    if (performance.now() < graceUntil) return;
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
