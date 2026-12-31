/** Goes to the link's target. Both pages build content in JavaScript, so the
    target is missing or in the wrong place when the browser first looks. */
export function arrive() {
  if (!location.hash) return;
  // Fonts change the heights above the target, so wait for those too.
  document.fonts.ready.then(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  });
}
