import { ensureId } from '../../shared/a11y.js';
import { duration, wait } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/** Anything people can fill in or choose, so closing by accident could lose it. */
const FIELDS = `:is(input:not([type='hidden'], [type='button'], [type='submit'], [type='reset'], [type='image']), textarea, select):enabled:not([readonly]),
  [contenteditable]:not([contenteditable='false']), reply-segmented-control`;

/** Also looks at what slots show in it, for a dialog in shadow DOM. */
const hasFields = (dialog) => Boolean(dialog.querySelector(FIELDS))
  || [...dialog.querySelectorAll('slot')].some((slot) => slot.assignedElements({ flatten: true }).some((el) => el.matches(FIELDS) || el.querySelector(FIELDS)));

/**
 * Opens a <dialog> as a modal, and lets it leave with motion. The browser keeps
 * focus inside, makes the rest of the page inert and returns focus at the end.
 * @param {HTMLDialogElement} dialog
 * @param {{ onClose?: (value: string) => void, closeOnBackdrop?: boolean }} [options]
 *   value is the value of the button that closed it, or '' when it was dismissed.
 *   closeOnBackdrop is true, unless the dialog contains fields
 */
export const createDialog = once(function createDialog(dialog, { onClose, closeOnBackdrop } = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  let shown = dialog.open; // true until onClose has run
  let leaving = null; // the exit in progress, as a promise
  dialog.toggleAttribute('data-open', shown);

  const title = dialog.querySelector('.reply-dialog__title');
  if (title && !dialog.hasAttribute('aria-label') && !dialog.hasAttribute('aria-labelledby')) {
    dialog.setAttribute('aria-labelledby', ensureId(title, 'reply-dialog-title'));
  }

  function open() {
    leaving = null; // opened again on its way out: turn around
    if (!dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
      dialog.getBoundingClientRect(); // flush styles, so the entrance has a start
    }
    shown = true;
    dialog.setAttribute('data-open', '');
  }

  function finish() {
    if (!shown) return;
    shown = false;
    leaving = null;
    dialog.removeAttribute('data-open');
    onClose?.(dialog.returnValue);
  }

  async function leave(value) {
    dialog.removeAttribute('data-open');
    const motion = Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
    const mine = Promise.race([motion, wait(duration('fast', dialog) + 100)]);
    leaving = mine;
    await mine;
    if (leaving !== mine) return; // opened again, closed by the browser, or destroyed
    dialog.close(value);
    finish();
  }
  /** Resolves when the dialog is gone and focus is back. */
  let closed = Promise.resolve();
  function close(value) {
    if (dialog.open && !leaving) closed = leave(value);
    return closed;
  }

  // Escape, or the back gesture on Android. A file input's own cancel event bubbles up to here.
  dialog.addEventListener('cancel', (event) => {
    if (event.target !== dialog || !event.cancelable) return;
    event.preventDefault();
    close();
  }, { signal });
  // The browser may still close it at once, such as on a second Escape.
  dialog.addEventListener('close', (event) => {
    if (event.target === dialog && !dialog.open) finish();
  }, { signal });
  dialog.addEventListener('submit', (event) => {
    const { target: form, submitter } = event;
    const method = submitter?.hasAttribute('formmethod') ? submitter.formMethod : form.getAttribute('method');
    if (event.defaultPrevented || method?.toLowerCase() !== 'dialog' || event.composedPath().find((el) => el.localName === 'dialog') !== dialog) return;
    event.preventDefault();
    close(submitter?.value || undefined);
  }, { signal });

  // Both ends of the press count, so selecting text past the edge does not close it.
  const onBackdrop = (event) => {
    if (event.target !== dialog) return false;
    const { top, right, bottom, left } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  };
  let pressed = false;
  dialog.addEventListener('pointerdown', (event) => { pressed = onBackdrop(event); }, { signal });
  dialog.addEventListener('click', (event) => {
    if (!pressed || !onBackdrop(event)) return;
    if (closeOnBackdrop ?? !hasFields(dialog)) close(); // checked now, as fields may come and go
  }, { signal });

  return {
    open,
    close,
    destroy() {
      ac.abort();
      if (leaving) dialog.close();
      leaving = null;
      shown = false;
    },
  };
});
