import { ensureId } from '../../shared/a11y.js';
import { indexIn, lacks, once, ownParts, valueOf } from '../../shared/setup.js';

/**
 * Disclosure list. Add data-open="false" to panels in the HTML to avoid a
 * flash of open content. Without JavaScript and data-open, everything is readable.
 * @param {HTMLElement} root
 * @param {{ single?: boolean, onChange?: (value: string, open: boolean, index: number) => void }} [options]
 *   value is the data-value of the trigger, or its text
 */
export const createAccordion = once(function createAccordion(root, { single = root.hasAttribute('data-reply-single'), onChange } = {}) {
  const ac = new AbortController();
  const items = ownParts(root, '.reply-accordion__item').map((item) => ({
    trigger: item.querySelector('.reply-accordion__trigger'),
    panel: item.querySelector('.reply-accordion__panel'),
  }));

  function set(index, open) {
    const { trigger, panel } = items[index];
    trigger.setAttribute('aria-expanded', String(open));
    panel.dataset.open = String(open);
    panel.inert = !open; // closed content leaves the tab order and the accessibility tree
  }
  function toggle(key, wanted) {
    const index = indexIn(items.map(({ trigger }) => trigger), key);
    if (index < 0) return;
    const { trigger } = items[index];
    const open = wanted ?? trigger.getAttribute('aria-expanded') !== 'true';
    if (open && single) items.forEach((_, i) => { if (i !== index) set(i, false); });
    set(index, open);
    onChange?.(valueOf(trigger), open, index);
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
}, (root) => {
  const check = lacks('.reply-accordion__trigger', '.reply-accordion__panel');
  return ownParts(root, '.reply-accordion__item').map(check).find(Boolean);
});
