import { createTooltip } from '../interactions/tooltip/tooltip.js';
import { duration, easing, prefersReducedMotion } from '../shared/motion.js';

const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const isNight = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);

/** Night switch. Follows the system until it is used, then remembers the choice. */
export function setupNight(button) {
  const show = () => button.setAttribute('aria-pressed', String(isNight()));
  show();
  createTooltip(button, { text: 'Turns the lights down, or back up', placement: 'bottom' });
  system.addEventListener('change', show);

  button.addEventListener('click', async () => {
    button.classList.add('night--ready');
    const theme = isNight() ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = theme; show(); };
    try { localStorage.setItem('reply-theme', theme); } catch { /* private mode: lasts for this page */ }

    if (!document.startViewTransition || prefersReducedMotion()) return apply();
    const box = button.getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    try {
      await document.startViewTransition(apply).ready;
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: duration('slower'), easing: easing('in-out'), pseudoElement: '::view-transition-new(root)' },
      );
    } catch { /* skipped, for example in a hidden tab: the colors still change */ }
  });
}
