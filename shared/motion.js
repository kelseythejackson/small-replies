/** True when the system, or <html data-reply-motion>, asks for reduced motion. */
export function prefersReducedMotion() {
  const override = document.documentElement.dataset.replyMotion;
  if (override === 'reduce') return true;
  if (override === 'full') return false;
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// From the element itself, so tokens can differ in part of a page.
const read = (name, el = document.documentElement) =>
  getComputedStyle(el).getPropertyValue(name).trim();

/** Duration token in milliseconds: duration('fast') -> 150. Pass an element to read its own tokens. */
export function duration(name, el) {
  const raw = read(`--reply-duration-${name}`, el);
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return 0;
  return raw.endsWith('ms') ? value : value * 1000;
}

/** Easing token as a CSS string: easing('out') -> "cubic-bezier(...)" */
export const easing = (name, el) => read(`--reply-ease-${name}`, el) || 'ease';

/** 1, or -1 where the text reads right to left. Multiply sideways movement by it. */
export const directionOf = (el) => (getComputedStyle(el).direction === 'rtl' ? -1 : 1);

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Web Animations wrapper that uses the tokens. With reduced motion only the
 * opacity part of the keyframes plays. Always resolves, even in a hidden tab
 * or when the animation is canceled. Find it again by `id` in el.getAnimations().
 */
export async function animate(el, keyframes, options = {}) {
  const { duration: d = 'base', easing: e = 'out', fill = 'none', id = '' } = options;
  let frames = keyframes;
  if (prefersReducedMotion()) {
    if (!keyframes.some((frame) => 'opacity' in frame)) return;
    frames = keyframes.map(({ opacity = 1 }) => ({ opacity }));
  }
  const ms = duration(d, el);
  const animation = el.animate(frames, { duration: ms, easing: easing(e, el), fill, id });
  await Promise.race([animation.finished.catch(() => {}), wait(ms + 100)]);
}
