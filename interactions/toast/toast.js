import { announce } from '../../shared/a11y.js';
import { animate } from '../../shared/motion.js';

/**
 * Creates one notification stack. Make one per app and share it.
 * show({ message, type, duration, action }) returns { dismiss }.
 */
export function createToaster({ container = document.body, label = 'Notifications', max = 4 } = {}) {
  const region = document.createElement('section');
  region.setAttribute('aria-label', label);
  const list = document.createElement('ol');
  list.className = 'reply-toaster';
  region.append(list);
  container.append(region);
  const live = new Map(); // element -> { dismiss, stop }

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
   * @param {'info'|'success'|'error'} [toast.type]
   * @param {number} [toast.duration] ms; 0 stays until dismissed. Errors and
   *   toasts with an action default to 0, so nobody has to race a timer.
   * @param {{ label: string, onClick: () => void }} [toast.action]
   */
  function show({ message, type = 'info', action, duration = type === 'error' || action ? 0 : 5000 }) {
    const returnFocus = document.activeElement;
    const el = document.createElement('li');
    el.className = 'reply-toast';
    el.dataset.type = type;

    const icon = document.createElement('span');
    icon.className = 'reply-toast__icon';
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('p');
    text.className = 'reply-toast__message';
    text.textContent = message; // textContent: messages are never parsed as HTML

    let timer;
    let startedAt;
    let remaining = duration;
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

    async function dismiss() {
      if (!live.has(el)) return;
      stop();
      live.delete(el);
      if (el.contains(document.activeElement)) {
        const next = [...live.keys()].at(-1)?.querySelector('button') ?? returnFocus;
        if (next?.isConnected) next.focus();
      }
      const { height } = el.getBoundingClientRect();
      el.style.overflow = 'hidden';
      el.inert = true;
      await animate(el, [
        { opacity: 1, height: `${height}px`, transform: 'none' },
        { opacity: 0, height: '0px', marginBlockStart: '0px', paddingBlock: '0px', transform: 'translateX(24px)' },
      ], { duration: 'fast', easing: 'in', fill: 'forwards' });
      el.remove();
    }

    el.append(icon, text);
    if (action) el.append(button(action.label, () => { action.onClick(); dismiss(); }));
    el.append(button('✕', dismiss, 'Dismiss notification'));

    // Reading or tabbing through a toast pauses its timer.
    let hovered = false;
    const sync = () => (hovered || el.contains(document.activeElement) ? stop() : start());
    el.addEventListener('pointerenter', () => { hovered = true; sync(); });
    el.addEventListener('pointerleave', () => { hovered = false; sync(); });
    el.addEventListener('focusin', stop);
    el.addEventListener('focusout', () => setTimeout(sync));
    el.addEventListener('keydown', (event) => { if (event.key === 'Escape') dismiss(); });

    live.set(el, { dismiss, stop });
    list.append(el);
    animate(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }]);
    announce(message, { assertive: type === 'error' });
    if (live.size > max) live.values().next().value.dismiss();
    start();
    return { dismiss };
  }

  return {
    show,
    success: (message, options) => show({ ...options, message, type: 'success' }),
    error: (message, options) => show({ ...options, message, type: 'error' }),
    destroy() {
      live.forEach(({ stop }) => stop());
      live.clear();
      region.remove();
    },
  };
}
