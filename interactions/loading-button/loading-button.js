import { announce, createErrorNote } from '../../shared/a11y.js';
import { wait } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Runs an async action and shows loading, then success or error. If it fails,
 * messages.error appears after the button and stays until the next try.
 * @param {HTMLButtonElement} button
 * @param {object} [options]
 * @param {(event: Event) => Promise<any>} [options.action]
 * @param {(error: unknown) => void} [options.onError]
 * @param {number} [options.minDuration] shortest time the spinner shows, so it never flashes
 * @param {number} [options.resetAfter] how long the result stays
 */
export const createLoadingButton = once(function createLoadingButton(button, {
  action = async () => {},
  onError = (error) => console.error(error),
  minDuration = 400,
  resetAfter = 1600,
  messages = {},
} = {}) {
  const text = { loading: 'Loading', success: 'Done', error: 'That didn’t work. Try again.', ...messages };
  const ac = new AbortController();
  const note = createErrorNote(button);
  let timer;

  function setState(state) {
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
    if (state === 'error') note.show(text.error); // also announces it
    else if (text[state]) announce(text[state]);
  }

  async function run(event) {
    if (button.dataset.state === 'loading') {
      event?.preventDefault();
      return;
    }
    clearTimeout(timer);
    note.clear();
    setState('loading');
    let result = 'success';
    try {
      await Promise.all([action(event), wait(minDuration)]);
    } catch (error) {
      result = 'error';
      onError(error);
    }
    if (ac.signal.aborted) return;
    setState(result);
    timer = setTimeout(() => setState('idle'), resetAfter);
  }

  button.dataset.state = 'idle';
  button.addEventListener('click', run, { signal: ac.signal });

  return {
    run,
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
