import { announce, createErrorNote } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { once } from '../../shared/setup.js';

/**
 * Copies options.text, or data-reply-copy, or the text of the element that
 * data-reply-copy-from selects. If that fails, a message stays until the next try.
 * Clipboard access needs HTTPS or localhost.
 */
export const createCopyButton = once(function createCopyButton(button, {
  text = button.dataset.replyCopy,
  resetAfter = 2000,
  messages,
} = {}) {
  const texts = messagesFor('copyButton', { copied: 'Copied to clipboard', error: 'Couldn’t copy that. Try again, or copy it by hand.' }, messages);
  const ac = new AbortController();
  const error = createErrorNote(button);
  let timer;

  async function copy() {
    const value = text ?? document.querySelector(button.dataset.replyCopyFrom)?.textContent ?? '';
    clearTimeout(timer);
    let copied = true;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      copied = false;
    }
    if (ac.signal.aborted) return;
    button.dataset.state = copied ? 'copied' : 'error';
    error.clear();
    if (!copied) error.show(texts.error);
    else if (texts.copied) announce(texts.copied);
    timer = setTimeout(() => { button.dataset.state = 'idle'; }, resetAfter);
  }

  button.dataset.state = 'idle';
  button.addEventListener('click', copy, { signal: ac.signal });
  return {
    copy,
    destroy() { ac.abort(); error.clear(); clearTimeout(timer); button.dataset.state = 'idle'; },
  };
});
