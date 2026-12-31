import { duration, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Counts from the old value to the new one. Screen readers get only the final
 * value, never the numbers in between.
 * @param {HTMLElement} root
 * @param {{ value?: number, format?: (n: number) => string }} [options]
 */
export const createAnimatedNumber = once(function createAnimatedNumber(root, {
  value = Number(root.dataset.replyValue || 0),
  format = (n) => Math.round(n).toLocaleString(document.documentElement.lang || undefined),
} = {}) {
  const visible = document.createElement('span');
  visible.setAttribute('aria-hidden', 'true');
  const spoken = document.createElement('span');
  spoken.className = 'reply-sr-only';
  root.replaceChildren(visible, spoken);

  let shown = value;
  let frame;
  const paint = (n) => { shown = n; visible.textContent = format(n); };
  paint(value);
  spoken.textContent = format(value);

  return {
    set(next) {
      cancelAnimationFrame(frame);
      spoken.textContent = format(next);
      if (prefersReducedMotion() || document.hidden) return paint(next);
      const from = shown; // continues from wherever an earlier count had got to
      const total = duration('slower');
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / total));
        const eased = 1 - (1 - t) ** 3;
        paint(t === 1 ? next : from + (next - from) * eased);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    destroy() { cancelAnimationFrame(frame); root.replaceChildren(); },
  };
});
