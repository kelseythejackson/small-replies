import { announce, createErrorNote } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { once } from '../../shared/setup.js';

const MAX_PULL = 120;
const REST = 56;
const SLOP = 8; // px before a drag counts as a pull, or as a sideways swipe
const DONE_FOR = 1000; // ms the result stays in view

/**
 * A gesture can't be the only way to refresh. Always pair this with a visible
 * button that calls refresh() (WCAG 2.5.7). messages.done
 * shows above the list for a moment, or the message onRefresh resolves to. If refreshing fails, messages.error appears
 * after the list and stays until the next try.
 * @param {HTMLElement} scroller
 * @param {object} options
 * @param {() => Promise<any>} options.onRefresh may resolve to { message }, such as '3 new'
 * @param {(error: unknown) => void} [options.onError]
 * @param {number} [options.threshold] px of visible pull needed to refresh
 * @param {boolean} [options.mouse] also allow dragging with a mouse
 */
export const createPullToRefresh = once(function createPullToRefresh(scroller, {
  onRefresh = async () => {},
  onError = (error) => console.error(error),
  threshold = 64,
  mouse = false,
  messages,
} = {}) {
  const text = messagesFor('pullToRefresh', { loading: 'Refreshing', done: 'Updated', error: 'Couldn’t refresh. Try again.' }, messages);
  const ac = new AbortController();
  const { signal } = ac;
  const note = createErrorNote(scroller);
  const indicator = scroller.querySelector('.reply-pull-to-refresh__indicator');
  let startX = 0;
  let startY = null;
  let pulling = false; // the drag is a pull for sure
  let timer;
  let pull = 0;
  let refreshing = false;

  function setPull(px) {
    pull = px;
    scroller.style.setProperty('--reply-pull', px);
    scroller.style.setProperty('--reply-pull-progress', Math.min(px / threshold, 1));
  }
  function start(x, y) {
    pulling = false;
    if (refreshing || scroller.scrollTop > 0) return;
    startX = x;
    startY = y;
  }
  function move(x, y, event) {
    if (startY === null) return;
    const across = Math.abs(x - startX);
    const down = y - startY;
    if (!pulling) {
      if (Math.max(across, Math.abs(down)) < SLOP) return;
      if (down <= across) { // a sideways swipe or a scroll: leave it to the browser
        startY = null;
        return;
      }
      pulling = true;
      clearTimeout(timer);
      indicator?.removeAttribute('data-message');
    }
    const distance = Math.max(0, down - SLOP); // starts from 0, so the list does not jump
    if (event.cancelable) event.preventDefault();
    scroller.setAttribute('data-dragging', '');
    // Resistance: moves freely at first, then approaches MAX_PULL.
    setPull(MAX_PULL * (1 - Math.exp(-distance / MAX_PULL)));
    scroller.dataset.state = pull >= threshold ? 'ready' : 'pulling';
  }
  function end() {
    if (startY === null) return;
    startY = null;
    if (!pulling) return;
    pulling = false;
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
    startY = null;
    clearTimeout(timer);
    note.clear();
    indicator?.removeAttribute('data-message');
    scroller.removeAttribute('data-dragging');
    scroller.dataset.state = 'refreshing';
    scroller.setAttribute('aria-busy', 'true');
    setPull(REST);
    scroller.style.setProperty('--reply-pull-progress', 1);
    announce(text.loading);
    let failed = false;
    let done = text.done;
    try {
      done = (await onRefresh())?.message ?? done;
    } catch (error) {
      failed = true;
      onError(error);
    }
    refreshing = false;
    scroller.removeAttribute('aria-busy');
    if (signal.aborted) return;
    if (failed || !done) settle();
    if (failed) note.show(text.error); // also announces it
    else if (done) {
      announce(done);
      scroller.dataset.state = 'done';
      indicator?.setAttribute('data-message', done);
      timer = setTimeout(settle, DONE_FOR);
    }
  }

  scroller.addEventListener('touchstart', (e) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); }, { signal, passive: true });
  scroller.addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY, e), { signal, passive: false });
  scroller.addEventListener('touchend', end, { signal });
  scroller.addEventListener('touchcancel', () => { startY = null; if (pulling) settle(); pulling = false; }, { signal });

  if (mouse) {
    scroller.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a, button, input, textarea, select')) start(e.clientX, e.clientY);
    }, { signal });
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') move(e.clientX, e.clientY, e); }, { signal });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(); }, { signal });
  }

  settle();
  return { refresh, destroy() { ac.abort(); note.clear(); clearTimeout(timer); indicator?.removeAttribute('data-message'); settle(); } };
});
