import { gsap } from "gsap";

const STORAGE_KEY = "claris-impact:releve-chap-1";

export function initReleve(narration) {
  if (!narration) return;
  const { audio, phrases } = narration;

  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  saved?.forEach((time, i) => time !== null && phrases[i] && narration.setPhraseTime(i, time));

  let next = 0;
  const marks = [];

  const save = () => {
    const values = phrases.map((phrase) => (phrase.el.dataset.phrase ? parseFloat(phrase.el.dataset.phrase) : null));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  };

  const excerpt = (i) => {
    const text = phrases[i]?.el.textContent.trim() ?? "";
    return text.length > 48 ? `${text.slice(0, 48)}…` : text;
  };

  const panel = document.createElement("div");
  panel.style.cssText =
    "position:fixed;top:48px;left:8px;z-index:100;max-width:420px;padding:8px 12px;" +
    "background:#000;color:#ffffb4;font:12px/1.5 monospace;white-space:pre-wrap;pointer-events:none";
  document.body.append(panel);

  const draw = () => {
    const target = next < phrases.length ? `${next + 1}/${phrases.length} « ${excerpt(next)} »` : "toutes relevées";
    panel.textContent =
      `RELEVÉ — audio ${audio.currentTime.toFixed(2)} s ${audio.paused ? "(pause)" : ""}\n` +
      `Prochaine phrase : ${target}\n` +
      "T marquer · Z annuler · R recommencer · P afficher les valeurs";
  };
  gsap.ticker.add(draw);

  const print = () => {
    const times = narration.phraseTimes();
    console.table(
      phrases.map((phrase, i) => ({
        phrase: excerpt(i),
        "data-phrase": phrase.el.dataset.phrase ?? `(estimé ${times[i].toFixed(2)})`,
      }))
    );
    const cards = [...new Set(phrases.map((phrase) => phrase.card))];
    console.log(
      cards
        .map((card, c) => `Post-it ${c + 1} : data-cue="${card.dataset.cue}"`)
        .concat(
          phrases.map((phrase, i) =>
            phrase.el.dataset.phrase ? `« ${excerpt(i)} » : data-phrase="${phrase.el.dataset.phrase}"` : null
          )
        )
        .filter(Boolean)
        .join("\n")
    );
  };

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "t" && next < phrases.length) {
      marks.push({ index: next, snapshot: narration.snapshot(next) });
      narration.setPhraseTime(next, audio.currentTime);
      next++;
      save();
    } else if (key === "z" && marks.length) {
      const { index, snapshot } = marks.pop();
      narration.restore(index, snapshot);
      next = index;
      save();
    } else if (key === "r") {
      next = 0;
      marks.length = 0;
      audio.currentTime = 0;
    } else if (key === "p") {
      print();
    }
  });
}
