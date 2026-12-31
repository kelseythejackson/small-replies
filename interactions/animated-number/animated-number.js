import { duration, easing, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

const DECIMALS = 3; // at most, which also hides noise such as 0.1 + 0.2
const decimalsOf = (n) => Math.min(DECIMALS, String(Number(n.toFixed(DECIMALS))).split('.')[1]?.length ?? 0);

/**
 * Counts from the old value to the new one. When values arrive faster than a
 * count takes, it shows each one at once, so it never lags behind. Screen readers get only the final
 * value, never the numbers in between. By default it shows the decimals of the value it counts to.
 * @param {HTMLElement} root
 * @param {{ value?: number, format?: (n: number) => string }} [options]
 */
export const createAnimatedNumber = once(function createAnimatedNumber(root, {
  value = Number(root.dataset.replyValue || 0),
  format,
} = {}) {
  let decimals = decimalsOf(value);
  const textOf = format ?? ((n) => n.toLocaleString(document.documentElement.lang || undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  const visible = document.createElement('span');
  visible.setAttribute('aria-hidden', 'true');
  const spoken = document.createElement('span');
  spoken.className = 'reply-sr-only';
  root.replaceChildren(visible, spoken);

  let current = value;
  let changedAt = -Infinity;
  let frame;
  let clock; // a browser animation without keyframes, for its timing and easing
  const paint = (n) => { visible.textContent = textOf(n); };
  paint(value);
  spoken.textContent = textOf(value);

  function stop() {
    cancelAnimationFrame(frame);
    clock?.cancel();
  }

  return {
    set(next) {
      if (Object.is(next, current)) return;
      stop();
      const from = current;
      const total = duration('slow', root);
      const start = performance.now();
      const rushed = start - changedAt < total;
      current = next;
      decimals = decimalsOf(next);
      changedAt = start;
      spoken.textContent = textOf(next);
      if (rushed || prefersReducedMotion() || document.hidden) return paint(next);
      clock = visible.animate(null, { duration: total, easing: easing('out', root) });
      const step = () => {
        const { progress } = clock.effect.getComputedTiming(); // null at the end
        paint(progress === null ? next : from + (next - from) * progress);
        if (progress !== null) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
    destroy() { stop(); root.replaceChildren(); },
  };
});
