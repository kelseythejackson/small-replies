import { createTooltip } from './interactions/tooltip/tooltip.js';
import { createCopyButton } from './interactions/copy-button/copy-button.js';
import { createTabs } from './interactions/tabs/tabs.js';
import { createAccordion } from './interactions/accordion/accordion.js';
import { createCheckboxGroup } from './interactions/checkbox-group/checkbox-group.js';
import { createValidatedForm } from './interactions/validated-form/validated-form.js';
import { createCharacterCounter } from './interactions/character-counter/character-counter.js';
import { createSegmentedControl } from './interactions/segmented-control/segmented-control.js';
import { createNotificationBadge } from './interactions/notification-badge/notification-badge.js';
import { createConnectionStatus } from './interactions/connection-status/connection-status.js';
import { createReorderableList } from './interactions/reorderable-list/reorderable-list.js';
import { createFileUpload } from './interactions/file-upload/file-upload.js';
import { createPasswordField } from './interactions/password-field/password-field.js';

export { createLoadingButton } from './interactions/loading-button/loading-button.js';
export { createSkeleton } from './interactions/skeleton/skeleton.js';
export { createToaster } from './interactions/toast/toast.js';
export { createMenu } from './interactions/menu/menu.js';
export { createPullToRefresh } from './interactions/pull-to-refresh/pull-to-refresh.js';
export { createAutosaveStatus } from './interactions/autosave-status/autosave-status.js';
export { createToggle } from './interactions/toggle/toggle.js';
export { createLikeButton } from './interactions/like-button/like-button.js';
export { createProgressBar } from './interactions/progress-bar/progress-bar.js';
export { createDialog } from './interactions/dialog/dialog.js';
export { createAnimatedList } from './interactions/animated-list/animated-list.js';
export { createAnimatedNumber } from './interactions/animated-number/animated-number.js';
export { announce } from './shared/a11y.js';
export { configure } from './shared/messages.js';
export { animate, duration, easing, prefersReducedMotion } from './shared/motion.js';
export { createTooltip, createCopyButton, createTabs, createAccordion, createCheckboxGroup, createValidatedForm, createCharacterCounter, createPasswordField, createReorderableList, createFileUpload, createSegmentedControl, createNotificationBadge, createConnectionStatus };

/** Interactions that need no callbacks, so HTML attributes are enough. */
const auto = {
  tooltip: createTooltip,
  'copy-button': createCopyButton,
  tabs: createTabs,
  accordion: createAccordion,
  'checkbox-group': createCheckboxGroup,
  'validated-form': createValidatedForm,
  'character-counter': createCharacterCounter,
  'password-field': createPasswordField,
  'segmented-control': createSegmentedControl,
  'reorderable-list': createReorderableList,
  'notification-badge': createNotificationBadge,
  'connection-status': createConnectionStatus,
};

/** These need a call from your code. */
const manual = {
  'loading-button': 'createLoadingButton',
  'like-button': 'createLikeButton',
  menu: 'createMenu',
  toggle: 'createToggle',
  toast: 'createToaster',
  'progress-bar': 'createProgressBar',
  skeleton: 'createSkeleton',
  'pull-to-refresh': 'createPullToRefresh',
  'autosave-status': 'createAutosaveStatus', 'file-upload': 'createFileUpload',
  dialog: 'createDialog',
  'animated-list': 'createAnimatedList',
  'animated-number': 'createAnimatedNumber',
};

const warned = new WeakSet();
/** Once per element, as init() may run again after every change to the page. */
function warn(el, message) {
  if (!warned.has(el)) console.warn(message, el);
  warned.add(el);
}

/** The create function for an element, or undefined after a warning. */
function setupFor(el) {
  const name = el.dataset.reply;
  if (Object.hasOwn(auto, name)) {
    const problem = auto[name].problem(el);
    if (!problem) return auto[name];
    warn(el, problem);
  } else if (Object.hasOwn(manual, name)) {
    warn(el, `init() does not set up data-reply="${name}". Call ${manual[name]}() instead.`);
  } else {
    warn(el, `init() does not know data-reply="${name}". Use one of: ${Object.keys(auto).join(', ')}.`);
  }
  return undefined;
}

/**
 * Sets up every [data-reply="name"] element inside root, except those a create*()
 * call has already set up. Safe to call again after adding elements. An element it
 * cannot set up gets a warning in the console, and the rest goes on.
 * Returns a function that removes everything it added.
 */
export function init(root = document) {
  const made = [];
  root.querySelectorAll('[data-reply]').forEach((el) => {
    const create = setupFor(el);
    if (create && !create.has(el)) made.push(create(el));
  });
  return () => made.forEach((instance) => instance.destroy());
}
