import { createErrorNote } from '../../shared/a11y.js';
import { once } from '../../shared/setup.js';

/**
 * The switch itself needs only CSS. Use this when a change is saved remotely:
 * it switches at once, and goes back with a message under the row if the save fails.
 * @param {HTMLInputElement} input a checkbox with role="switch"
 * @param {{ onChange?: (checked: boolean) => Promise<any> | void, errorMessage?: string }} [options]
 */
export const createToggle = once(function createToggle(input, {
  onChange,
  onError = (error) => console.error(error),
  errorMessage = 'Couldn’t save that, so the setting is back to how it was.',
} = {}) {
  const ac = new AbortController();
  // After the label, not inside it, or the message would become part of the name.
  const error = createErrorNote(input, input.closest('label') ?? input);
  let saved = input.checked;
  let latest = 0;

  input.addEventListener('change', async () => {
    const request = ++latest;
    const { checked } = input;
    error.clear();
    input.setAttribute('aria-busy', 'true');
    try {
      await onChange?.(checked);
      if (request === latest) saved = checked;
    } catch (reason) {
      onError(reason);
      if (request !== latest) return; // a newer change decides the final state
      input.checked = saved;
      if (!ac.signal.aborted) error.show(errorMessage);
    } finally {
      if (request === latest) input.removeAttribute('aria-busy');
    }
  }, { signal: ac.signal });

  return { destroy() { ac.abort(); error.clear(); input.removeAttribute('aria-busy'); } };
});
