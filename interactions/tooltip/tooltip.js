import { describe, uid } from '../../shared/a11y.js';
import { animate } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

const GAP = 8;

// All tooltips share these. After the first one, people know what the buttons do, so the next needs no wait.
const WARM_FOR = 300; // ms after one closes
let shown; // { trigger, hide } of the one on screen
let hiddenAt = -Infinity;

/**
 * Text comes from options.text or data-reply-text on the trigger.
 * The trigger must be focusable and must already have its own accessible name.
 */
export const createTooltip = once(function createTooltip(trigger, {
  text = trigger.dataset.replyText,
  placement = trigger.dataset.replyPlacement ?? 'top',
  delay = 400,
} = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  const tip = document.createElement('div');
  tip.className = 'reply-tooltip';
  tip.id = uid('reply-tooltip');
  tip.role = 'tooltip';
  tip.popover = 'manual'; // top layer: never clipped by overflow or z-index
  tip.textContent = text;
  /** Everything outside an open modal is inert, so the tip lives in the dialog of its trigger. */
  function moveIn() {
    const host = trigger.closest('dialog, reply-dialog') ?? document.body;
    if (tip.parentNode !== host) host.append(tip);
  }
  moveIn();
  describe(trigger, tip.id, true);

  let timer;
  let open = false;

  function position() {
    const t = trigger.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = tip;
    const above = t.top - h - GAP;
    const below = t.bottom + GAP;
    const fitsBelow = below + h < innerHeight;
    const top = placement === 'bottom' ? (fitsBelow ? below : above) : (above > 0 ? above : below);
    const left = Math.min(Math.max(t.left + t.width / 2 - w / 2, GAP), innerWidth - w - GAP);
    tip.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
    return top < t.top ? 4 : -4;
  }

  function show() {
    clearTimeout(timer);
    if (open || !trigger.isConnected) return;
    open = true;
    // One at a time, but keyboard focus keeps its own.
    if (shown && !shown.trigger.matches(':focus-visible')) shown.hide();
    shown = { trigger, hide };
    moveIn();
    tip.dir = getComputedStyle(trigger).direction; // the tip may be outside the part of the page that sets it
    tip.showPopover();
    const from = position();
    animate(tip, [{ opacity: 0, transform: `translateY(${from}px)` }, { opacity: 1, transform: 'none' }], { duration: 'fast' });
  }
  function hide() {
    clearTimeout(timer);
    if (!open) return;
    open = false;
    if (shown?.hide === hide) shown = undefined;
    hiddenAt = performance.now();
    tip.hidePopover();
  }
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };

  trigger.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') later(show, shown || performance.now() - hiddenAt < WARM_FOR ? 0 : delay); }, { signal });
  // The short grace period lets the pointer travel onto the tooltip (WCAG 1.4.13).
  trigger.addEventListener('pointerleave', () => later(hide, 120), { signal });
  tip.addEventListener('pointerenter', () => clearTimeout(timer), { signal });
  tip.addEventListener('pointerleave', () => later(hide, 120), { signal });
  trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) show(); }, { signal });
  trigger.addEventListener('blur', hide, { signal });
  trigger.addEventListener('click', hide, { signal });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); }, { signal });
  // Close when the trigger moves, not when something unrelated scrolls.
  addEventListener('scroll', (e) => { if (open && e.target.contains(trigger)) hide(); }, { signal, capture: true, passive: true });

  return {
    show,
    hide,
    destroy() {
      ac.abort();
      if (shown?.hide === hide) shown = undefined;
      clearTimeout(timer);
      describe(trigger, tip.id, false);
      tip.remove();
    },
  };
});
