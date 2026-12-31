import { animate, prefersReducedMotion } from './motion.js';

// FLIP: measure where things are, change the page, then play the difference.
const ID = 'reply-flip';
const running = (el) => el.getAnimations().filter((animation) => animation.id === ID);
export const stop = (el) => running(el).forEach((animation) => animation.cancel());

/** Where an element is on screen, and how far (x, y) it still is from its place if it is moving. */
export function measure(el) {
  const { left, top } = el.getBoundingClientRect();
  if (!running(el).length) return { left, top, x: 0, y: 0, opacity: 1 };
  const style = getComputedStyle(el);
  const { m41: x, m42: y } = new DOMMatrix(style.transform);
  return { left, top, x, y, opacity: Number(style.opacity) };
}
export const measureAll = (parent) => new Map([...parent.children].map((el) => [el, measure(el)]));

/** Lets an element fade in from `y` pixels away. */
export const enter = (el, y) => animate(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { id: ID });

/**
 * Slides the children of `parent` from where they were `before` (from measureAll) to their
 * new places, and fades in the ones that are new. A child that was still moving carries on
 * from where it is on screen. Inert children are on their way out, so they are left alone.
 */
export function play(parent, before, { from, duration }) {
  const after = measureAll(parent); // all of them before any animation starts
  for (const [el, now] of after) {
    if (el.inert) continue;
    const was = before.get(el);
    if (!was) {
      enter(el, from);
      continue;
    }
    const moved = [was.left - was.x - (now.left - now.x), was.top - was.y - (now.top - now.y)];
    if (moved.every((distance) => Math.abs(distance) < 0.5)) continue; // same place, or already on the way there
    stop(el);
    if (prefersReducedMotion() && was.opacity === 1) continue;
    const fade = was.opacity < 1; // it was still entering
    animate(el, [
      { transform: `translate(${moved[0] + was.x}px, ${moved[1] + was.y}px)`, ...(fade && { opacity: was.opacity }) },
      { transform: 'none', ...(fade && { opacity: 1 }) },
    ], { duration, id: ID });
  }
}
