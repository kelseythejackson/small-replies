import { ensureId } from '../../shared/a11y.js';
import { once } from '../../shared/setup.js';

/**
 * Disclosure list. Add data-open="false" to panels in the HTML to avoid a
 * flash of open content. Without JavaScript and data-open, everything is readable.
 * @param {HTMLElement} root
 * @param {{ single?: boolean, onToggle?: (index: number, open: boolean) => void }} [options]
 */
export const createAccordion = once(function createAccordion(root, { single = root.hasAttribute('data-reply-single'), onToggle } = {}) {
  const ac = new AbortController();
  const items = [...root.querySelectorAll('.reply-accordion__item')].map((item) => ({
    trigger: item.querySelector('.reply-accordion__trigger'),
    panel: item.querySelector('.reply-accordion__panel'),
  }));

  function set(index, open) {
    const { trigger, panel } = items[index];
    trigger.setAttribute('aria-expanded', String(open));
    panel.dataset.open = String(open);
    panel.inert = !open; // closed content leaves the tab order and the accessibility tree
  }
  function toggle(index, open = items[index].trigger.getAttribute('aria-expanded') !== 'true') {
    if (open && single) items.forEach((_, i) => { if (i !== index) set(i, false); });
    set(index, open);
    onToggle?.(index, open);
  }

  items.forEach(({ trigger, panel }, i) => {
    trigger.setAttribute('aria-controls', ensureId(panel, 'reply-accordion'));
    set(i, trigger.getAttribute('aria-expanded') === 'true');
    trigger.addEventListener('click', () => toggle(i), { signal: ac.signal });
  });

  return {
    toggle,
    destroy() { ac.abort(); items.forEach(({ panel }) => { panel.inert = false; }); },
  };
});
