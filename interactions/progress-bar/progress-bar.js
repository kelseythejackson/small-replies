import { announce } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { once } from '../../shared/setup.js';

/**
 * set(0 to 100) for known progress, set(null) when the length is unknown.
 * @param {HTMLElement} root has role="progressbar" and an accessible name
 */
export const createProgressBar = once(function createProgressBar(root, { value = 0, messages } = {}) {
  const text = messagesFor('progressBar', { complete: 'Done' }, messages);
  function render(next) {
    if (next === null) {
      root.dataset.state = 'indeterminate';
      root.removeAttribute('aria-valuenow'); // no value means "unknown" to screen readers
      return;
    }
    const percent = Math.min(100, Math.max(0, next));
    root.dataset.state = percent === 100 ? 'complete' : 'active';
    root.setAttribute('aria-valuenow', String(Math.round(percent)));
    root.style.setProperty('--reply-progress', percent / 100);
  }
  root.setAttribute('aria-valuemin', '0');
  root.setAttribute('aria-valuemax', '100');
  render(value);

  return {
    set(next) {
      const wasComplete = root.dataset.state === 'complete';
      render(next);
      if (!wasComplete && root.dataset.state === 'complete' && text.complete) announce(text.complete);
    },
    destroy() {},
  };
});
