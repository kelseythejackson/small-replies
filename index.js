import { createTooltip } from './interactions/tooltip/tooltip.js';
import { createCopyButton } from './interactions/copy-button/copy-button.js';
import { createTabs } from './interactions/tabs/tabs.js';
import { createAccordion } from './interactions/accordion/accordion.js';
import { createCheckboxGroup } from './interactions/checkbox-group/checkbox-group.js';
import { createValidatedForm } from './interactions/validated-form/validated-form.js';
import { createCharacterCounter } from './interactions/character-counter/character-counter.js';

export { createLoadingButton } from './interactions/loading-button/loading-button.js';
export { createSkeleton } from './interactions/skeleton/skeleton.js';
export { createToaster } from './interactions/toast/toast.js';
export { createMenu } from './interactions/menu/menu.js';
export { createPullToRefresh } from './interactions/pull-to-refresh/pull-to-refresh.js';
export { createToggle } from './interactions/toggle/toggle.js';
export { createLikeButton } from './interactions/like-button/like-button.js';
export { createProgressBar } from './interactions/progress-bar/progress-bar.js';
export { createDialog } from './interactions/dialog/dialog.js';
export { createAnimatedList } from './interactions/animated-list/animated-list.js';
export { createAnimatedNumber } from './interactions/animated-number/animated-number.js';
export { announce } from './shared/a11y.js';
export { configure } from './shared/messages.js';
export { animate, duration, easing, prefersReducedMotion } from './shared/motion.js';
export { createTooltip, createCopyButton, createTabs, createAccordion, createCheckboxGroup, createValidatedForm, createCharacterCounter };

/** Interactions that need no callbacks, so HTML attributes are enough. */
const auto = {
  tooltip: createTooltip,
  'copy-button': createCopyButton,
  tabs: createTabs,
  accordion: createAccordion,
  'checkbox-group': createCheckboxGroup,
  'validated-form': createValidatedForm,
  'character-counter': createCharacterCounter,
};

/**
 * Sets up every [data-reply="name"] element inside root, except those a create*()
 * call has already set up. Safe to call again after adding elements.
 * Returns a function that removes everything it added.
 */
export function init(root = document) {
  const made = [...root.querySelectorAll('[data-reply]')]
    .filter((el) => auto[el.dataset.reply] && !auto[el.dataset.reply].has(el))
    .map((el) => auto[el.dataset.reply](el));
  return () => made.forEach((instance) => instance.destroy());
}
