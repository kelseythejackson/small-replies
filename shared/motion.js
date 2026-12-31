/** True when the system, or <html data-reply-motion>, asks for reduced motion. */
export function prefersReducedMotion() {
  const override = document.documentElement.dataset.replyMotion;
  if (override === 'reduce') return true;
  if (override === 'full') return false;
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const read = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Duration token in milliseconds: duration('fast') -> 150 */
export function duration(name) {
  const raw = read(`--reply-duration-${name}`);
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return 0;
  return raw.endsWith('ms') ? value : value * 1000;
}

/** Easing token as a CSS string: easing('out') -> "cubic-bezier(...)" */
export const easing = (name) => read(`--reply-ease-${name}`) || 'ease';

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
  const ms = duration(d);
  const animation = el.animate(frames, { duration: ms, easing: easing(e), fill, id });
  await Promise.race([animation.finished.catch(() => {}), wait(ms + 100)]);
}
