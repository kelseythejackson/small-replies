import { announce, describe, uid } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { lacks, once } from '../../shared/setup.js';

/**
 * Stays quiet until the limit is close, then shows how much is left.
 * Lets people type past the limit and trim, instead of cutting off pasted text.
 * Check the length again on submit and on the server.
 */
export const createCharacterCounter = once(function createCharacterCounter(root, {
  max = Number(root.dataset.replyMax) || 140,
  warnAt = Math.max(5, Math.round(max / 10)),
  messages,
} = {}) {
  const spoken = (n, end) => `${n} ${n === 1 ? 'character' : 'characters'} ${end}`;
  const text = messagesFor('characterCounter', {
    limit: (n) => `Up to ${n} characters`,
    left: (n) => `${n} left`,
    over: (n) => `${n} over`,
    spokenLeft: (n) => spoken(n, 'left'),
    spokenOver: (n) => spoken(n, 'over'),
  }, messages);
  const input = root.querySelector('.reply-input');
  const output = root.querySelector('.reply-character-counter__text');
  const ac = new AbortController();
  let timer;

  const hint = document.createElement('span');
  hint.id = uid('reply-hint');
  hint.hidden = true; // hidden text still works as a description
  hint.textContent = text.limit(max);
  root.append(hint);
  describe(input, hint.id, true);

  function update() {
    const left = max - [...input.value].length; // counts an emoji as one
    const state = left < 0 ? 'over' : left <= warnAt ? 'near' : 'ok';
    root.dataset.state = state;
    root.style.setProperty('--reply-used', Math.min(1, 1 - left / max));
    output.textContent = left < 0 ? text.over(-left) : state === 'near' ? text.left(left) : '';
    if (state === 'over') input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return { state, left };
  }

  input.addEventListener('input', () => {
    const { state, left } = update();
    clearTimeout(timer);
    // Speak only near the limit, and only after a pause in typing.
    if (state !== 'ok') timer = setTimeout(() => announce(left < 0 ? text.spokenOver(-left) : text.spokenLeft(left)), 1000);
  }, { signal: ac.signal });

  update();
  return {
    update,
    destroy() { ac.abort(); clearTimeout(timer); describe(input, hint.id, false); hint.remove(); },
  };
}, lacks('.reply-input', '.reply-character-counter__text'));
