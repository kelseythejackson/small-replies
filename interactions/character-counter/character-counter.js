import { announce, describe, uid } from '../../shared/a11y.js';
import { once } from '../../shared/setup.js';

/**
 * Lets people type past the limit and trim, instead of cutting off pasted text.
 * Check the length again on submit and on the server.
 */
export const createCharacterCounter = once(function createCharacterCounter(root, {
  max = Number(root.dataset.replyMax) || 140,
  warnAt = 20,
} = {}) {
  const input = root.querySelector('.reply-input');
  const output = root.querySelector('.reply-character-counter__text');
  const ac = new AbortController();
  let timer;

  const hint = document.createElement('span');
  hint.id = uid('reply-hint');
  hint.hidden = true; // hidden text still works as a description
  hint.textContent = `Up to ${max} characters`;
  root.append(hint);
  describe(input, hint.id, true);

  function update() {
    const left = max - [...input.value].length; // counts an emoji as one
    const state = left < 0 ? 'over' : left <= warnAt ? 'near' : 'ok';
    const message = left < 0 ? `${-left} over` : `${left} left`;
    root.dataset.state = state;
    root.style.setProperty('--reply-used', Math.min(1, 1 - left / max));
    output.textContent = message;
    if (state === 'over') input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return { state, message };
  }

  input.addEventListener('input', () => {
    const { state, message } = update();
    clearTimeout(timer);
    // Speak only near the limit, and only after a pause in typing.
    if (state !== 'ok') timer = setTimeout(() => announce(message.replace(/\d+/, (n) => `${n} ${n === '1' ? 'character' : 'characters'}`)), 1000);
  }, { signal: ac.signal });

  update();
  return {
    update,
    destroy() { ac.abort(); clearTimeout(timer); describe(input, hint.id, false); hint.remove(); },
  };
});
