/**
 * Wraps a create*() function so each element has at most one live instance.
 * Calling it again on the same element replaces the first instance, so the
 * newest options win and no listener is attached twice.
 * create.has(element) tells whether the element is already set up, and
 * create.get(element) returns its live instance.
 */
export function once(setup) {
  const live = new WeakMap(); // element -> instance
  function create(element, options) {
    live.get(element)?.destroy();
    const made = setup(element, options);
    const instance = {
      ...made,
      destroy() {
        if (live.get(element) !== instance) return; // already destroyed or replaced
        live.delete(element);
        made.destroy();
      },
    };
    live.set(element, instance);
    return instance;
  }
  create.has = (element) => live.has(element);
  create.get = (element) => live.get(element);
  return create;
}

/**
 * Finds the parts of root, without those of another instance nested in one of its
 * `container` elements. By default the parts are the containers.
 */
export function ownParts(root, selector, container = selector) {
  return [...root.querySelectorAll(selector)].filter((el) => {
    const outer = el.parentElement.closest(container);
    return outer === root || !root.contains(outer);
  });
}

/** What callbacks call a tab or section: its data-value, or its text. */
export const valueOf = (el) => el.dataset.value ?? el.textContent.trim();

/** Position of a tab or section, from its value or its position. -1 when there is none. */
export const indexIn = (elements, key) => (typeof key === 'number' ? (elements[key] ? key : -1) : elements.findIndex((el) => valueOf(el) === key));

/** Forms set up by createValidatedForm. They decide when their submit button is busy. */
export const managedForms = new WeakSet();
