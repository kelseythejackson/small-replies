import { createErrorNote } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { once } from '../../shared/setup.js';

/**
 * The switch itself needs only CSS. Use this when a change is saved remotely:
 * it switches at once, and goes back with a message under the row if the save fails.
 * @param {HTMLInputElement} input a checkbox with role="switch"
 * @param {{ onChange?: (checked: boolean) => Promise<any> | void, messages?: { error?: string } }} [options]
 */
export const createToggle = once(function createToggle(input, {
  onChange,
  onError = (error) => console.error(error),
  messages,
} = {}) {
  const text = messagesFor('toggle', { error: 'Couldn’t save that, so the setting is back to how it was.' }, messages);
  const ac = new AbortController();
  // After the label, not inside it, or the message would become part of the name.
  const error = createErrorNote(input, input.closest('label') ?? input);
  let saved = input.checked;
  let savedBy = 0; // the newest request that worked
  let latest = 0;
  let pending = 0;
  let failed = false; // whether the latest request failed

  input.addEventListener('change', async () => {
    const request = ++latest;
    const { checked } = input;
    if (!pending) saved = !checked; // the app may have set it since
    pending++;
    failed = false;
    error.clear();
    input.setAttribute('aria-busy', 'true');
    try {
      await onChange?.(checked);
      if (request > savedBy) {
        savedBy = request;
        saved = checked;
      }
    } catch (reason) {
      onError(reason);
      if (request !== latest) return; // a newer change decides the final state
      failed = true;
      if (!ac.signal.aborted) error.show(text.error);
    } finally {
      pending--;
      if (failed) input.checked = saved; // also when an older save arrives after the failure
      if (request === latest) input.removeAttribute('aria-busy');
    }
  }, { signal: ac.signal });

  return {
    /** For a change from elsewhere. It counts as saved, so a save still running no longer decides. */
    set(checked) {
      savedBy = ++latest;
      saved = checked;
      failed = false;
      input.checked = checked;
      input.removeAttribute('aria-busy');
      error.clear();
    },
    destroy() { ac.abort(); error.clear(); input.removeAttribute('aria-busy'); },
  };
});
