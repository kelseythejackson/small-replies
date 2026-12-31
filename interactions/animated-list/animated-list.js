import { announce } from '../../shared/a11y.js';
import { measure, measureAll, play, stop } from '../../shared/flip.js';
import { messagesFor } from '../../shared/messages.js';
import { animate, directionOf, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Animates items as they enter, leave and move, in a list or a grid.
 * `mutate` is where the DOM changes, so any renderer can supply its own.
 * A change during an animation carries on from where each item is on screen.
 */
export const createAnimatedList = once(function createAnimatedList(list) {
  /**
   * Runs `mutate`, fades in new items and slides the rest to their new place.
   * If the DOM changes a moment later, as in Vue, return a promise from `mutate`.
   */
  function update(mutate) {
    const before = measureAll(list);
    const slide = () => play(list, before, { from: -8, duration: 'slow' });
    const pending = mutate();
    if (typeof pending?.then === 'function') return pending.then(slide);
    slide();
  }

  /** Lifts an item out of the layout, exactly where it is, so the gap can close while it fades. */
  function lift(item) {
    const { x, y } = measure(item);
    const { offsetTop, offsetLeft } = item;
    const { width, height } = item.getBoundingClientRect();
    stop(item);
    Object.assign(item.style, {
      position: 'absolute', top: `${offsetTop}px`, left: `${offsetLeft}px`, margin: '0',
      boxSizing: 'border-box', width: `${width}px`, height: `${height}px`, pointerEvents: 'none',
    });
    return { x, y };
  }

  /** Fades an item out while the gap closes, then removes it. */
  async function remove(item, { mutate = () => item.remove(), message = messagesFor('animatedList', { removed: 'Item removed' }).removed } = {}) {
    if (item.inert) return; // already leaving
    // Focus would be lost with the item, so hand it to a neighbor first.
    if (item.contains(document.activeElement)) {
      const neighbor = [item.nextElementSibling, item.previousElementSibling].find((el) => el && !el.inert);
      const target = neighbor?.querySelector('button, a[href], input') ?? list;
      if (target === list) list.tabIndex = -1;
      target.focus();
    }
    const { opacity } = measure(item);
    const { cssText } = item.style;
    item.inert = true;
    if (message) announce(message);
    let x = 0;
    let y = 0;
    // Reduced motion: the others would jump onto the fading item, so they wait for it.
    if (!prefersReducedMotion()) update(() => { ({ x, y } = lift(item)); });
    await animate(item, [
      { opacity, transform: `translate(${x}px, ${y}px)` },
      { opacity: 0, transform: `translate(${x - 16 * directionOf(item)}px, ${y}px)` },
    ], { duration: 'fast', easing: 'in', fill: 'forwards' });
    const played = item.getAnimations(); // an element outside the page lists none
    await update(mutate);
    if (item.isConnected) return;
    // Leave the element as it was, so it can be put back.
    played.forEach((animation) => animation.cancel());
    item.inert = false;
    item.style.cssText = cssText;
  }

  return { update, remove, destroy() {} };
});
