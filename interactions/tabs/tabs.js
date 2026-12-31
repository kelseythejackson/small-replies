import { ensureId } from '../../shared/a11y.js';
import { animate } from '../../shared/motion.js';
import { indexIn, once, ownParts, valueOf } from '../../shared/setup.js';

/** In the web component the list is in the shadow DOM of root, and the tabs and panels are its children. */
function partsOf(root) {
  if (root.shadowRoot) {
    const children = (tag) => [...root.children].filter((el) => el.localName === tag);
    return { list: root.shadowRoot.querySelector('.reply-tabs__list'), tabs: children('reply-tab'), panels: children('reply-tab-panel') };
  }
  const [list] = ownParts(root, '.reply-tabs__list', '.reply-tabs__panel');
  return { list, tabs: list ? [...list.querySelectorAll('.reply-tabs__tab')] : [], panels: ownParts(root, '.reply-tabs__panel') };
}

/**
 * Tabs with a sliding indicator. The nth .reply-tabs__tab controls the nth panel.
 * @param {HTMLElement} root
 * @param {{ onChange?: (value: string, index: number) => void }} [options]
 *   value is the tab's data-value, or its text
 */
export const createTabs = once(function createTabs(root, { onChange } = {}) {
  const { list, tabs, panels } = partsOf(root);
  const ac = new AbortController();
  const { signal } = ac;
  let current = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', ensureId(panels[i], 'reply-panel'));
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', ensureId(tab, 'reply-tab'));
    panels[i].tabIndex = 0;
  });

  function moveIndicator() {
    const tab = tabs[current];
    // offsetLeft of a tab in a slot counts from somewhere outside the list.
    const x = root.shadowRoot
      ? tab.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft
      : tab.offsetLeft;
    list.style.setProperty('--reply-tab-x', `${x}px`);
    list.style.setProperty('--reply-tab-w', tab.offsetWidth / 100);
  }
  function render() {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === current));
      tab.tabIndex = i === current ? 0 : -1;
      panels[i].hidden = i !== current;
    });
    moveIndicator();
  }
  function select(key, { focus = false } = {}) {
    const index = indexIn(tabs, key);
    if (index < 0) return;
    if (focus) tabs[index].focus();
    if (index === current) return;
    current = index;
    render();
    animate(panels[index], [{ opacity: 0 }, { opacity: 1 }], { duration: 'fast' });
    onChange?.(valueOf(tabs[index]), index);
  }

  list.addEventListener('click', (event) => {
    const index = tabs.findIndex((tab) => tab.contains(event.target));
    if (index >= 0) select(index);
  }, { signal });

  list.addEventListener('keydown', (event) => {
    const rtl = getComputedStyle(list).direction === 'rtl';
    const last = tabs.length - 1;
    const next = current === last ? 0 : current + 1;
    const previous = current === 0 ? last : current - 1;
    const target = {
      ArrowRight: rtl ? previous : next,
      ArrowLeft: rtl ? next : previous,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target, { focus: true });
  }, { signal });

  render();
  // Turn the transition on only after the first position is painted.
  requestAnimationFrame(() => requestAnimationFrame(() => list.setAttribute('data-ready', '')));
  const resize = new ResizeObserver(moveIndicator);
  tabs.forEach((tab) => resize.observe(tab));

  return {
    select,
    destroy() { ac.abort(); resize.disconnect(); list.removeAttribute('data-ready'); },
  };
}, (root) => {
  const { list, tabs, panels } = partsOf(root);
  const [tab, panel] = root.shadowRoot ? ['reply-tab', 'reply-tab-panel'] : ['.reply-tabs__tab', '.reply-tabs__panel'];
  if (!list) return '.reply-tabs__list';
  if (!tabs.length) return tab;
  return panels.length < tabs.length ? `${panel} for every tab` : undefined;
});
