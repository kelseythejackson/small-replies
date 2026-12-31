import { duration, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Counts from the old value to the new one. When values arrive faster than a
 * count takes, it shows each one at once, so it never lags behind. Screen readers get only the final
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

  let current = value;
  let changedAt = -Infinity;
  let frame;
  const paint = (n) => { visible.textContent = format(n); };
  paint(value);
  spoken.textContent = format(value);

  return {
    set(next) {
      if (Object.is(next, current)) return;
      cancelAnimationFrame(frame);
      const from = current;
      const total = duration('slower', root);
      const start = performance.now();
      const rushed = start - changedAt < total;
      current = next;
      changedAt = start;
      spoken.textContent = format(next);
      if (rushed || prefersReducedMotion() || document.hidden) return paint(next);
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
