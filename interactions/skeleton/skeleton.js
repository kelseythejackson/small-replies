import { announce } from '../../shared/a11y.js';
import { animate } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Swaps placeholder shapes for real content.
 * Expects .reply-skeleton__placeholder and .reply-skeleton__content inside `root`.
 */
export const createSkeleton = once(function createSkeleton(root, { loading = true, loadedMessage = 'Loaded' } = {}) {
  const placeholder = root.querySelector('.reply-skeleton__placeholder');
  const content = root.querySelector('.reply-skeleton__content');

  function render(isLoading) {
    root.setAttribute('aria-busy', String(isLoading));
    placeholder.hidden = !isLoading;
    content.hidden = isLoading;
  }

  placeholder.setAttribute('aria-hidden', 'true');
  render(loading);

  return {
    /** Shows the content (false) or the placeholder (true). */
    setLoading(isLoading) {
      if (placeholder.hidden === !isLoading) return;
      render(isLoading);
      if (isLoading) return;
      animate(content, [{ opacity: 0 }, { opacity: 1 }]);
      if (loadedMessage) announce(loadedMessage);
    },
    destroy() {
      root.removeAttribute('aria-busy');
    },
  };
});
