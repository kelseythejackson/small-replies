import { announce } from '../../shared/a11y.js';
import { measureAll, play } from '../../shared/flip.js';
import { messagesFor } from '../../shared/messages.js';
import { once } from '../../shared/setup.js';

const EDGE = 48; // px from the edge of the scroll area where dragging scrolls it

/** Moves the element itself. Frameworks pass their own `mutate`. */
function moveElement(from, to, item) {
  const list = item.parentElement;
  const others = [...list.children].filter((el) => el !== item && !el.inert);
  list.insertBefore(item, others[to] ?? null);
}

function scrollerOf(el) {
  for (let parent = el.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) return parent;
  }
  return document.scrollingElement;
}

/**
 * A vertical list people can reorder by dragging .reply-reorderable-list__handle, or with
 * buttons marked data-reply-move="up" and "down". Dragging alone is not enough: some
 * people cannot do it, and a keyboard never can (WCAG 2.5.7).
 * @param {HTMLElement} list
 * @param {object} [options]
 * @param {(from: number, to: number) => void} [options.onMove] runs after a move
 * @param {(from: number, to: number, item: HTMLElement) => any} [options.mutate] changes the
 *   order on the page. May return a promise, as in Vue.
 * @param {{ moved?: (position: number, total: number) => string }} [options.messages]
 */
export const createReorderableList = once(function createReorderableList(list, { onMove, mutate = moveElement, messages } = {}) {
  const text = messagesFor('reorderableList', { moved: (position, total) => `Moved to ${position} of ${total}` }, messages);
  const ac = new AbortController();
  const { signal } = ac;
  const items = () => [...list.children].filter((el) => !el.inert);
  const itemOf = (el) => items().find((item) => item.contains(el));
  let drag;

  /** The first item cannot go up, nor the last one down. */
  function sync() {
    const all = items();
    all.forEach((item, i) => item.querySelectorAll('[data-reply-move]').forEach((button) => {
      // aria-disabled, not disabled: a disabled button would drop keyboard focus.
      const stuck = button.dataset.replyMove === 'up' ? i === 0 : i === all.length - 1;
      if (stuck) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
    }));
  }

  async function move(from, to, before = measureAll(list)) {
    const all = items();
    const item = all[from];
    if (!item || !all[to]) return;
    const focused = document.activeElement;
    const settle = () => {
      play(list, before, { from: 0, duration: 'base' });
      if (item.contains(focused)) focused.focus(); // moving an element can drop its focus
      sync();
    };
    if (from === to) {
      settle();
      return;
    }
    const pending = mutate(from, to, item);
    if (typeof pending?.then === 'function') await pending;
    settle();
    announce(text.moved(to + 1, all.length));
    onMove?.(from, to);
  }

  function place() {
    const { item, all, boxes, from, slot, startY, pointerY } = drag;
    const top = list.getBoundingClientRect().top; // moves when anything scrolls
    const held = boxes[from];
    const least = boxes[0].top - held.top;
    const most = boxes.at(-1).bottom - held.bottom;
    const y = Math.min(most, Math.max(least, pointerY - top - startY));
    // An item gives way once the held one covers half of it.
    const center = (box) => (box.top + box.bottom) / 2;
    const above = boxes.filter((box, i) => i < from && held.top + y < center(box)).length;
    const below = boxes.filter((box, i) => i > from && held.bottom + y > center(box)).length;
    const to = from + below - above;
    drag.to = to;
    item.style.translate = `0 ${y}px`;
    all.forEach((el, i) => {
      if (i === from) return;
      const shift = i > from && i <= to ? -slot : i < from && i >= to ? slot : 0;
      el.style.translate = shift ? `0 ${shift}px` : '';
    });
  }

  function step() {
    const { scroller, pointerY } = drag;
    const page = scroller === document.scrollingElement;
    const box = scroller.getBoundingClientRect();
    const top = page ? 0 : box.top;
    const bottom = page ? innerHeight : box.bottom;
    const past = pointerY < top + EDGE ? pointerY - top - EDGE : Math.max(0, pointerY - bottom + EDGE);
    if (past) scroller.scrollBy({ top: Math.max(-EDGE, Math.min(EDGE, past)) / 4, behavior: 'instant' });
    place();
    drag.frame = requestAnimationFrame(step);
  }

  function end(dropped) {
    if (!drag) return;
    const { item, all, from, to, frame, pointerId } = drag;
    drag = undefined;
    cancelAnimationFrame(frame);
    if (list.hasPointerCapture(pointerId)) list.releasePointerCapture(pointerId);
    const before = measureAll(list);
    list.removeAttribute('data-dragging'); // and with it the transition, so this is not seen
    item.removeAttribute('data-held');
    all.forEach((el) => { el.style.translate = ''; });
    move(from, dropped ? to : from, before);
  }

  list.addEventListener('pointerdown', (event) => {
    const item = event.target.closest('.reply-reorderable-list__handle') && itemOf(event.target);
    if (!item || drag || event.button !== 0) return;
    const all = items();
    const { top } = list.getBoundingClientRect();
    const boxes = all.map((el) => {
      const box = el.getBoundingClientRect();
      return { top: box.top - top, bottom: box.bottom - top };
    });
    const from = all.indexOf(item);
    const gap = all.length < 2 ? 0 : from + 1 < all.length ? boxes[from + 1].top - boxes[from].bottom : boxes[from].top - boxes[from - 1].bottom;
    drag = {
      item, all, boxes, from, to: from,
      slot: boxes[from].bottom - boxes[from].top + gap,
      startY: event.clientY - top, pointerY: event.clientY,
      pointerId: event.pointerId, scroller: scrollerOf(list),
    };
    try { list.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
    list.setAttribute('data-dragging', '');
    item.setAttribute('data-held', '');
    drag.frame = requestAnimationFrame(step);
  }, { signal });
  const isOurs = (event) => drag?.pointerId === event.pointerId;
  list.addEventListener('pointermove', (event) => { if (isOurs(event)) drag.pointerY = event.clientY; }, { signal });
  list.addEventListener('pointerup', (event) => {
    if (!isOurs(event)) return;
    drag.pointerY = event.clientY;
    place();
    end(true);
  }, { signal });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    list.addEventListener(name, (event) => { if (isOurs(event)) end(false); }, { signal });
  }
  document.addEventListener('keydown', (event) => {
    if (!drag || event.key !== 'Escape') return;
    event.preventDefault(); // the drag, not the dialog around it
    event.stopPropagation();
    end(false);
  }, { signal, capture: true });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-reply-move]');
    if (!button || button.getAttribute('aria-disabled') === 'true' || drag) return;
    const from = items().indexOf(itemOf(button));
    move(from, from + (button.dataset.replyMove === 'up' ? -1 : 1));
  }, { signal });

  // Items that come or go. A drag would no longer know where it is, so it stops.
  const observer = new MutationObserver(() => {
    end(false);
    sync();
  });
  observer.observe(list, { childList: true });
  sync();

  return {
    /** Positions count from 0. Also runs onMove. */
    move: (from, to) => move(from, to),
    destroy() {
      ac.abort();
      observer.disconnect();
      end(false);
      list.querySelectorAll('[data-reply-move]').forEach((button) => button.removeAttribute('aria-disabled'));
    },
  };
});
