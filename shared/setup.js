/**
 * Wraps a create*() function so each element has at most one live instance.
 * Calling it again on the same element replaces the first instance, so the
 * newest options win and no listener is attached twice.
 * create.has(element) tells whether the element is already set up.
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
  return create;
}
