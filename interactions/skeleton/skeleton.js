import { announce } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { animate } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Swaps placeholder shapes for real content.
 * Expects .reply-skeleton__placeholder and .reply-skeleton__content inside `root`.
 * @param {HTMLElement} root
 * @param {object} [options]
 * @param {boolean} [options.loading]
 * @param {{ loaded?: string }} [options.messages]
 * @param {number} [options.delay] ms before the shapes appear, so fast loads never show them
 * @param {number} [options.minDuration] shortest time the shapes show once they have appeared
 */
export const createSkeleton = once(function createSkeleton(root, {
  loading = true,
  messages,
  delay = 200,
  minDuration = 400,
} = {}) {
  const text = messagesFor('skeleton', { loaded: 'Loaded' }, messages);
  const placeholder = root.querySelector('.reply-skeleton__placeholder');
  const content = root.querySelector('.reply-skeleton__content');
  let since = performance.now();
  let timer; // set while loaded content waits for minDuration

  function render(isLoading) {
    root.setAttribute('aria-busy', String(isLoading));
    placeholder.hidden = !isLoading;
    content.hidden = isLoading;
  }
  function reveal() {
    timer = undefined;
    render(false);
    animate(content, [{ opacity: 0 }, { opacity: 1 }]);
    if (text.loaded) announce(text.loaded);
  }

  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.style.setProperty('--reply-skeleton-delay', `${delay}ms`);
  render(loading);

  return {
    /** Shows the content (false) or the placeholder (true). */
    setLoading(isLoading) {
      if (isLoading) {
        clearTimeout(timer); // loading again before the content showed
        timer = undefined;
        if (!placeholder.hidden) return;
        since = performance.now();
        render(true);
      } else if (!placeholder.hidden && !timer) {
        const seen = performance.now() - since - delay;
        if (seen > 0 && seen < minDuration) timer = setTimeout(reveal, minDuration - seen);
        else reveal();
      }
    },
    destroy() {
      if (timer) render(false); // the content was ready
      clearTimeout(timer);
      placeholder.style.removeProperty('--reply-skeleton-delay');
      root.removeAttribute('aria-busy');
    },
  };
});
