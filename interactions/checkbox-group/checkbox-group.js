import { once } from '../../shared/setup.js';

/**
 * Single checkboxes need only CSS. This links a "select all" checkbox
 * (data-reply-parent) to the others in the group, including the mixed state.
 * Without one, the group only reports its values through onChange.
 * @param {HTMLElement} root
 * @param {{ onChange?: (values: string[]) => void }} [options]
 */
export const createCheckboxGroup = once(function createCheckboxGroup(root, { onChange } = {}) {
  const ac = new AbortController();
  const parent = root.querySelector('[data-reply-parent]');
  const children = () => [...root.querySelectorAll('input[type="checkbox"]:not([data-reply-parent])')];

  function sync() {
    if (!parent) return;
    const all = children();
    const checked = all.filter((box) => box.checked).length;
    parent.checked = all.length > 0 && checked === all.length;
    parent.indeterminate = checked > 0 && checked < all.length;
  }

  root.addEventListener('change', (event) => {
    if (event.target === parent) {
      children().forEach((box) => { if (!box.disabled) box.checked = parent.checked; });
    }
    sync();
    onChange?.(children().filter((box) => box.checked).map((box) => box.value));
  }, { signal: ac.signal });

  sync();
  return { sync, destroy() { ac.abort(); } };
});
