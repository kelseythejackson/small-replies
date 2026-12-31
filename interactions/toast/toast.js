import { announce, topModal } from '../../shared/a11y.js';
import { measure, measureAll, play } from '../../shared/flip.js';
import { messagesFor } from '../../shared/messages.js';
import { animate, directionOf } from '../../shared/motion.js';

/**
 * Creates one notification stack. Make one per app and share it.
 * show({ message, type, duration, action, onEnd }) returns { dismiss, update }.
 * promise(work, { loading, success, error }) follows one task in one toast.
 * While a modal <dialog> is open the stack moves inside it, so it stays usable.
 */
export function createToaster({ container = document.body, max = 4, messages } = {}) {
  const texts = messagesFor('toast', { label: 'Notifications', dismiss: 'Dismiss notification' }, messages);
  const limit = Math.max(1, max);
  const region = document.createElement('section');
  region.setAttribute('aria-label', texts.label);
  const list = document.createElement('ol');
  list.className = 'reply-toaster';
  region.append(list);
  container.append(region);
  const live = new Map(); // element -> { entry, dismiss, leave, stop, isRunning }
  const waiting = []; // toasts that had no room yet

  /** Tells the app, once, that a toast is over. Its error must not leave the toast stuck. */
  function end({ toast, actionUsed = false }) {
    try { toast.onEnd?.({ actionUsed }); } catch (error) { reportError(error); }
  }

  let away = null; // the dialog the stack is in, if it left its own place
  let home;
  function moveTo(dialog) {
    if (dialog === away && region.isConnected) return;
    if (!away) home = { parent: region.parentNode ?? container, next: region.nextSibling };
    away = dialog;
    if (dialog) {
      dialog.append(region);
      // Top layer: a transform or overflow on the dialog cannot shift or clip it.
      list.popover = 'manual';
      list.showPopover();
    } else {
      list.removeAttribute('popover');
      const parent = home.parent.isConnected ? home.parent : container;
      parent.insertBefore(region, home.next?.parentNode === parent ? home.next : null);
    }
  }
  function place() {
    if (!away && !region.isConnected) return; // the app removed our container
    const dialog = topModal();
    const own = away ? home.parent : region.parentNode;
    if (dialog && !dialog.contains(own)) moveTo(dialog);
    else if (away) moveTo(null);
  }
  // Dialogs may open, close or be removed while a toast shows. Runs only then.
  const observer = new MutationObserver(place);

  function button(text, onClick, ariaLabel) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'reply-toast__button';
    el.textContent = text;
    if (ariaLabel) el.setAttribute('aria-label', ariaLabel);
    el.addEventListener('click', onClick);
    return el;
  }

  /**
   * @param {object} toast
   * @param {string} toast.message
   * @param {'info'|'success'|'error'|'loading'} [toast.type]
   * @param {number} [toast.duration] ms; 0 stays until dismissed. Errors and
   *   toasts with an action default to 0, and so does loading, so nobody has to race a timer.
   * @param {{ label: string, onClick: () => void }} [toast.action]
   * @param {(result: { actionUsed: boolean }) => void} [toast.onEnd] runs once, however
   *   the toast ends: action, dismissal, timer, making room, destroy() or leaving the page
   */
  function show(toast) {
    const entry = {
      toast: { ...toast },
      dismiss() { // replaced once it shows
        const i = waiting.indexOf(entry);
        if (i < 0) return;
        waiting.splice(i, 1);
        end(entry);
      },
      update(changes) { Object.assign(entry.toast, changes); }, // the same
      isOpen: () => waiting.includes(entry),
    };
    // Make room by ending the oldest toast that was going to leave anyway. Errors,
    // toasts with an action, and one being read all stay; the new one waits.
    if (live.size >= limit && !waiting.length) [...live.values()].find((other) => other.isRunning())?.leave();
    waiting.push(entry);
    fill();
    return { dismiss: () => entry.dismiss(), update: (changes) => entry.update(changes), isOpen: () => entry.isOpen() };
  }

  function fill() {
    while (waiting.length && live.size < limit) render(waiting.shift());
  }

  function render(entry) {
    const returnFocus = document.activeElement;
    const el = document.createElement('li');
    el.className = 'reply-toast';

    const icon = document.createElement('span');
    icon.className = 'reply-toast__icon';
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('p');
    text.className = 'reply-toast__message';

    let timer;
    let startedAt;
    let duration;
    let remaining;
    let actionButton;
    /** Everything that can change while it shows. */
    function write() {
      const { message, type = 'info', action } = entry.toast;
      ({ duration = type === 'error' || type === 'loading' || action ? 0 : 5000 } = entry.toast);
      remaining = duration;
      el.dataset.type = type;
      text.textContent = message; // textContent: messages are never parsed as HTML
      const old = actionButton;
      const hadFocus = old?.contains(document.activeElement);
      actionButton = action && button(action.label, () => { entry.actionUsed = true; action.onClick(); dismiss(); });
      if (actionButton) text.after(actionButton);
      if (hadFocus) (actionButton ?? closeButton).focus();
      old?.remove();
    }
    const stop = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = undefined;
      remaining -= Date.now() - startedAt;
    };
    const start = () => {
      if (!duration || timer || !live.has(el)) return;
      startedAt = Date.now();
      timer = setTimeout(dismiss, Math.max(remaining, 1000));
    };

    async function leave() {
      if (!live.has(el)) return;
      stop();
      live.delete(el);
      if (el.contains(document.activeElement)) {
        const next = [...live.keys()].at(-1)?.querySelector('button') ?? returnFocus;
        if (next?.isConnected) next.focus();
      }
      const { height } = el.getBoundingClientRect();
      const { x, y, opacity } = measure(el); // it may still be sliding
      el.style.overflow = 'hidden';
      el.style.boxSizing = 'border-box'; // the measured height includes the padding
      el.inert = true;
      end(entry);
      await animate(el, [
        { opacity, height: `${height}px`, transform: `translate(${x}px, ${y}px)` },
        { opacity: 0, height: '0px', marginBlockStart: '0px', paddingBlock: '0px', transform: `translateX(${24 * directionOf(el)}px)` },
      ], { duration: 'fast', easing: 'in', fill: 'forwards' });
      el.remove();
      if (live.size) return;
      observer.disconnect();
      if (away) moveTo(null);
    }
    function dismiss() {
      leave();
      fill();
    }

    const closeButton = button('✕', dismiss, texts.dismiss);
    el.append(icon, text, closeButton);
    write();

    // Reading or tabbing through a toast pauses its timer.
    let hovered = false;
    const sync = () => (hovered || el.contains(document.activeElement) ? stop() : start());
    el.addEventListener('pointerenter', () => { hovered = true; sync(); });
    el.addEventListener('pointerleave', () => { hovered = false; sync(); });
    el.addEventListener('focusin', stop);
    el.addEventListener('focusout', () => setTimeout(sync));
    el.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault(); // or it would close the dialog around it too
      dismiss();
    });

    entry.dismiss = dismiss;
    entry.isOpen = () => live.has(el);
    entry.update = (changes) => {
      if (!live.has(el)) return;
      const { message, type } = entry.toast;
      Object.assign(entry.toast, changes);
      stop();
      const before = measureAll(list);
      write();
      play(list, before, { from: 16, duration: 'base' }); // a longer text may push the others
      if (entry.toast.message !== message || entry.toast.type !== type) {
        animate(text, [{ opacity: 0 }, { opacity: 1 }], { duration: 'fast' });
        announce(entry.toast.message, { assertive: entry.toast.type === 'error' });
      }
      sync();
    };
    if (!live.size) observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    live.set(el, { entry, dismiss, leave, stop, isRunning: () => timer !== undefined && !el.contains(document.activeElement) });
    place();
    const before = measureAll(list);
    list.append(el);
    play(list, before, { from: 16, duration: 'base' }); // the older ones make room
    announce(entry.toast.message, { assertive: entry.toast.type === 'error' });
    start();
  }

  /**
   * One toast for a task: loading, then its result. success and error may be functions
   * that take the result or the error. Closing it early hides a success, never a failure.
   */
  function promise(work, { loading, success, error, onError = (reason) => console.error(reason), ...options }) {
    const write = (text, value) => (typeof text === 'function' ? text(value) : text);
    const handle = show({ ...options, message: loading, type: 'loading' });
    const finish = (type, message) => {
      const result = { type, message, action: undefined, duration: undefined };
      if (handle.isOpen()) handle.update(result);
      else if (type === 'error') show(result);
    };
    Promise.resolve(work).then((value) => finish('success', write(success, value)), (reason) => {
      onError(reason);
      finish('error', write(error, reason));
    });
    return { dismiss: handle.dismiss, update: handle.update };
  }

  // Leaving the page ends every toast that someone is waiting on. The page may come
  // back from the browser's cache, so the others stay.
  function leavePage() {
    [...waiting].filter(({ toast }) => toast.onEnd).forEach((entry) => entry.dismiss());
    [...live.values()].filter(({ entry }) => entry.toast.onEnd).forEach(({ leave }) => leave());
  }
  addEventListener('pagehide', leavePage);

  const open = (toast) => {
    const { dismiss, update } = show(toast);
    return { dismiss, update };
  };

  return {
    show: open,
    promise,
    success: (message, options) => open({ ...options, message, type: 'success' }),
    error: (message, options) => open({ ...options, message, type: 'error' }),
    destroy() {
      removeEventListener('pagehide', leavePage);
      observer.disconnect();
      const ended = [...live.values()].map(({ entry }) => entry).concat(waiting);
      waiting.length = 0;
      live.forEach(({ stop }) => stop());
      live.clear();
      region.remove();
      away = null;
      ended.forEach(end);
    },
  };
}
