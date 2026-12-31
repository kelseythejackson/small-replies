import { createErrorNote } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { duration } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Optimistic like: updates at once, and goes back with a message if saving fails.
 * The label stays "Like" and aria-pressed carries the state.
 * @param {HTMLButtonElement} button
 * @param {{ onChange?: (liked: boolean) => Promise<any> | void, messages?: { error?: string } }} [options]
 */
export const createLikeButton = once(function createLikeButton(button, {
  onChange,
  onError = (error) => console.error(error),
  messages,
} = {}) {
  const text = messagesFor('likeButton', { error: 'Couldn’t save that. Try again.' }, messages);
  const countEl = button.querySelector('.reply-like-button__count');
  const ac = new AbortController();
  const error = createErrorNote(button);
  const isLiked = () => button.getAttribute('aria-pressed') === 'true';
  const format = (n) => n.toLocaleString(document.documentElement.lang || undefined);
  let base = Number(button.dataset.replyCount || 0) - (isLiked() ? 1 : 0); // everyone else's likes
  let saved = isLiked();
  let savedBy = 0; // the newest request that worked
  let latest = 0;
  let pending = 0;
  let failed = false; // whether the latest request failed
  let timer;

  function render(liked) {
    button.setAttribute('aria-pressed', String(liked));
    if (countEl) countEl.textContent = format(base + (liked ? 1 : 0));
  }

  button.addEventListener('click', async () => {
    const liked = !isLiked();
    const request = ++latest;
    if (!pending) saved = !liked; // the app may have set it since
    pending++;
    failed = false;
    error.clear();
    render(liked);
    clearTimeout(timer);
    button.toggleAttribute('data-burst', liked); // celebrate liking, not unliking
    if (liked) timer = setTimeout(() => button.removeAttribute('data-burst'), duration('slower', button));
    try {
      await onChange?.(liked);
      if (request > savedBy) {
        savedBy = request;
        saved = liked;
      }
    } catch (reason) {
      onError(reason);
      if (request !== latest) return;
      failed = true;
      if (!ac.signal.aborted) error.show(text.error);
    } finally {
      pending--;
      if (failed) render(saved); // also when an older save arrives after the failure
    }
  }, { signal: ac.signal });

  render(saved);
  return {
    /**
     * For a change from elsewhere, without a callback or a celebration. `count` includes the
     * person's own like. `liked` counts as saved, so a save still running no longer decides.
     */
    set({ liked, count }) {
      if (liked !== undefined) {
        savedBy = ++latest;
        saved = liked;
        failed = false;
        error.clear();
      }
      const now = liked ?? isLiked();
      if (count !== undefined) {
        base = count - (now ? 1 : 0);
        button.dataset.replyCount = count;
      }
      render(now);
    },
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
