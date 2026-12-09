// Small effects: synthesized sounds (Web Audio, no files) and a confetti burst.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let ctx: AudioContext | null = null;
let soundOn = (() => {
  try {
    return localStorage.getItem("pypath.sound") !== "off";
  } catch {
    return true;
  }
})();

export const isSoundOn = () => soundOn;
export function setSoundOn(on: boolean) {
  soundOn = on;
  try {
    localStorage.setItem("pypath.sound", on ? "on" : "off");
  } catch {
    /* not saved; the setting lasts for this visit */
  }
}

/** Play notes as [frequency Hz, start s, length s]. */
function play(notes: [number, number, number][], type: OscillatorType = "sine", volume = 0.12) {
  if (!soundOn) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    for (const [freq, start, len] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + start);
      gain.gain.linearRampToValueAtTime(volume, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + len);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + len + 0.05);
    }
  } catch {
    /* audio unavailable: stay silent */
  }
}

export const sounds = {
  correct: () => play([[660, 0, 0.12], [880, 0.09, 0.2]]),
  wrong: () => play([[220, 0, 0.18], [185, 0.12, 0.22]], "triangle", 0.1),
  achievement: () => play([[784, 0, 0.12], [988, 0.08, 0.12], [1319, 0.16, 0.3]], "triangle", 0.09),
  complete: () => play([[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.4]]),
};

export function confetti() {
  if (reducedMotion()) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50";
  document.body.appendChild(canvas);
  const dpr = window.devicePixelRatio || 1;
  const W = (canvas.width = innerWidth * dpr);
  const H = (canvas.height = innerHeight * dpr);
  const c = canvas.getContext("2d")!;
  // Studio palette (matches the --lv* tokens in index.css).
  const colors = ["#6a45f5", "#ff7a45", "#12b886", "#f5a524", "#e0459b", "#2e90fa"];
  const parts = Array.from({ length: 110 }, () => ({
    x: W / 2,
    y: H * 0.45,
    vx: (Math.random() - 0.5) * 22 * dpr,
    vy: (-Math.random() * 18 - 6) * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    s: (Math.random() * 6 + 5) * dpr,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const start = performance.now();
  const frame = (t: number) => {
    const age = t - start;
    c.clearRect(0, 0, W, H);
    c.globalAlpha = Math.max(0, 1 - age / 1600);
    for (const p of parts) {
      p.vy += 0.6 * dpr;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.fillStyle = p.color;
      c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      c.restore();
    }
    if (age < 1600) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
