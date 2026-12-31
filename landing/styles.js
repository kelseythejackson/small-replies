/** Waits until the page's CSS is there. Both pages read tokens from it while they build
    content, and Safari may run their script first. */
export function stylesReady() {
  const root = document.documentElement;
  const isReady = () => getComputedStyle(root).getPropertyValue('--reply-ease-out').trim() !== '';
  if (isReady()) return Promise.resolve();
  return new Promise((resolve) => {
    const check = () => { if (isReady()) finish(); };
    const finish = () => {
      document.removeEventListener('load', check, true);
      resolve();
    };
    document.addEventListener('load', check, true); // each stylesheet, as it arrives
    // Whatever failed to load, the page still has to work.
    if (document.readyState === 'complete') finish();
    else addEventListener('load', finish, { once: true });
  });
}
