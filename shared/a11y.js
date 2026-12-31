let count = 0;
export const uid = (prefix = 'reply') => `${prefix}-${++count}`;

/** Gives an element an id if it has none, and returns the id. */
export const ensureId = (el, prefix) => (el.id ||= uid(prefix));

/** Adds or removes one id in aria-describedby, leaving other ids alone. */
export function describe(el, id, on) {
  const ids = new Set((el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  if (on) ids.add(id);
  else ids.delete(id);
  if (ids.size) el.setAttribute('aria-describedby', [...ids].join(' '));
  else el.removeAttribute('aria-describedby');
}

const regions = new WeakMap();

function regionFor(host, politeness) {
  if (!regions.has(host)) regions.set(host, {});
  const own = regions.get(host);
  if (!own[politeness]?.isConnected) {
    const region = document.createElement('div');
    region.className = 'reply-sr-only';
    region.setAttribute('aria-live', politeness);
    host.append(region);
    own[politeness] = region;
  }
  return own[politeness];
}

/**
 * A visible error message right after `anchor`, spoken once and linked to
 * `control` with aria-describedby. It stays until clear(), so call that when
 * the person tries again.
 */
export function createErrorNote(control, anchor = control) {
  const note = document.createElement('span');
  note.className = 'reply-error';
  note.id = uid('reply-error');
  return {
    show(message) {
      if (!message) return;
      note.textContent = message;
      anchor.after(note);
      describe(control, note.id, true);
      announce(message, { assertive: true });
    },
    clear() {
      note.remove();
      describe(control, note.id, false);
    },
  };
}

/**
 * The modal dialog on top, if any. Everything outside it is inert, so focus tells
 * which one it is: the last one opened may come first in the page.
 * <reply-dialog> has its dialog in shadow DOM, and shows what is added to the element itself.
 */
const MODAL = 'dialog:modal, reply-dialog[open]';
export const topModal = () => document.activeElement?.closest(MODAL)
  ?? [...document.querySelectorAll(MODAL)].at(-1) ?? null;

/** Speaks a message through a hidden live region. Use assertive for errors only. */
export function announce(message, { assertive = false } = {}) {
  // Content outside an open modal is inert, so speak from inside it.
  const host = topModal() ?? document.body;
  const region = regionFor(host, assertive ? 'assertive' : 'polite');
  const line = document.createElement('div');
  line.textContent = message;
  // The region has to exist before its content changes, or nothing is spoken.
  setTimeout(() => region.append(line), 100);
  setTimeout(() => line.remove(), 7000);
}
