import { prefersReducedMotion } from '../shared/motion.js';

const dark = matchMedia('(prefers-color-scheme: dark)');
const mix = (a, b, t) => `rgb(${a.map((n, i) => Math.round(n + (b[i] - n) * t)).join()})`;

/** The toggle in the tab icon: `on` runs from 0 to 1. Matches share/favicon.svg at 1. */
function icon(on) {
  const [off, full, knob] = dark.matches
    ? [[104, 92, 150], [185, 167, 255], '#28165c']
    : [[176, 164, 222], [101, 71, 199], '#fdf9f6'];
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect y="5" width="32" height="22" rx="11" fill="${mix(off, full, on)}"/><circle cx="${(11 + 10 * on).toFixed(1)}" cy="16" r="7.5" fill="${knob}"/></svg>`)}`;
}

/** The tab icon answers a press too: it switches off and on again. Browsers do
    not play animated icons themselves, so each frame is set from here. */
export function setupFavicon() {
  const link = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  const rest = link.href;
  const HALF = 200;
  const HOLD = 120;
  let timer;

  function flip() {
    if (timer || prefersReducedMotion()) return;
    const start = performance.now();
    const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
    timer = setInterval(() => {
      const t = performance.now() - start;
      if (t >= HALF * 2 + HOLD) {
        clearInterval(timer);
        timer = undefined;
        link.href = rest;
        return;
      }
      link.href = icon(t < HALF + HOLD ? 1 - ease(t / HALF) : ease((t - HALF - HOLD) / HALF));
    }, 40);
  }

  document.addEventListener('click', (event) => {
    if (event.target.closest('a, button, input, summary, .bit')) flip();
  });
  setTimeout(flip, 900); // once on arrival
}
