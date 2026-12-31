import { announce, createErrorNote } from '../../shared/a11y.js';
import { once } from '../../shared/setup.js';

const MAX_PULL = 120;
const REST = 56;

/**
 * A gesture can't be the only way to refresh. Always pair this with a visible
 * button that calls refresh() (WCAG 2.5.7). If refreshing fails, messages.error
 * appears after the list and stays until the next try.
 * @param {HTMLElement} scroller
 * @param {object} options
 * @param {() => Promise<any>} options.onRefresh
 * @param {(error: unknown) => void} [options.onError]
 * @param {number} [options.threshold] px of visible pull needed to refresh
 * @param {boolean} [options.mouse] also allow dragging with a mouse
 */
export const createPullToRefresh = once(function createPullToRefresh(scroller, {
  onRefresh = async () => {},
  onError = (error) => console.error(error),
  threshold = 64,
  mouse = false,
  messages = {},
} = {}) {
  const text = { loading: 'Refreshing', done: 'Up to date', error: 'Couldn’t refresh. Try again.', ...messages };
  const ac = new AbortController();
  const { signal } = ac;
  const note = createErrorNote(scroller);
  let startY = null;
  let pull = 0;
  let refreshing = false;

  function setPull(px) {
    pull = px;
    scroller.style.setProperty('--reply-pull', px);
    scroller.style.setProperty('--reply-pull-progress', Math.min(px / threshold, 1));
  }
  function start(y) {
    if (!refreshing && scroller.scrollTop <= 0) startY = y;
  }
  function move(y, event) {
    if (startY === null) return;
    const distance = y - startY;
    if (distance <= 0) {
      if (pull) setPull(0);
      else startY = null; // scrolling down the list: leave it to the browser
      return;
    }
    if (event.cancelable) event.preventDefault();
    scroller.setAttribute('data-dragging', '');
    // Resistance: moves freely at first, then approaches MAX_PULL.
    setPull(MAX_PULL * (1 - Math.exp(-distance / MAX_PULL)));
    scroller.dataset.state = pull >= threshold ? 'ready' : 'pulling';
  }
  function end() {
    if (startY === null) return;
    startY = null;
    scroller.removeAttribute('data-dragging');
    if (pull >= threshold) refresh();
    else settle();
  }
  function settle() {
    scroller.removeAttribute('data-dragging');
    scroller.dataset.state = 'idle';
    setPull(0);
  }

  async function refresh() {
    if (refreshing) return;
    refreshing = true;
    note.clear();
    scroller.dataset.state = 'refreshing';
    scroller.setAttribute('aria-busy', 'true');
    setPull(REST);
    scroller.style.setProperty('--reply-pull-progress', 1);
    announce(text.loading);
    let failed = false;
    try {
      await onRefresh();
    } catch (error) {
      failed = true;
      onError(error);
    }
    refreshing = false;
    scroller.removeAttribute('aria-busy');
    settle();
    if (signal.aborted) return;
    if (failed) note.show(text.error); // also announces it
    else if (text.done) announce(text.done);
  }

  scroller.addEventListener('touchstart', (e) => { if (e.touches.length === 1) start(e.touches[0].clientY); }, { signal, passive: true });
  scroller.addEventListener('touchmove', (e) => move(e.touches[0].clientY, e), { signal, passive: false });
  scroller.addEventListener('touchend', end, { signal });
  scroller.addEventListener('touchcancel', () => { startY = null; if (!refreshing) settle(); }, { signal });

  if (mouse) {
    scroller.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a, button, input, textarea, select')) start(e.clientY);
    }, { signal });
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') move(e.clientY, e); }, { signal });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(); }, { signal });
  }

  settle();
  return { refresh, destroy() { ac.abort(); note.clear(); settle(); } };
});
