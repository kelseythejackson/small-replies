import { createErrorNote } from '../../shared/a11y.js';
import { duration } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Optimistic like: updates at once, and goes back with a message if saving fails.
 * The label stays "Like" and aria-pressed carries the state.
 * @param {HTMLButtonElement} button
 * @param {{ onToggle?: (liked: boolean) => Promise<any> | void, errorMessage?: string }} [options]
 */
export const createLikeButton = once(function createLikeButton(button, {
  onToggle,
  onError = (error) => console.error(error),
  errorMessage = 'That like didn’t stick. Try again.',
} = {}) {
  const countEl = button.querySelector('.reply-like-button__count');
  const ac = new AbortController();
  const error = createErrorNote(button);
  const isLiked = () => button.getAttribute('aria-pressed') === 'true';
  const format = (n) => n.toLocaleString(document.documentElement.lang || undefined);
  const base = Number(button.dataset.replyCount || 0) - (isLiked() ? 1 : 0); // everyone else's likes
  let saved = isLiked();
  let latest = 0;
  let timer;

  function render(liked) {
    button.setAttribute('aria-pressed', String(liked));
    if (countEl) countEl.textContent = format(base + (liked ? 1 : 0));
  }

  button.addEventListener('click', async () => {
    const liked = !isLiked();
    const request = ++latest;
    error.clear();
    render(liked);
    clearTimeout(timer);
    button.toggleAttribute('data-burst', liked); // celebrate liking, not unliking
    if (liked) timer = setTimeout(() => button.removeAttribute('data-burst'), duration('slower'));
    try {
      await onToggle?.(liked);
      if (request === latest) saved = liked;
    } catch (reason) {
      onError(reason);
      if (request !== latest) return;
      render(saved);
      if (!ac.signal.aborted) error.show(errorMessage);
    }
  }, { signal: ac.signal });

  render(saved);
  return {
    destroy() {
      ac.abort();
      error.clear();
      clearTimeout(timer);
      button.removeAttribute('data-burst');
      // Setting it up again starts from the count people can see.
      if (button.dataset.replyCount) button.dataset.replyCount = base + (isLiked() ? 1 : 0);
    },
  };
});
