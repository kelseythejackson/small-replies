import { announce, createErrorNote } from '../../shared/a11y.js';
import { wait } from '../../shared/motion.js';
import { managedForms, once } from '../../shared/setup.js';

/**
 * Runs an async action and shows loading, then success or error. If it fails,
 * messages.error appears after the button and stays until the next try.
 * As the submit button of a validated form it needs no action: the form's
 * onSubmit drives it, and only once every field is valid.
 * @param {HTMLButtonElement} button
 * @param {object} [options]
 * @param {(event: Event) => Promise<any>} [options.action]
 * @param {(error: unknown) => void} [options.onError]
 * @param {number} [options.minDuration] shortest time the spinner shows, so it never flashes
 * @param {number} [options.resetAfter] how long the result stays
 */
export const createLoadingButton = once(function createLoadingButton(button, {
  action,
  onError = (error) => console.error(error),
  minDuration = 400,
  resetAfter = 1600,
  messages = {},
} = {}) {
  const text = { loading: 'Loading', success: 'Done', error: 'That didn’t work. Try again.', ...messages };
  const ac = new AbortController();
  const note = createErrorNote(button);
  let timer;

  function setState(state, message = text[state]) {
    button.dataset.state = state;
    const busy = state === 'loading';
    // aria-disabled, not disabled: a disabled button would drop keyboard focus.
    if (busy) {
      button.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
    } else {
      button.removeAttribute('aria-busy');
      button.removeAttribute('aria-disabled');
    }
    if (state === 'error') note.show(message); // also announces it
    else if (message) announce(message);
  }

  /** `work` may resolve to { state, message } to choose the result. */
  async function show(work) {
    clearTimeout(timer);
    note.clear();
    setState('loading');
    let outcome;
    try {
      [outcome] = await Promise.all([work(), wait(minDuration)]);
    } catch (error) {
      outcome = { state: 'error' };
      onError(error);
    }
    if (ac.signal.aborted) return;
    const { state = 'success', message } = outcome ?? {};
    setState(state, message);
    if (state !== 'idle') timer = setTimeout(() => setState('idle'), resetAfter);
  }

  async function run(event) {
    if (button.dataset.state === 'loading') {
      event?.preventDefault();
      return;
    }
    if (button.type === 'submit' && managedForms.has(button.form)) {
      if (action) console.warn('This loading button submits a validated form, so its action is ignored. Use the form’s onSubmit.', button);
      return;
    }
    await show(async () => { await action?.(event); });
  }

  button.dataset.state = 'idle';
  button.addEventListener('click', run, { signal: ac.signal });

  return {
    run,
    /** Shows loading until the promise settles. It may resolve to { state, message }. */
    track: (promise) => show(() => promise),
    destroy() {
      ac.abort();
      note.clear();
      clearTimeout(timer);
      button.dataset.state = 'idle';
      button.removeAttribute('aria-busy');
      button.removeAttribute('aria-disabled');
    },
  };
});
