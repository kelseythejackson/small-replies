/** The opening tag of an element, to name it in a message. */
const tagOf = (el) => el.cloneNode(false).outerHTML.replace(/<\/[^>]*>$/, '').slice(0, 200);

/** For once(): the first of these parts that root does not contain. */
export const lacks = (...selectors) => (root) => selectors.find((selector) => !root.querySelector(selector));

/**
 * Wraps a create*() function so each element has at most one live instance.
 * Calling it again on the same element replaces the first instance, so the
 * newest options win and no listener is attached twice.
 * create.has(element) tells whether the element is already set up, and
 * create.get(element) returns its live instance.
 *
 * `missing(element)` returns the selector of a part the markup lacks, if any.
 * create() then throws an error that names it; create.problem(element) only tells.
 */
export function once(setup, missing = () => undefined) {
  const live = new WeakMap(); // element -> instance
  function problem(element) {
    const call = `${setup.name || 'create'}()`;
    if (element?.nodeType !== Node.ELEMENT_NODE) {
      return `${call} needs an element, but got ${typeof element === 'string' ? `the text "${element}"` : element}. Check the selector, and that the element is on the page by then.`;
    }
    const part = missing(element);
    return part && `${call} found no ${part} in ${tagOf(element)}. Check the class names against the README.`;
  }
  function create(element, options) {
    const wrong = problem(element);
    if (wrong) throw new Error(wrong);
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
  create.problem = problem;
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
