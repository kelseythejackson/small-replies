import { announce, describe, ensureId } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { lacks, once } from '../../shared/setup.js';

const MAX_WAIT = 10_000; // ms; someone who never pauses still gets saved this often

/**
 * Saves changes after a pause in typing and says whether the work is safe. It never says
 * "Saved" while something is not. Saves never overlap, so an older one cannot land last.
 * A failure stays in view, with a retry button, until a save works.
 * @param {HTMLElement} root
 * @param {object} options
 * @param {(value: any) => Promise<any> | void} options.save gets the newest value; reject when it fails
 * @param {(error: unknown) => void} [options.onError]
 * @param {number} [options.delay] how long a pause has to be, in ms
 * @param {boolean} [options.warnOnLeave] let the browser ask before leaving with unsaved work
 */
export const createAutosaveStatus = once(function createAutosaveStatus(root, {
  save,
  onError = (error) => console.error(error),
  delay = 1000,
  warnOnLeave = true,
  messages,
} = {}) {
  const text = messagesFor('autosaveStatus', { saving: 'Saving…', saved: 'Saved', error: 'Couldn’t save', retry: 'Try again' }, messages);
  const output = root.querySelector('.reply-autosave-status__text');
  const button = root.querySelector('.reply-autosave-status__retry');
  const ac = new AbortController();
  const { signal } = ac;

  let value;
  let version = 0; // of the newest change
  let savedVersion = 0;
  const unsaved = () => savedVersion < version;
  let timer;
  let waitingSince;
  let running; // the promise of the current save
  let again = false; // save once more after it
  let failed = false;
  let retrying = false; // by the button
  let quiet = false; // after the first "Saved", only news is announced
  let field; // where people were typing

  function show(state) {
    root.dataset.state = state;
    output.textContent = text[state] ?? '';
    // While retrying the button stays, or keyboard focus would be lost.
    if (retrying) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
    const needed = failed || retrying;
    if (!needed && document.activeElement === button) {
      if (!field?.isConnected) root.tabIndex = -1;
      (field?.isConnected ? field : root).focus();
    }
    button.hidden = !needed;
  }

  async function saveAll() {
    do {
      again = false;
      const sending = version;
      try {
        await save?.(value);
        savedVersion = sending;
      } catch (error) {
        onError(error);
        return false;
      }
    } while (again && unsaved());
    return true;
  }

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (!unsaved()) return Promise.resolve(true);
    again = true;
    running ??= saveAll().then((worked) => {
      running = undefined;
      if (signal.aborted) return worked;
      const news = worked ? failed || !quiet : !failed || retrying;
      failed = !worked;
      retrying = false;
      if (failed) show('error');
      else show(unsaved() ? 'saving' : 'saved'); // a newer change may still be waiting for its pause
      if (news && (failed || !unsaved())) {
        quiet = true;
        announce(failed ? text.error : text.saved, { assertive: failed });
      }
      return worked;
    });
    return running;
  }

  button.addEventListener('click', () => {
    if (retrying) return;
    retrying = true;
    show('saving');
    flush();
  }, { signal });
  addEventListener('online', () => { if (failed) flush(); }, { signal });
  // The last chance on a phone, where a tab in the background may never come back.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) flush(); }, { signal });
  addEventListener('beforeunload', (event) => { if (warnOnLeave && unsaved()) event.preventDefault(); }, { signal });

  button.textContent = text.retry;
  describe(button, ensureId(output, 'reply-autosave'), true);
  show('idle');

  return {
    /** Call it on every change, with everything that `save` needs. */
    change(next) {
      value = next;
      version++;
      const active = document.activeElement;
      if (active && active !== document.body && !root.contains(active)) field = active;
      if (!failed && !retrying) show('saving');
      const now = performance.now();
      if (!timer) waitingSince = now;
      clearTimeout(timer);
      timer = setTimeout(flush, Math.min(delay, Math.max(0, waitingSince + Math.max(delay, MAX_WAIT) - now)));
    },
    flush,
    destroy() {
      ac.abort();
      flush(); // so the last change is not lost
      failed = false;
      retrying = false;
      show('idle');
      describe(button, output.id, false);
    },
  };
}, lacks('.reply-autosave-status__text', '.reply-autosave-status__retry'));
