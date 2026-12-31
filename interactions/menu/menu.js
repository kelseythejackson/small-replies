import { ensureId } from '../../shared/a11y.js';
import { duration } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

const GAP = 6; // between the button and the list
const EDGE = 8; // between the list and the edge of the window

/**
 * Menu button for actions. For site navigation, use a list of links instead.
 * @param {HTMLElement} root
 * @param {{ onSelect?: (value: string, item: HTMLElement) => void, align?: 'start' | 'end' }} [options]
 *   value is the item's data-value, or its text
 */
export const createMenu = once(function createMenu(root, { onSelect, align = root.dataset.replyAlign ?? 'start' } = {}) {
  const trigger = root.querySelector('.reply-menu__trigger');
  const list = root.querySelector('.reply-menu__list');
  const items = () => [...list.querySelectorAll('.reply-menu__item:not(:disabled)')];
  const ac = new AbortController();
  const { signal } = ac;
  let typed = '';
  let typedTimer;
  let hideTimer; // leaves the top layer after the fade

  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', ensureId(list, 'reply-menu'));
  list.setAttribute('role', 'menu');
  list.popover = 'manual'; // top layer: never clipped by overflow or z-index
  list.setAttribute('aria-labelledby', ensureId(trigger, 'reply-menu-button'));
  list.querySelectorAll('.reply-menu__item').forEach((item) => {
    item.setAttribute('role', 'menuitem');
    item.tabIndex = -1;
  });

  const isOpen = () => root.hasAttribute('data-open');
  /** Opens where there is room, and scrolls inside when neither side has enough. */
  function chooseSide() {
    list.style.maxHeight = '';
    const { top, bottom, left } = trigger.getBoundingClientRect();
    const below = innerHeight - bottom - GAP - EDGE;
    const above = top - GAP - EDGE;
    const flip = list.offsetHeight > below && above > below;
    root.toggleAttribute('data-flip', flip);
    root.toggleAttribute('data-end', align === 'end' || left + list.offsetWidth + EDGE > document.documentElement.clientWidth);
    list.style.maxHeight = `${Math.max(0, flip ? above : below)}px`;
  }
  function place() {
    const { top, right, bottom, left } = trigger.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = list; // without the scale of the entrance
    const x = root.hasAttribute('data-end') ? right - width : left;
    const y = root.hasAttribute('data-flip') ? top - GAP - height : bottom + GAP;
    const furthest = document.documentElement.clientWidth - width - EDGE;
    list.style.translate = `${Math.round(Math.max(EDGE, Math.min(x, furthest)))}px ${Math.round(y)}px`;
  }
  function open(focusIndex = 0) {
    clearTimeout(hideTimer);
    if (!list.matches(':popover-open')) list.showPopover();
    chooseSide();
    place();
    list.getBoundingClientRect(); // flush styles, so the entrance has a start
    root.setAttribute('data-open', '');
    trigger.setAttribute('aria-expanded', 'true');
    // Flush styles first: a hidden element cannot take focus.
    list.getBoundingClientRect();
    items().at(focusIndex)?.focus({ preventScroll: true });
  }
  function close({ returnFocus = true } = {}) {
    if (!isOpen()) return;
    root.removeAttribute('data-open');
    hideTimer = setTimeout(() => list.hidePopover(), duration('instant', list) + 50);
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus({ preventScroll: true });
  }

  trigger.addEventListener('click', () => (isOpen() ? close() : open()), { signal });
  trigger.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open(event.key === 'ArrowUp' ? -1 : 0);
  }, { signal });

  list.addEventListener('click', (event) => {
    const item = event.target.closest('.reply-menu__item');
    if (!item) return;
    close();
    onSelect?.(item.dataset.value ?? item.textContent.trim(), item);
  }, { signal });

  list.addEventListener('keydown', (event) => {
    const all = items();
    const i = all.indexOf(document.activeElement);
    const target = {
      ArrowDown: (i + 1) % all.length,
      ArrowUp: (i - 1 + all.length) % all.length,
      Home: 0,
      End: all.length - 1,
    }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      all[target].focus();
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault(); // or it would close a dialog around it too
      close();
    } else if (event.key === 'Tab') {
      close(); // focus returns to the trigger, then Tab moves on from there
    } else if (event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => { typed = ''; }, 500);
      typed += event.key.toLowerCase();
      // One letter moves on from the current item; more letters refine the match.
      const start = typed.length === 1 ? i + 1 : Math.max(i, 0);
      const order = [...all.slice(start), ...all.slice(0, start)];
      order.find((item) => item.textContent.trim().toLowerCase().startsWith(typed))?.focus();
    }
  }, { signal });

  document.addEventListener('pointerdown', (event) => {
    if (!root.contains(event.target)) close({ returnFocus: false });
  }, { signal });

  // The list does not move with the page, so it follows its button.
  addEventListener('scroll', (event) => { if (isOpen() && event.target.contains(trigger)) place(); }, { signal, capture: true, passive: true });
  addEventListener('resize', () => { if (isOpen()) { chooseSide(); place(); } }, { signal });

  return {
    open,
    close,
    destroy() {
      close({ returnFocus: false });
      ac.abort();
      clearTimeout(typedTimer);
      clearTimeout(hideTimer);
      list.removeAttribute('popover'); // also takes it out of the top layer
      list.style.removeProperty('translate');
      list.style.removeProperty('max-height');
    },
  };
});
