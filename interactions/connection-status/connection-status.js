import { announce } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { lacks, once } from '../../shared/setup.js';

/**
 * Says that the connection is gone for as long as it is, and briefly that it is back.
 * The browser only knows whether there is a network. If your own requests tell you more,
 * pass that to set().
 * @param {HTMLElement} root
 * @param {object} [options]
 * @param {boolean} [options.online]
 * @param {number} [options.delay] ms offline before it shows, so a short drop goes unnoticed
 * @param {number} [options.backFor] ms the good news stays
 * @param {(online: boolean) => void} [options.onChange]
 */
export const createConnectionStatus = once(function createConnectionStatus(root, {
  online = navigator.onLine,
  delay = 1000,
  backFor = 2500,
  onChange,
  messages,
} = {}) {
  const text = messagesFor('connectionStatus', { offline: 'You’re offline', online: 'You’re back online' }, messages);
  const output = root.querySelector('.reply-connection-status__text');
  const ac = new AbortController();
  let current = true;
  let timer;

  function show(state) {
    root.dataset.state = state;
    output.textContent = text[state];
    announce(text[state]);
  }
  function hide() {
    root.dataset.state = 'idle'; // the text stays while it closes
  }
  function set(next) {
    if (next === current) return;
    current = next;
    clearTimeout(timer);
    if (!next) timer = setTimeout(() => show('offline'), delay);
    else if (root.dataset.state === 'offline') {
      show('online');
      timer = setTimeout(hide, backFor);
    }
    onChange?.(next);
  }

  addEventListener('online', () => set(true), { signal: ac.signal });
  addEventListener('offline', () => set(false), { signal: ac.signal });
  hide();
  if (!online) {
    current = false;
    show('offline');
  }

  return {
    set,
    destroy() {
      ac.abort();
      clearTimeout(timer);
      hide();
    },
  };
}, lacks('.reply-connection-status__text'));
