import { messagesFor } from '../../shared/messages.js';
import { animate } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * A count that pops once when it goes up, and then stays still. It is not announced:
 * people hear it in the name of the button or link it is in.
 * @param {HTMLElement} root
 * @param {{ count?: number, max?: number, messages?: { label?: (count: number) => string } }} [options]
 */
export const createNotificationBadge = once(function createNotificationBadge(root, {
  count = Number(root.dataset.replyCount || 0),
  max = 99,
  messages,
} = {}) {
  const text = messagesFor('notificationBadge', { label: (n) => `${n} new` }, messages);
  const visible = document.createElement('span');
  visible.setAttribute('aria-hidden', 'true');
  const spoken = document.createElement('span');
  spoken.className = 'reply-sr-only';
  root.replaceChildren(visible, spoken);

  let current = 0;
  let popping = false;
  let leaving; // changes with every set(), so an old exit cannot hide a new count

  function write() {
    visible.textContent = current > max ? `${max}+` : current.toLocaleString(document.documentElement.lang || undefined);
    spoken.textContent = ` ${text.label(current)}`;
  }
  async function pop(entering) {
    if (popping) return; // several at once are still one pop
    popping = true;
    await animate(root, [
      { ...(entering && { opacity: 0 }), scale: entering ? 0.4 : 1.3 },
      { ...(entering && { opacity: 1 }), scale: 1 },
    ], { easing: 'spring' });
    popping = false;
  }

  current = Math.max(0, count);
  write();
  root.hidden = current === 0;

  return {
    async set(next) {
      const before = current;
      current = Math.max(0, next);
      if (current === before) return;
      const mine = leaving = Symbol('exit');
      if (current > 0) {
        const entering = root.hidden || before === 0;
        root.hidden = false;
        write();
        if (current > before) pop(entering);
        return;
      }
      spoken.textContent = '';
      await animate(root, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6 }], { duration: 'fast', easing: 'in' });
      if (mine === leaving) root.hidden = true;
    },
    destroy() {
      leaving = undefined;
      root.replaceChildren();
    },
  };
});
