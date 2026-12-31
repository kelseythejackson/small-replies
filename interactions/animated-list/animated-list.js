import { announce } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { animate, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

const ID = 'reply-list';
const running = (el) => el.getAnimations().filter((animation) => animation.id === ID);
const stop = (el) => running(el).forEach((animation) => animation.cancel());

/** Where an item is on screen, and where it is headed if it is still moving. */
function measure(el) {
  const { top } = el.getBoundingClientRect();
  if (!running(el).length) return { top, target: top, opacity: 1 };
  const style = getComputedStyle(el);
  return { top, target: top - new DOMMatrix(style.transform).m42, opacity: Number(style.opacity) };
}

/**
 * Animates items as they enter, leave and move (FLIP: measure, change, play).
 * `mutate` is where the DOM changes, so any renderer can supply its own.
 * A change during an animation carries on from where each item is on screen.
 */
export const createAnimatedList = once(function createAnimatedList(list) {
  const measureAll = () => new Map([...list.children].map((el) => [el, measure(el)]));

  /**
   * Runs `mutate`, fades in new items and slides the rest to their new place.
   * If the DOM changes a moment later, as in Vue, return a promise from `mutate`.
   */
  function update(mutate) {
    const before = measureAll();
    const pending = mutate();
    if (typeof pending?.then === 'function') return pending.then(() => play(before));
    play(before);
  }

  function play(before) {
    const after = measureAll(); // all of them before any animation starts
    for (const [el, { target }] of after) {
      if (el.inert) continue; // on its way out
      const was = before.get(el);
      if (!was) {
        animate(el, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { id: ID });
        continue;
      }
      if (Math.abs(was.target - target) < 0.5) continue; // same place, or already on the way there
      stop(el);
      if (prefersReducedMotion() && was.opacity === 1) continue;
      const fade = was.opacity < 1; // it was still entering
      animate(el, [
        { transform: `translateY(${was.top - target}px)`, ...(fade && { opacity: was.opacity }) },
        { transform: 'none', ...(fade && { opacity: 1 }) },
      ], { duration: 'slow', id: ID });
    }
  }

  /** Lifts an item out of the layout, exactly where it is, so the gap can close while it fades. */
  function lift(item) {
    const { top, target } = measure(item);
    const { offsetTop, offsetLeft } = item;
    const { width, height } = item.getBoundingClientRect();
    stop(item);
    Object.assign(item.style, {
      position: 'absolute', top: `${offsetTop}px`, left: `${offsetLeft}px`, margin: '0',
      boxSizing: 'border-box', width: `${width}px`, height: `${height}px`, pointerEvents: 'none',
    });
    return top - target;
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
    let y = 0;
    // Reduced motion: the others would jump onto the fading item, so they wait for it.
    if (!prefersReducedMotion()) update(() => { y = lift(item); });
    await animate(item, [
      { opacity, transform: `translateY(${y}px)` },
      { opacity: 0, transform: `translate(-16px, ${y}px)` },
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
