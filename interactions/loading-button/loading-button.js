import { announce, createErrorNote } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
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
 * @param {number} [options.delay] how long the label stays before the spinner, so a fast action never shows it
 * @param {number} [options.minDuration] shortest time the spinner shows once it has appeared
 * @param {number} [options.resetAfter] how long the result stays
 */
export const createLoadingButton = once(function createLoadingButton(button, {
  action,
  onError = (error) => console.error(error),
  delay = 150,
  minDuration = 400,
  resetAfter = 1600,
  messages,
} = {}) {
  const text = messagesFor('loadingButton', { loading: 'Loading', success: 'Done', error: 'That didn’t work. Try again.' }, messages);
  const ac = new AbortController();
  const note = createErrorNote(button);
  let timer;
  let loadingTimer; // announces loading when the spinner appears

  function setState(state, message = text[state]) {
    clearTimeout(loadingTimer);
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
    else if (busy) loadingTimer = setTimeout(() => { if (message) announce(message); }, delay);
    else if (message) announce(message);
  }

  /** `work` may resolve to { state, message } to choose the result. */
  async function show(work) {
    clearTimeout(timer);
    note.clear();
    setState('loading');
    const start = performance.now();
    let outcome;
    try {
      outcome = await work();
      const seen = performance.now() - start - delay;
      if (seen > 0 && seen < minDuration) await wait(minDuration - seen);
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
    // A fast action may be over before the second click of a double click.
    if (button.dataset.state === 'loading' || (button.dataset.state !== 'idle' && event?.detail > 1)) {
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
  button.style.setProperty('--reply-loading-delay', `${delay}ms`);
  button.addEventListener('click', run, { signal: ac.signal });

  return {
    run,
    /** Shows loading until the promise settles. It may resolve to { state, message }. */
    track: (promise) => show(() => promise),
    destroy() {
      ac.abort();
      note.clear();
      clearTimeout(timer);
      clearTimeout(loadingTimer);
      button.style.removeProperty('--reply-loading-delay');
      button.dataset.state = 'idle';
      button.removeAttribute('aria-busy');
      button.removeAttribute('aria-disabled');
    },
  };
});
