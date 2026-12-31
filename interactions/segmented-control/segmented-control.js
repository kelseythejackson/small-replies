import { lacks, once } from '../../shared/setup.js';

/**
 * Slides one highlight to the chosen option. The options are native radios, so the
 * arrow keys, forms and screen readers work without this script.
 * @param {HTMLElement} root
 * @param {{ onChange?: (value: string) => void }} [options]
 */
export const createSegmentedControl = once(function createSegmentedControl(root, { onChange } = {}) {
  const list = root.querySelector('.reply-segmented-control__list');
  const radios = [...list.querySelectorAll('input[type="radio"]')];
  const ac = new AbortController();
  const { signal } = ac;

  function moveIndicator() {
    const option = radios.find((radio) => radio.checked)?.closest('.reply-segmented-control__option');
    list.toggleAttribute('data-empty', !option);
    if (!option) return;
    list.style.setProperty('--reply-segment-x', `${option.offsetLeft}px`);
    list.style.setProperty('--reply-segment-w', `${option.offsetWidth}px`);
  }

  list.addEventListener('change', (event) => {
    moveIndicator();
    onChange?.(event.target.value);
  }, { signal });
  // The radios change back after the event.
  document.addEventListener('reset', (event) => { if (event.target === radios[0]?.form) setTimeout(moveIndicator); }, { signal });

  moveIndicator();
  list.setAttribute('data-ready', '');
  // Turn the transition on only after the first position is painted.
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!signal.aborted) list.setAttribute('data-ready', 'moves'); }));
  const resize = new ResizeObserver(moveIndicator);
  radios.forEach((radio) => resize.observe(radio.closest('.reply-segmented-control__option')));

  return {
    /** For a change from code. Does not call onChange. */
    set(value) {
      const radio = radios.find((one) => one.value === value);
      if (radio) radio.checked = true;
      moveIndicator();
    },
    destroy() {
      ac.abort();
      resize.disconnect();
      list.removeAttribute('data-ready');
      list.removeAttribute('data-empty');
    },
  };
}, lacks('.reply-segmented-control__list', '.reply-segmented-control__option input[type="radio"]', '.reply-segmented-control__indicator'));
