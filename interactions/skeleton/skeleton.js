import { announce } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { animate } from '../../shared/motion.js';
import { lacks, once } from '../../shared/setup.js';

const PARTS = { loading: 'placeholder', ready: 'content', empty: 'empty', error: 'error' };

/**
 * Swaps placeholder shapes for real content, or says that there is none or that it failed.
 * Expects .reply-skeleton__placeholder and .reply-skeleton__content inside `root`,
 * and .reply-skeleton__empty and .reply-skeleton__error for those two states.
 * @param {HTMLElement} root
 * @param {object} [options]
 * @param {boolean} [options.loading]
 * @param {'loading'|'ready'|'empty'|'error'} [options.state] instead of `loading`
 * @param {{ loaded?: string, empty?: string, error?: string }} [options.messages]
 *   empty and error are announced with the text on the page unless you set them
 * @param {number} [options.delay] ms before the shapes appear, so fast loads never show them
 * @param {number} [options.minDuration] shortest time the shapes show once they have appeared
 */
export const createSkeleton = once(function createSkeleton(root, {
  loading = true,
  state: initial = loading ? 'loading' : 'ready',
  messages,
  delay = 200,
  minDuration = 400,
} = {}) {
  const text = messagesFor('skeleton', { loaded: 'Loaded' }, messages);
  const partFor = (state) => root.querySelector(`.reply-skeleton__${PARTS[state]}`);
  const placeholder = partFor('loading');
  let current;
  let since = performance.now();
  let timer; // set while the result waits for minDuration
  let next; // that result

  function render(state) {
    const part = partFor(state);
    if (!part) throw new Error(`createSkeleton() found no .reply-skeleton__${PARTS[state] ?? state} for the state "${state}".`);
    current = state;
    root.setAttribute('aria-busy', String(state === 'loading'));
    // The button that was pressed to try again is about to go, so keep the focus here.
    const losesFocus = Object.keys(PARTS).some((other) => other !== state && partFor(other)?.contains(document.activeElement));
    Object.keys(PARTS).forEach((other) => { if (partFor(other)) partFor(other).hidden = other !== state; });
    if (losesFocus) {
      root.tabIndex = -1;
      root.focus({ preventScroll: true });
    }
    return part;
  }
  /** The words on the page, without those of its buttons. */
  function wordsIn(part) {
    const copy = part.cloneNode(true);
    copy.querySelectorAll('button, a').forEach((el) => el.remove());
    return copy.textContent.trim().replace(/\s+/g, ' ');
  }
  function reveal() {
    clearTimeout(timer);
    timer = undefined;
    const part = render(next);
    animate(part, [{ opacity: 0 }, { opacity: 1 }]);
    const message = next === 'ready' ? text.loaded : text[next] ?? wordsIn(part);
    if (message) announce(message, { assertive: next === 'error' });
  }

  function set(state) {
    if (state === 'loading') {
      clearTimeout(timer); // loading again before the result showed
      timer = undefined;
      if (current === 'loading') return;
      since = performance.now();
      render('loading');
      return;
    }
    if (!timer && state === current) return;
    next = state;
    if (timer) return;
    const seen = current === 'loading' ? performance.now() - since - delay : 0;
    if (seen > 0 && seen < minDuration) timer = setTimeout(reveal, minDuration - seen);
    else reveal();
  }

  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.style.setProperty('--reply-skeleton-delay', `${delay}ms`);
  render(initial);

  return {
    /** 'loading', 'ready', 'empty' or 'error' */
    set,
    /** Shows the content (false) or the placeholder (true). */
    setLoading: (isLoading) => set(isLoading ? 'loading' : 'ready'),
    destroy() {
      if (timer) render(next); // the result was there
      clearTimeout(timer);
      placeholder.style.removeProperty('--reply-skeleton-delay');
      root.removeAttribute('aria-busy');
    },
  };
}, lacks('.reply-skeleton__placeholder', '.reply-skeleton__content'));
