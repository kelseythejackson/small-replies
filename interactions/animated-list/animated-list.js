import { announce } from '../../shared/a11y.js';
import { animate, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Animates items as they enter, leave and move (FLIP: measure, change, play).
 * `mutate` is where the DOM changes, so any renderer can supply its own.
 */
export const createAnimatedList = once(function createAnimatedList(list) {
  /**
   * Runs `mutate`, fades in new items and slides the rest to their new place.
   * If the DOM changes a moment later, as in Vue, return a promise from `mutate`.
   */
  function update(mutate) {
    const before = new Map([...list.children].map((el) => [el, el.getBoundingClientRect().top]));
    const pending = mutate();
    if (typeof pending?.then === 'function') return pending.then(() => play(before));
    play(before);
  }

  function play(before) {
    for (const el of list.children) {
      if (!before.has(el)) {
        animate(el, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }]);
        continue;
      }
      const moved = before.get(el) - el.getBoundingClientRect().top;
      if (moved && !prefersReducedMotion()) {
        animate(el, [{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 'slow' });
      }
    }
  }

  /** Fades an item out, removes it, then closes the gap. */
  async function remove(item, { mutate = () => item.remove(), message = 'Item removed' } = {}) {
    if (item.inert) return; // already leaving
    // Focus would be lost with the item, so hand it to a neighbor first.
    if (item.contains(document.activeElement)) {
      const neighbor = [item.nextElementSibling, item.previousElementSibling].find((el) => el && !el.inert);
      const target = neighbor?.querySelector('button, a[href], input') ?? list;
      if (target === list) list.tabIndex = -1;
      target.focus();
    }
    item.inert = true;
    if (message) announce(message);
    await animate(item, [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateX(-16px)' },
    ], { duration: 'fast', easing: 'in', fill: 'forwards' });
    await update(mutate);
  }

  return { update, remove, destroy() {} };
});
