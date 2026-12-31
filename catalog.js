/* One source for the READMEs (npm run docs) and the demo page, which runs every
   `html` + `js` example below exactly as written.
   vue, svelte: whole components that call the same create*() functions, shown in the demo and READMEs
   options: [name, type, default, what it does, HTML attribute]
   returns: [method, what it does]; every create*() also returns destroy()
   props:   [name, type, default, what it does], for React only
   uses:    the interactions a recipe is made of. A recipe has no code of its own, so it has
            `imports` for its example and `notes` instead of create, react and options */
export const categories = [
  { id: 'actions', title: 'Actions', intro: 'Do something, and see that it happened.' },
  { id: 'inputs', title: 'Inputs', intro: 'Enter or choose something, and correct it easily.' },
  { id: 'status', title: 'Status', intro: 'Know what the app is doing, and how it went.' },
  { id: 'reveal', title: 'Reveal', intro: 'See more without leaving your place.' },
  { id: 'content-changes', title: 'Content changes', intro: 'Notice what’s different, and where it went.' },
];

export const catalog = [
  {
    category: 'actions', id: 'button', title: 'Button', css: ['button'], react: 'Button.jsx',
    purpose: 'Confirms a button is clickable and that the press registered.',
    use: 'Every button.',
    trigger: 'Hover, pointer down, Space',
    timing: [['Press', 'instant', 'out'], ['Release', 'base', 'spring'], ['Hover color', 'fast', 'out']],
    html: `<button type="button" class="reply-button">Save changes</button>
<button type="button" class="reply-button reply-button--quiet">Cancel</button>`,
    jsx: `<Button onClick={save}>Save changes</Button>
<Button quiet onClick={cancel}>Cancel</Button>`,
    jsxImport: 'Button',
    vue: `<script setup>
const save = () => console.log('Saved');
const cancel = () => console.log('Canceled');
</script>

<template>
  <button type="button" class="reply-button" @click="save">Save changes</button>
  <button type="button" class="reply-button reply-button--quiet" @click="cancel">Cancel</button>
</template>`,
    svelte: `<script>
  const save = () => console.log('Saved');
  const cancel = () => console.log('Canceled');
</script>

<button type="button" class="reply-button" onclick={save}>Save changes</button>
<button type="button" class="reply-button reply-button--quiet" onclick={cancel}>Cancel</button>`,
    props: [
      ['quiet', 'boolean', 'false', 'The outlined style, for secondary actions.'],
    ],
    a11y: ['Native `<button>`, so Enter and Space already work.', '44px minimum height for touch.', 'Hover styles apply only to devices that hover, so they never stick after a tap.', 'Reduced motion: no scaling; the color change stays.'],
  },
  {
    category: 'actions', id: 'loading-button', title: 'Loading button', css: ['button', 'loading-button'], create: 'createLoadingButton', react: 'LoadingButton.jsx',
    purpose: 'Shows an action is running, then whether it worked, in the place people are already looking.',
    use: 'Actions that take roughly 0.3 to 10 seconds. For longer ones, use a progress bar.',
    trigger: 'Click',
    timing: [['Label and icon swap', 'fast', 'out'], ['Wait before spinner', '150ms', ''], ['Spinner turn', 'loop', 'linear'], ['Error shake', 'slow', 'in-out']],
    html: `<button type="button" class="reply-button reply-loading-button" id="publish">
  <span class="reply-loading-button__label">Publish post</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>`,
    js: `createLoadingButton(document.querySelector('#publish'), {
  // Return a promise. If it rejects, the error state shows.
  action: () => new Promise((resolve) => setTimeout(resolve, 1200)),
  messages: { loading: 'Publishing', success: 'Post published' },
});`,
    jsx: `<LoadingButton action={() => publish(post)} messages={{ success: 'Post published' }}>
  Publish post
</LoadingButton>`,
    jsxImport: 'LoadingButton',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createLoadingButton } from 'small-replies';

// Return a promise. If it rejects, the error state shows.
const publish = () => new Promise((resolve) => setTimeout(resolve, 1200));

const button = ref(null);
let loading;
onMounted(() => {
  loading = createLoadingButton(button.value, {
    action: publish,
    messages: { loading: 'Publishing', success: 'Post published' },
  });
});
onBeforeUnmount(() => loading.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-button reply-loading-button">
    <span class="reply-loading-button__label">Publish post</span>
    <span class="reply-loading-button__status" aria-hidden="true"></span>
  </button>
</template>`,
    svelte: `<script>
  import { createLoadingButton } from 'small-replies';

  // Return a promise. If it rejects, the error state shows.
  const publish = () => new Promise((resolve) => setTimeout(resolve, 1200));

  const loadingButton = (el) => createLoadingButton(el, {
    action: publish,
    messages: { loading: 'Publishing', success: 'Post published' },
  }).destroy;
</script>

<button {@attach loadingButton} type="button" class="reply-button reply-loading-button">
  <span class="reply-loading-button__label">Publish post</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>`,
    options: [
      ['action', '(event) => Promise', 'does nothing', 'The work to run. If it rejects, the error state shows. Leave it out on the submit button of a validated form, where `onSubmit` does this.'],
      ['onError', '(error) => void', 'logs to the console', 'Runs when the promise rejects, for your own logging.'],
      ['messages', '{ loading, success, error }', '"Loading", "Done", "That didn’t work. Try again."', 'Announced to screen readers. `error` is also shown after the button. Set one to `\'\'` to skip it.'],
      ['delay', 'number', '150', 'How long the label stays before the spinner appears, in ms. Faster actions go straight to the result.'],
      ['minDuration', 'number', '400', 'Shortest time the spinner shows once it has appeared, in ms, so it never flashes.'],
      ['resetAfter', 'number', '1600', 'How long the success or error icon stays, in ms.'],
    ],
    returns: [
      ['run()', 'Starts the action, as a click does.'],
      ['track(promise)', 'Shows loading until your promise settles, then the result. Resolve to `{ state, message }` to choose `success`, `error` or `idle`.'],
    ],
    a11y: ['Uses `aria-disabled`, not `disabled`, so keyboard focus is not lost while loading.', 'Announces loading, success and error. Write specific `messages`.', 'A failed action also shows a message after the button. It stays until the next try; set it with `messages.error`.', 'The button keeps its name while the label is hidden.', 'Reduced motion: the spinner pulses instead of turning, and there is no shake.'],
  },
  {
    category: 'actions', id: 'copy-button', title: 'Copy button', css: ['button', 'copy-button'], create: 'createCopyButton', auto: 'copy-button', react: 'CopyButton.jsx',
    purpose: 'Confirms that something invisible, the clipboard, has changed.',
    use: 'Code, links, keys and IDs.',
    trigger: 'Click',
    timing: [['Label swap', 'base', 'out'], ['Icon pop', 'base', 'spring'], ['Resets after', '2000ms', '']],
    html: `<button type="button" class="reply-button reply-button--quiet reply-copy-button" id="copy-link"
  data-reply="copy-button" data-reply-copy="https://example.com/invite/8f3k">
  <span class="reply-copy-button__icon" aria-hidden="true"></span>
  <span class="reply-copy-button__labels">
    <span class="reply-copy-button__idle">Copy link</span>
    <span class="reply-copy-button__done">Copied</span>
  </span>
</button>`,
    js: `createCopyButton(document.querySelector('#copy-link'));`,
    jsx: `<CopyButton text={inviteUrl} label="Copy link" />`,
    jsxImport: 'CopyButton',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCopyButton } from 'small-replies';

const inviteUrl = 'https://example.com/invite/8f3k';
const button = ref(null);
let copy;
onMounted(() => {
  copy = createCopyButton(button.value, { text: inviteUrl });
});
onBeforeUnmount(() => copy.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-button reply-button--quiet reply-copy-button">
    <span class="reply-copy-button__icon" aria-hidden="true"></span>
    <span class="reply-copy-button__labels">
      <span class="reply-copy-button__idle">Copy link</span>
      <span class="reply-copy-button__done">Copied</span>
    </span>
  </button>
</template>`,
    svelte: `<script>
  import { createCopyButton } from 'small-replies';

  const inviteUrl = 'https://example.com/invite/8f3k';
</script>

<button {@attach (el) => createCopyButton(el, { text: inviteUrl }).destroy} type="button" class="reply-button reply-button--quiet reply-copy-button">
  <span class="reply-copy-button__icon" aria-hidden="true"></span>
  <span class="reply-copy-button__labels">
    <span class="reply-copy-button__idle">Copy link</span>
    <span class="reply-copy-button__done">Copied</span>
  </span>
</button>`,
    options: [
      ['text', 'string', '–', 'The text to copy.', 'data-reply-copy'],
      ['resetAfter', 'number', '2000', 'How long "Copied" stays, in ms.'],
      ['messages', '{ copied, error }', '"Copied to clipboard", "Couldn’t copy that. Try again, or copy it by hand."', '`copied` is announced. `error` is shown and announced when the browser blocks copying.'],
    ],
    returns: [
      ['copy()', 'Copies, as a click does.'],
    ],
    props: [
      ['label', 'string', '"Copy"', 'The button text.'],
      ['copiedLabel', 'string', '"Copied"', 'The button text after copying.'],
    ],
    optionsNote: 'To copy the text of another element, leave out `text` and set `data-reply-copy-from` to its selector. It is read at the moment of the click.',
    a11y: ['Announces "Copied to clipboard". If the browser blocks it, a message beside the button says what to do and stays until the next try. If the text is not on the page, set your own `messages.error`.', 'The label changes as well as the icon, so color is not the only signal.', 'Reduced motion: the labels cross-fade in place.'],
  },
  {
    category: 'actions', id: 'like-button', title: 'Like button', css: ['like-button'], create: 'createLikeButton', react: 'LikeButton.jsx',
    purpose: 'Gives a small reward for a positive action.',
    use: 'Likes, favorites and bookmarks. Undoing is deliberately quiet.',
    trigger: 'Click, Enter, Space',
    timing: [['Heart pop', 'slower', 'spring'], ['Burst', 'slower', 'out'], ['Fill', 'fast', 'out']],
    html: `<button type="button" class="reply-like-button" id="like" aria-pressed="false" data-reply-count="128">
  <span class="reply-like-button__heart" aria-hidden="true">
    <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z"/></svg>
  </span>
  Like <span class="reply-like-button__count">128</span>
</button>`,
    js: `createLikeButton(document.querySelector('#like'), {
  // Updates at once, and goes back if this rejects.
  onChange: (liked) => new Promise((resolve) => setTimeout(resolve, 400)),
});`,
    jsx: `<LikeButton count={post.likes} defaultLiked={post.liked} onChange={(liked) => saveLike(post.id, liked)} />`,
    jsxImport: 'LikeButton',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createLikeButton } from 'small-replies';

// Updates at once, and goes back if this rejects.
const saveLike = (liked) => new Promise((resolve) => setTimeout(resolve, 400));

const button = ref(null);
let like;
onMounted(() => {
  like = createLikeButton(button.value, { onChange: saveLike });
});
onBeforeUnmount(() => like.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-like-button" aria-pressed="false" data-reply-count="128">
    <span class="reply-like-button__heart" aria-hidden="true">
      <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z"/></svg>
    </span>
    Like <span class="reply-like-button__count">128</span>
  </button>
</template>`,
    svelte: `<script>
  import { createLikeButton } from 'small-replies';

  // Updates at once, and goes back if this rejects.
  const saveLike = (liked) => new Promise((resolve) => setTimeout(resolve, 400));
</script>

<button {@attach (el) => createLikeButton(el, { onChange: saveLike }).destroy} type="button" class="reply-like-button" aria-pressed="false" data-reply-count="128">
  <span class="reply-like-button__heart" aria-hidden="true">
    <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z"/></svg>
  </span>
  Like <span class="reply-like-button__count">128</span>
</button>`,
    options: [
      ['onChange', '(liked) => Promise or void', '–', 'Saves the change. If it rejects, the button goes back.'],
      ['onError', '(error) => void', 'logs to the console', 'Runs when the promise rejects, for your own logging.'],
      ['messages', '{ error }', '"Couldn’t save that. Try again."', 'Shown and announced when saving fails.'],
    ],
    props: [
      ['count', 'number', '0', 'Starting count, including the person\'s own like.'],
      ['defaultLiked', 'boolean', 'false', 'Whether it starts liked.'],
      ['label', 'string', '"Like"', 'The button text.'],
    ],
    optionsNote: 'In HTML, set the starting count with `data-reply-count`, including the person\'s own like.',
    a11y: ['`aria-pressed` carries the state while the name stays "Like". Changing both would read as a double negative.', 'The heart fills as well as changing color.', 'A failed save shows a message beside the button and announces it. The message stays until the next press; set it with `messages.error`.', 'Reduced motion: the heart fills, with no pop or burst.'],
  },
  {
    category: 'actions', id: 'menu', title: 'Menu', css: ['button', 'menu'], create: 'createMenu', react: 'Menu.jsx',
    purpose: 'Grows out of its button, which shows what the actions belong to.',
    use: 'Three or more actions on one thing. For site navigation, use a list of links.',
    trigger: 'Click, Enter, Space, Up or Down arrow',
    timing: [['Open', 'fast', 'out'], ['Close', 'instant', 'in']],
    html: `<div class="reply-menu" id="file-menu">
  <button type="button" class="reply-button reply-button--quiet reply-menu__trigger">File actions</button>
  <div class="reply-menu__list">
    <button type="button" class="reply-menu__item" data-value="rename">Rename</button>
    <button type="button" class="reply-menu__item" data-value="duplicate">Duplicate</button>
    <button type="button" class="reply-menu__item" data-value="move">Move to folder</button>
  </div>
</div>`,
    js: `createMenu(document.querySelector('#file-menu'), {
  onSelect: (value) => console.log('Chose', value),
});`,
    jsx: `<Menu
  label="File actions"
  items={[{ value: 'rename', label: 'Rename' }, { value: 'move', label: 'Move to folder' }]}
  onSelect={(value) => run(value)}
/>`,
    jsxImport: 'Menu',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createMenu } from 'small-replies';

const run = (value) => console.log('Chose', value);
const root = ref(null);
let menu;
onMounted(() => {
  menu = createMenu(root.value, { onSelect: run });
});
onBeforeUnmount(() => menu.destroy());
</script>

<template>
  <div ref="root" class="reply-menu">
    <button type="button" class="reply-button reply-button--quiet reply-menu__trigger">File actions</button>
    <div class="reply-menu__list">
      <button type="button" class="reply-menu__item" data-value="rename">Rename</button>
      <button type="button" class="reply-menu__item" data-value="duplicate">Duplicate</button>
      <button type="button" class="reply-menu__item" data-value="move">Move to folder</button>
    </div>
  </div>
</template>`,
    svelte: `<script>
  import { createMenu } from 'small-replies';

  const run = (value) => console.log('Chose', value);
</script>

<div {@attach (el) => createMenu(el, { onSelect: run }).destroy} class="reply-menu">
  <button type="button" class="reply-button reply-button--quiet reply-menu__trigger">File actions</button>
  <div class="reply-menu__list">
    <button type="button" class="reply-menu__item" data-value="rename">Rename</button>
    <button type="button" class="reply-menu__item" data-value="duplicate">Duplicate</button>
    <button type="button" class="reply-menu__item" data-value="move">Move to folder</button>
  </div>
</div>`,
    options: [
      ['onSelect', '(value, item) => void', '–', 'Runs when an item is chosen. `value` is its `data-value`, or its text.'],
      ['align', '"start" or "end"', '"start"', 'Which edge of the button the list lines up with. Use `end` for a button at the right of a card or toolbar.', 'data-reply-align'],
    ],
    returns: [
      ['open(index)', 'Opens the menu and focuses an item, the first by default.'],
      ['close({ returnFocus })', 'Closes it. Focus goes back to the button unless `returnFocus` is `false`.'],
    ],
    props: [
      ['label', 'string', 'required', 'The button text.'],
      ['items', '{ value, label, disabled }[]', 'required', 'The actions, in order.'],
    ],
    a11y: ['Follows the ARIA menu button pattern; JavaScript adds the roles.', 'Arrow keys, Home, End and typing a letter move between items. Escape closes and returns focus to the button.', 'Stays on screen: it opens upward, or lines up with the other edge of its button, when there is no room. A long list scrolls. Nothing around it can clip it.', 'Reduced motion: fades without scaling.'],
  },

  {
    category: 'inputs', id: 'toggle', title: 'Toggle', css: ['toggle'], create: 'createToggle', react: 'Toggle.jsx',
    purpose: 'Shows a setting is on or off, and that it changed right away.',
    use: 'Settings that apply at once. If there is a Save button, use a checkbox.',
    trigger: 'Click, Space',
    timing: [['Thumb', 'base', 'spring'], ['Track color', 'base', 'out'], ['Press stretch', 'fast', 'out']],
    html: `<label class="reply-toggle-row">
  Email notifications
  <input type="checkbox" role="switch" class="reply-toggle" id="email-toggle" checked>
</label>
<label class="reply-toggle-row">
  Weekly digest (fails to save)
  <input type="checkbox" role="switch" class="reply-toggle" id="digest-toggle">
</label>`,
    js: `// Works with CSS alone. The script adds saving, with rollback on failure.
createToggle(document.querySelector('#email-toggle'), {
  onChange: (checked) => new Promise((resolve) => setTimeout(resolve, 600)),
});
createToggle(document.querySelector('#digest-toggle'), {
  onChange: () => new Promise((_, reject) => setTimeout(() => reject(new Error('Demo failure')), 900)),
  onError: () => {},
});`,
    jsx: `<Toggle defaultChecked onChange={(checked) => saveSetting({ email: checked })}>
  Email notifications
</Toggle>`,
    jsxImport: 'Toggle',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createToggle } from 'small-replies';

// Switches at once, and goes back with a message if this rejects.
const saveSetting = (checked) => new Promise((resolve) => setTimeout(resolve, 600));

const input = ref(null);
let toggle;
onMounted(() => {
  toggle = createToggle(input.value, { onChange: saveSetting });
});
onBeforeUnmount(() => toggle.destroy());
</script>

<template>
  <label class="reply-toggle-row">
    Email notifications
    <input ref="input" type="checkbox" role="switch" class="reply-toggle" checked>
  </label>
</template>`,
    svelte: `<script>
  import { createToggle } from 'small-replies';

  // Switches at once, and goes back with a message if this rejects.
  const saveSetting = (checked) => new Promise((resolve) => setTimeout(resolve, 600));
</script>

<label class="reply-toggle-row">
  Email notifications
  <input {@attach (el) => createToggle(el, { onChange: saveSetting }).destroy} type="checkbox" role="switch" class="reply-toggle" checked>
</label>`,
    options: [
      ['onChange', '(checked) => Promise or void', '–', 'Saves the change. If it rejects, the switch goes back.'],
      ['onError', '(error) => void', 'logs to the console', 'Runs when the promise rejects, for your own logging.'],
      ['messages', '{ error }', '"Couldn’t save that, so the setting is back to how it was."', 'Shown and announced when saving fails.'],
    ],
    props: [
      ['defaultChecked', 'boolean', 'false', 'Whether it starts on.'],
    ],
    a11y: ['A native checkbox with `role="switch"`: it works in forms, with labels and without JavaScript.', 'State shows in the thumb position, not just color, and is adapted for Windows high contrast.', 'A failed save shows a message under the row and announces it. The message stays until the next change; set it with `messages.error`.', 'Reduced motion: the thumb jumps and the color fades.'],
  },
  {
    category: 'inputs', id: 'checkbox-group', title: 'Checkbox group', css: ['checkbox-group'], create: 'createCheckboxGroup', auto: 'checkbox-group', react: 'CheckboxGroup.jsx',
    purpose: 'Draws the check, so the change is easy to notice in a long list.',
    use: 'Choosing any number of options. The script adds "select all".',
    trigger: 'Click, Space',
    timing: [['Check draw', 'base', 'out'], ['Uncheck', 'fast', 'in'], ['Fill', 'fast', 'out']],
    html: `<fieldset class="reply-checkbox-group" id="exports" data-reply="checkbox-group">
  <legend class="reply-label">Include in export</legend>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" data-reply-parent> Everything</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="comments" checked> Comments</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="files"> Files</label>
</fieldset>`,
    js: `createCheckboxGroup(document.querySelector('#exports'), {
  onChange: (values) => console.log(values),
});`,
    jsx: `<CheckboxGroup
  legend="Include in export" allLabel="Everything" name="include"
  options={[{ value: 'comments', label: 'Comments' }, { value: 'files', label: 'Files' }]}
  defaultValue={['comments']} onChange={setIncluded}
/>`,
    jsxImport: 'CheckboxGroup',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCheckboxGroup } from 'small-replies';

// Kept up to date by onChange. v-model would miss changes made by “Everything”.
const included = ref(['comments']);

const root = ref(null);
let group;
onMounted(() => {
  group = createCheckboxGroup(root.value, {
    onChange: (values) => { included.value = values; },
  });
});
onBeforeUnmount(() => group.destroy());
</script>

<template>
  <fieldset ref="root" class="reply-checkbox-group">
    <legend class="reply-label">Include in export</legend>
    <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" data-reply-parent> Everything</label>
    <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="comments" checked> Comments</label>
    <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="files"> Files</label>
  </fieldset>
</template>`,
    svelte: `<script>
  import { createCheckboxGroup } from 'small-replies';

  // Kept up to date by onChange. bind:group would miss changes made by “Everything”.
  let included = $state(['comments']);

  const checkboxGroup = (el) => createCheckboxGroup(el, {
    onChange: (values) => { included = values; },
  }).destroy;
</script>

<fieldset {@attach checkboxGroup} class="reply-checkbox-group">
  <legend class="reply-label">Include in export</legend>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" data-reply-parent> Everything</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="comments" checked> Comments</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="files"> Files</label>
</fieldset>`,
    options: [
      ['onChange', '(values) => void', '–', 'Runs on every change, with the `value` of each checked box.'],
    ],
    returns: [
      ['sync()', 'Updates "select all" after you change boxes from code.'],
    ],
    props: [
      ['legend', 'string', 'required', 'Names the group.'],
      ['options', '{ value, label }[]', 'required', 'The choices, in order.'],
      ['name', 'string', '–', 'Form field name for the choices.'],
      ['allLabel', 'string', '"Select all"', 'Label for the "select all" box.'],
      ['defaultValue', 'string[]', '[]', 'Values that start checked.'],
    ],
    optionsNote: 'Put `data-reply-parent` on the "select all" checkbox. It is optional: leave it out for a plain group.',
    a11y: ['Native checkboxes in a `fieldset` with a `legend`.', '"Select all" uses the real `indeterminate` state, which screen readers read as mixed.', 'The whole row is clickable.', 'Reduced motion: the check appears at once.'],
  },
  {
    category: 'inputs', id: 'validated-form', title: 'Validated form', css: ['button', 'loading-button', 'validated-form'], create: 'createValidatedForm', auto: 'validated-form', react: 'ValidatedForm.jsx',
    purpose: 'Points out a mistake once, and confirms the moment it is fixed.',
    use: 'Any form with rules.',
    trigger: 'Leaving a changed field; each keystroke once an error shows; submit',
    timing: [['Message opens', 'base', 'out'], ['Icon', 'base', 'spring'], ['Shake, first problem only', 'slow', 'in-out']],
    html: `<form id="signup" data-reply="validated-form">
  <div class="reply-field">
    <label class="reply-label" for="signup-email">Work email</label>
    <div class="reply-field__control">
      <input class="reply-input" id="signup-email" name="email" type="email" required autocomplete="email"
        data-reply-error="Enter an email address, like name@company.com.">
    </div>
    <div class="reply-field__error"><span></span></div>
  </div>
  <button type="submit" class="reply-button reply-loading-button">
    <span class="reply-loading-button__label">Create account</span>
    <span class="reply-loading-button__status" aria-hidden="true"></span>
  </button>
</form>`,
    js: `createValidatedForm(document.querySelector('#signup'), {
  validators: {
    // Runs after the browser's own rules pass. Return a message, or nothing.
    email: (value) => (value.endsWith('@example.com') ? 'That one’s just for examples. Use your own address.' : ''),
  },
  // The button shows loading until this finishes. If it rejects, the button says so.
  onSubmit: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 1200)); // your request
    if (data.get('email') === 'taken@company.com') {
      return { errors: { email: 'That email is already registered.' } }; // the server's answer, by input name
    }
  },
});`,
    jsx: `// signUp returns a promise. Resolve to { errors: { email: '…' } } to show a server error by the field.
<ValidatedForm onSubmit={(data) => signUp(data.get('email'))}>
  <Field label="Work email" name="email" type="email" required
    error="Enter an email address, like name@company.com." />
  <LoadingButton type="submit">Create account</LoadingButton>
</ValidatedForm>`,
    jsxImport: 'Field, LoadingButton, ValidatedForm',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createValidatedForm } from 'small-replies';

const form = ref(null);
let validated;
onMounted(() => {
  validated = createValidatedForm(form.value, {
    validators: {
      // Runs after the browser's own rules pass. Return a message, or nothing.
      email: (value) => (value.endsWith('@example.com') ? 'That one’s just for examples. Use your own address.' : ''),
    },
    // The button shows loading until this finishes. If it rejects, the button says so.
    onSubmit: async (data) => {
      await new Promise((resolve) => setTimeout(resolve, 1200)); // your request
      if (data.get('email') === 'taken@company.com') {
        return { errors: { email: 'That email is already registered.' } }; // the server's answer, by input name
      }
    },
  });
});
onBeforeUnmount(() => validated.destroy());
</script>

<template>
  <form ref="form">
    <div class="reply-field">
      <label class="reply-label" for="signup-email">Work email</label>
      <div class="reply-field__control">
        <input class="reply-input" id="signup-email" name="email" type="email" required autocomplete="email"
          data-reply-error="Enter an email address, like name@company.com.">
      </div>
      <div class="reply-field__error"><span></span></div>
    </div>
    <button type="submit" class="reply-button reply-loading-button">
      <span class="reply-loading-button__label">Create account</span>
      <span class="reply-loading-button__status" aria-hidden="true"></span>
    </button>
  </form>
</template>`,
    svelte: `<script>
  import { createValidatedForm } from 'small-replies';

  const validatedForm = (el) => createValidatedForm(el, {
    validators: {
      // Runs after the browser's own rules pass. Return a message, or nothing.
      email: (value) => (value.endsWith('@example.com') ? 'That one’s just for examples. Use your own address.' : ''),
    },
    // The button shows loading until this finishes. If it rejects, the button says so.
    onSubmit: async (data) => {
      await new Promise((resolve) => setTimeout(resolve, 1200)); // your request
      if (data.get('email') === 'taken@company.com') {
        return { errors: { email: 'That email is already registered.' } }; // the server's answer, by input name
      }
    },
  }).destroy;
</script>

<form {@attach validatedForm}>
  <div class="reply-field">
    <label class="reply-label" for="signup-email">Work email</label>
    <div class="reply-field__control">
      <input class="reply-input" id="signup-email" name="email" type="email" required autocomplete="email"
        data-reply-error="Enter an email address, like name@company.com.">
    </div>
    <div class="reply-field__error"><span></span></div>
  </div>
  <button type="submit" class="reply-button reply-loading-button">
    <span class="reply-loading-button__label">Create account</span>
    <span class="reply-loading-button__status" aria-hidden="true"></span>
  </button>
</form>`,
    options: [
      ['validators', '{ [name]: (value, form) => string }', '{}', 'Your own rules, by input name. Return a message, or nothing when the value is fine.'],
      ['onSubmit', '(data, form) => Promise or void', '–', 'Runs with the `FormData` when every field is valid, instead of the normal submit. Return a promise and further submits are ignored until it settles. Resolve to `{ errors: { [name]: message } }` to show server errors by their fields.'],
      ['onError', '(error) => void', 'logs to the console', 'Runs when that promise rejects, for your own logging.'],
      ['messages', '{ error }', 'the button\'s own message', 'Shown after the submit button when that promise rejects.'],
    ],
    returns: [
      ['validate()', 'Checks every field and returns `true` when all are valid.'],
    ],
    props: [
      ['fieldsKey', 'any', '–', 'On `ValidatedForm`: change it when fields are added or removed, so they are picked up.'],
      ['label', 'string', 'required', 'On `Field`: the field label.'],
      ['error', 'string', 'the browser\'s message', 'On `Field`: shown when a browser rule fails.'],
    ],
    optionsNote: 'Put `data-reply-error` on an input to replace the browser\'s own message for it.\n\nA submit button with the loading button markup shows loading, success and failure by itself. It needs no `action`, and one it has is ignored. Any other submit button gets only the failure message. An `errors` entry that matches no field shows after the button.',
    a11y: ['Errors are linked with `aria-describedby` and `aria-invalid`.', 'A failed submit moves focus to the first problem, which also reads its message.', 'Server errors do the same, unless focus has left the form. Then the message is only announced.', 'While saving, the form has `aria-busy`, and everything typed is kept.', 'Icon and text accompany the red border, so color is not the only signal.', 'Reduced motion: no shake, and the message fades in.', 'Client checks help people; the server still has to validate.'],
  },
  {
    category: 'inputs', id: 'character-counter', title: 'Character counter', css: ['character-counter'], create: 'createCharacterCounter', auto: 'character-counter', react: 'CharacterCounter.jsx',
    purpose: 'Shows how much room is left before people run out.',
    use: 'Bios, messages, and anything with a real limit.',
    trigger: 'Typing',
    timing: [['Ring', 'fast', 'out'], ['Color', 'fast', 'out'], ['Announce after pause', '1000ms', '']],
    html: `<div class="reply-character-counter" id="bio-counter" data-reply="character-counter" data-reply-max="60">
  <label class="reply-label" for="bio">Short bio</label>
  <textarea class="reply-input" id="bio" rows="2">Designer and part-time beekeeper.</textarea>
  <div class="reply-character-counter__status">
    <span class="reply-character-counter__text"></span>
    <svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>
    </svg>
  </div>
</div>`,
    js: `createCharacterCounter(document.querySelector('#bio-counter'));`,
    jsx: `<CharacterCounter label="Short bio" name="bio" max={60} />`,
    jsxImport: 'CharacterCounter',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCharacterCounter } from 'small-replies';

const bio = ref('Designer and part-time beekeeper.');
const root = ref(null);
let counter;
onMounted(() => {
  counter = createCharacterCounter(root.value, { max: 60 });
});
onBeforeUnmount(() => counter.destroy());
</script>

<template>
  <div ref="root" class="reply-character-counter">
    <label class="reply-label" for="bio">Short bio</label>
    <textarea v-model="bio" class="reply-input" id="bio" rows="2"></textarea>
    <div class="reply-character-counter__status">
      <span class="reply-character-counter__text"></span>
      <svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>
      </svg>
    </div>
  </div>
</template>`,
    svelte: `<script>
  import { createCharacterCounter } from 'small-replies';

  let bio = $state('Designer and part-time beekeeper.');
</script>

<div {@attach (el) => createCharacterCounter(el, { max: 60 }).destroy} class="reply-character-counter">
  <label class="reply-label" for="bio">Short bio</label>
  <textarea bind:value={bio} class="reply-input" id="bio" rows="2"></textarea>
  <div class="reply-character-counter__status">
    <span class="reply-character-counter__text"></span>
    <svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>
    </svg>
  </div>
</div>`,
    options: [
      ['max', 'number', '140', 'The limit. An emoji usually counts as one.', 'data-reply-max'],
      ['warnAt', 'number', '20', 'How many characters are left when the warning color and announcements start.'],
      ['messages', '{ limit, left, over, spokenLeft, spokenOver }', '"Up to 60 characters", "12 left", "3 over", "12 characters left", "3 characters over"', 'Functions that take the number and return the text. `limit` describes the field, `left` and `over` are shown, and the spoken ones are announced.'],
    ],
    returns: [
      ['update()', 'Recounts after you change the text from code.'],
    ],
    props: [
      ['label', 'string', 'required', 'The field label.'],
      ['rows', 'number', '3', 'Height of the text area.'],
    ],
    a11y: ['The limit is in the field\'s description, so it is read on focus.', 'The count is announced only near the limit and after a pause, not on every key.', 'Typing past the limit is allowed and marked `aria-invalid`, so pasted text is never cut off unnoticed.', 'Reduced motion: the ring steps instead of gliding.'],
  },

  {
    category: 'status', id: 'toast', title: 'Toast', css: ['toast'], create: 'createToaster', react: 'Toast.jsx',
    purpose: 'Reports the result of an action without interrupting.',
    use: 'Outcomes that happen away from where people are looking. Put form errors next to the field instead.',
    trigger: 'An action completes or fails',
    timing: [['Enter', 'base', 'out'], ['Exit', 'fast', 'in'], ['Time on screen', '5000ms', '']],
    html: `<button type="button" class="reply-button reply-button--quiet" id="toast-success">Success</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-error">Error</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-undo">With undo</button>`,
    js: `const toast = createToaster(); // one per app

document.querySelector('#toast-success').addEventListener('click', () => {
  toast.success('Invitation sent');
});
document.querySelector('#toast-error').addEventListener('click', () => {
  toast.error('Couldn’t send the invitation. Check your connection and try again.');
});
document.querySelector('#toast-undo').addEventListener('click', () => {
  toast.show({
    message: 'Project archived',
    action: { label: 'Undo', onClick: () => toast.success('Project restored') },
  });
});`,
    jsx: `// Once, near the root of the app:
<ToastProvider><App /></ToastProvider>

// Anywhere inside it:
const toast = useToast();
toast.success('Invitation sent');`,
    jsxImport: 'ToastProvider, useToast',
    vue: `<script setup>
import { onBeforeUnmount, onMounted } from 'vue';
import { createToaster } from 'small-replies';

// One per app: do this in your root component, and share it with provide().
let toast;
onMounted(() => { toast = createToaster(); });
onBeforeUnmount(() => toast.destroy());

const invite = () => toast.success('Invitation sent');
const fail = () => toast.error('Couldn’t send the invitation. Check your connection and try again.');
const archive = () => toast.show({
  message: 'Project archived',
  action: { label: 'Undo', onClick: () => toast.success('Project restored') },
});
</script>

<template>
  <button type="button" class="reply-button reply-button--quiet" @click="invite">Success</button>
  <button type="button" class="reply-button reply-button--quiet" @click="fail">Error</button>
  <button type="button" class="reply-button reply-button--quiet" @click="archive">With undo</button>
</template>`,
    svelte: `<script>
  import { onMount } from 'svelte';
  import { createToaster } from 'small-replies';

  // One per app: do this in your root component, and share it with setContext().
  let toast;
  onMount(() => {
    toast = createToaster();
    return toast.destroy;
  });

  const invite = () => toast.success('Invitation sent');
  const fail = () => toast.error('Couldn’t send the invitation. Check your connection and try again.');
  const archive = () => toast.show({
    message: 'Project archived',
    action: { label: 'Undo', onClick: () => toast.success('Project restored') },
  });
</script>

<button type="button" class="reply-button reply-button--quiet" onclick={invite}>Success</button>
<button type="button" class="reply-button reply-button--quiet" onclick={fail}>Error</button>
<button type="button" class="reply-button reply-button--quiet" onclick={archive}>With undo</button>`,
    options: [
      ['container', 'HTMLElement', 'document.body', 'Where the stack is added. Not available in React.'],
      ['max', 'number', '4', 'How many toasts show at once. To make room, the oldest timed toast leaves. If all are errors, have an action or are being read, the new one waits.'],
      ['messages', '{ label, dismiss }', '"Notifications", "Dismiss notification"', 'Names the region and the close button for screen readers.'],
    ],
    returns: [
      ['show({ message, type, duration, action, onEnd })', 'Shows a toast and returns `{ dismiss }`. `type` is `info`, `success` or `error`. `duration` is in ms: 5000 by default, or 0 (stays until dismissed) for errors and toasts with an action. `action` is `{ label, onClick }`. `onEnd({ actionUsed })` runs once, however the toast ends, also when the page closes: see [undo](../undo/README.md).'],
      ['success(message, options)', 'Shortcut for `show` with `type: \'success\'`.'],
      ['error(message, options)', 'Shortcut for `show` with `type: \'error\'`.'],
    ],
    a11y: ['Success is announced politely, errors immediately. Focus never moves to a toast.', 'Errors and toasts with an action stay until dismissed. The rest pause while hovered or focused.', 'While a modal `<dialog>` is open the stack moves inside it, so it stays visible and reachable.', 'Escape dismisses the focused toast, and focus goes to the next toast or back where it was.', 'Reduced motion: fades only.'],
  },
  {
    category: 'status', id: 'progress-bar', title: 'Progress bar', css: ['progress-bar'], create: 'createProgressBar', react: 'ProgressBar.jsx',
    purpose: 'Shows how far along a long task is.',
    use: 'Uploads, imports and anything over about 10 seconds.',
    trigger: 'Progress events',
    timing: [['Fill', 'slow', 'out'], ['Complete color', 'base', 'out'], ['Unknown length', 'loop × 1.75', 'in-out']],
    html: `<div class="reply-progress-bar" id="upload" role="progressbar" aria-label="Uploading photos">
  <span class="reply-progress-bar__fill"></span>
</div>
<button type="button" class="reply-button reply-button--quiet" id="upload-start">Upload</button>
<button type="button" class="reply-button reply-button--quiet" id="upload-unknown">Unknown length</button>`,
    js: `const progress = createProgressBar(document.querySelector('#upload'), {
  value: 35,
  messages: { complete: 'Photos uploaded' },
});

let ticking;
document.querySelector('#upload-start').addEventListener('click', () => {
  let value = 0;
  progress.set(value);
  clearInterval(ticking);
  ticking = setInterval(() => {
    value += 20;
    progress.set(value);
    if (value >= 100) clearInterval(ticking);
  }, 500);
});
document.querySelector('#upload-unknown').addEventListener('click', () => {
  clearInterval(ticking);
  progress.set(null);
});`,
    jsx: `<ProgressBar label="Uploading photos" value={percent} />
<ProgressBar label="Preparing" value={null} />`,
    jsxImport: 'ProgressBar',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createProgressBar } from 'small-replies';

const percent = ref(35); // null when the length is unknown
const root = ref(null);
let bar;
onMounted(() => {
  bar = createProgressBar(root.value, { value: percent.value, messages: { complete: 'Photos uploaded' } });
});
onBeforeUnmount(() => bar.destroy());
watch(percent, (value) => bar.set(value));
</script>

<template>
  <div ref="root" class="reply-progress-bar" role="progressbar" aria-label="Uploading photos">
    <span class="reply-progress-bar__fill"></span>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="percent = Math.min(100, percent + 20)">Add 20%</button>
  <button type="button" class="reply-button reply-button--quiet" @click="percent = null">Unknown length</button>
</template>`,
    svelte: `<script>
  import { untrack } from 'svelte';
  import { createProgressBar } from 'small-replies';

  let percent = $state(35); // null when the length is unknown

  function progressBar(el) {
    // untrack: a new value should move this bar, not set it up again.
    const bar = createProgressBar(el, { value: untrack(() => percent), messages: { complete: 'Photos uploaded' } });
    $effect(() => bar.set(percent));
    return bar.destroy;
  }
</script>

<div {@attach progressBar} class="reply-progress-bar" role="progressbar" aria-label="Uploading photos">
  <span class="reply-progress-bar__fill"></span>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { percent = Math.min(100, percent + 20); }}>Add 20%</button>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { percent = null; }}>Unknown length</button>`,
    options: [
      ['value', 'number or null', '0', 'Starting value, 0 to 100. `null` means the length is unknown.'],
      ['messages', '{ complete }', '"Done"', 'Announced at 100. Set it to `\'\'` to skip it.'],
    ],
    returns: [
      ['set(value)', 'Moves to a value from 0 to 100, or `null` for unknown.'],
    ],
    props: [
      ['label', 'string', 'required', 'Names the bar for screen readers.'],
    ],
    a11y: ['`role="progressbar"` with a name and a current value. The value is removed when the length is unknown.', 'Completion is announced once.', 'Reduced motion: the bar steps, and the unknown state pulses.'],
  },
  {
    category: 'status', id: 'skeleton', title: 'Skeleton', css: ['skeleton'], create: 'createSkeleton', react: 'Skeleton.jsx',
    purpose: 'Holds the layout while content loads, so nothing jumps when it arrives.',
    use: 'Content whose shape you know. Loads faster than `delay` never show it.',
    trigger: 'Data request starts and ends',
    timing: [['Content fade in', 'base', 'out'], ['Wait before showing', '200ms', ''], ['Shimmer', 'loop × 2', 'linear']],
    html: `<div id="profile">
  <div class="reply-skeleton__placeholder" aria-hidden="true">
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line reply-skeleton__line--short"></div>
  </div>
  <div class="reply-skeleton__content" hidden>
    <p>You closed 12 tasks this week. The last 3 are holding out for Friday.</p>
  </div>
</div>
<button type="button" class="reply-button reply-button--quiet" id="reload-profile">Load again</button>`,
    js: `const skeleton = createSkeleton(document.querySelector('#profile'));

function load() {
  skeleton.setLoading(true);
  setTimeout(() => skeleton.setLoading(false), 1800); // when your data arrives
}
document.querySelector('#reload-profile').addEventListener('click', load);
load();`,
    jsx: `<Skeleton loading={isLoading} lines={3}>
  <p>{summary}</p>
</Skeleton>`,
    jsxImport: 'Skeleton',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createSkeleton } from 'small-replies';

const loading = ref(true);
const summary = ref('');
function load() {
  loading.value = true;
  setTimeout(() => { // when your data arrives
    summary.value = 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
    loading.value = false;
  }, 1800);
}

const root = ref(null);
let skeleton;
onMounted(() => {
  skeleton = createSkeleton(root.value);
  load();
});
onBeforeUnmount(() => skeleton.destroy());
watch(loading, (value) => skeleton.setLoading(value));
</script>

<template>
  <div ref="root">
    <div class="reply-skeleton__placeholder" aria-hidden="true">
      <div class="reply-skeleton__line"></div>
      <div class="reply-skeleton__line"></div>
      <div class="reply-skeleton__line reply-skeleton__line--short"></div>
    </div>
    <div class="reply-skeleton__content" hidden>
      <p>{{ summary }}</p>
    </div>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="load">Load again</button>
</template>`,
    svelte: `<script>
  import { onMount } from 'svelte';
  import { createSkeleton } from 'small-replies';

  let loading = $state(true);
  let summary = $state('');
  function load() {
    loading = true;
    setTimeout(() => { // when your data arrives
      summary = 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
      loading = false;
    }, 1800);
  }
  onMount(load);

  function skeleton(el) {
    const instance = createSkeleton(el);
    $effect(() => instance.setLoading(loading));
    return instance.destroy;
  }
</script>

<div {@attach skeleton}>
  <div class="reply-skeleton__placeholder" aria-hidden="true">
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line reply-skeleton__line--short"></div>
  </div>
  <div class="reply-skeleton__content" hidden>
    <p>{summary}</p>
  </div>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={load}>Load again</button>`,
    options: [
      ['loading', 'boolean', 'true', 'Whether to start with the placeholder.'],
      ['messages', '{ loaded }', '"Loaded"', 'Announced when content appears. Set it to `\'\'` to skip it.'],
      ['delay', 'number', '200', 'How long to wait before the shapes appear, in ms. Their space is held from the start.'],
      ['minDuration', 'number', '400', 'Shortest time the shapes show once they have appeared, in ms, so they never flash.'],
    ],
    returns: [
      ['setLoading(isLoading)', 'Shows the placeholder (`true`) or the content (`false`).'],
    ],
    props: [
      ['lines', 'number', '3', 'How many placeholder lines to draw.'],
    ],
    a11y: ['The container has `aria-busy`; the placeholder shapes are hidden from screen readers.', 'Announces once when content is ready. Pass `messages: { loaded: \'\' }` when several load together.', 'Reduced motion: the shapes stay still.'],
  },
  {
    category: 'status', id: 'pull-to-refresh', title: 'Pull to refresh', css: ['pull-to-refresh'], create: 'createPullToRefresh', react: 'PullToRefresh.jsx',
    purpose: 'Refreshes a feed with a gesture that follows the finger.',
    use: 'Touch-first feeds and inboxes, together with a refresh button.',
    trigger: 'Pull the list down past 64px from its top',
    timing: [['Settle', 'slow', 'out'], ['Spinner turn', 'loop', 'linear'], ['Result stays', '1000ms', ''], ['While pulling', '0ms', '']],
    html: `<div class="reply-pull-to-refresh" id="feed" role="region" aria-label="Messages" tabindex="0" style="height: 168px">
  <div class="reply-pull-to-refresh__indicator" aria-hidden="true"></div>
  <ul class="reply-pull-to-refresh__content reply-animated-list">
    <li>Design review moved to 3pm</li>
    <li>Invoice paid</li>
    <li>New comment on Homepage</li>
    <li>Build finished</li>
    <li>2 people joined your team</li>
  </ul>
</div>
<button type="button" class="reply-button reply-button--quiet" id="feed-refresh">Refresh</button>`,
    js: `const feed = createPullToRefresh(document.querySelector('#feed'), {
  mouse: true, // lets you try it without a touch screen
  onRefresh: () => new Promise((resolve) => setTimeout(resolve, 1400)),
});
document.querySelector('#feed-refresh').addEventListener('click', feed.refresh);`,
    jsx: `const controls = useRef(null);

<PullToRefresh label="Messages" controls={controls} onRefresh={fetchMessages} style={{ height: 320 }}>
  <MessageList />
</PullToRefresh>
<Button quiet onClick={() => controls.current.refresh()}>Refresh</Button>`,
    jsxImport: 'Button, PullToRefresh',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createPullToRefresh } from 'small-replies';

const messages = ref(['Design review moved to 3pm', 'Invoice paid', 'New comment on Homepage', 'Build finished']);
const fetchMessages = () => new Promise((resolve) => setTimeout(resolve, 1400)); // your request

const root = ref(null);
let feed;
onMounted(() => {
  feed = createPullToRefresh(root.value, { onRefresh: fetchMessages });
});
onBeforeUnmount(() => feed.destroy());
const refresh = () => feed.refresh();
</script>

<template>
  <div ref="root" class="reply-pull-to-refresh" role="region" aria-label="Messages" tabindex="0" style="height: 168px">
    <div class="reply-pull-to-refresh__indicator" aria-hidden="true"></div>
    <ul class="reply-pull-to-refresh__content reply-animated-list">
      <li v-for="message in messages" :key="message">{{ message }}</li>
    </ul>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="refresh">Refresh</button>
</template>`,
    svelte: `<script>
  import { createPullToRefresh } from 'small-replies';

  let messages = $state(['Design review moved to 3pm', 'Invoice paid', 'New comment on Homepage', 'Build finished']);
  const fetchMessages = () => new Promise((resolve) => setTimeout(resolve, 1400)); // your request

  let feed;
  function pullToRefresh(el) {
    feed = createPullToRefresh(el, { onRefresh: fetchMessages });
    return feed.destroy;
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard users need focus to scroll it) -->
<div {@attach pullToRefresh} class="reply-pull-to-refresh" role="region" aria-label="Messages" tabindex="0" style="height: 168px">
  <div class="reply-pull-to-refresh__indicator" aria-hidden="true"></div>
  <ul class="reply-pull-to-refresh__content reply-animated-list">
    {#each messages as message (message)}
      <li>{message}</li>
    {/each}
  </ul>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={() => feed.refresh()}>Refresh</button>`,
    options: [
      ['onRefresh', '() => Promise', 'does nothing', 'Fetches the new content. Resolve to `{ message }`, such as `3 new`, to show that instead of `messages.done`.'],
      ['onError', '(error) => void', 'logs to the console', 'Runs when the promise rejects, for your own logging.'],
      ['threshold', 'number', '64', 'How far the list must move before letting go refreshes it, in px. The list resists, so 64 takes about 100px of finger travel. It never moves more than 120.'],
      ['mouse', 'boolean', 'false', 'Also allows dragging with a mouse.'],
      ['messages', '{ loading, done, error }', '"Refreshing", "Updated", "Couldn’t refresh. Try again."', 'Announced to screen readers. `done` also shows above the list for a second, and `error` after the list. Set `done` to `\'\'` to skip it.'],
    ],
    returns: [
      ['refresh()', 'Refreshes. Call it from your visible refresh button.'],
    ],
    props: [
      ['label', 'string', 'required', 'Names the scroll area for screen readers.'],
      ['controls', 'ref', '–', 'Receives `{ refresh }`, for your refresh button.'],
    ],
    a11y: ['The gesture needs a visible button that does the same thing (WCAG 2.5.7).', 'Sideways swipes are left alone, so carousels inside the list still work.', 'Announces refreshing, then the result, and sets `aria-busy`.', 'A failed refresh also shows a message after the list. It stays until the next try; set it with `messages.error`.', 'The scroll area is focusable, so keyboard users can scroll it.', 'Reduced motion: still follows the finger, but snaps back instead of gliding.'],
  },

  {
    category: 'reveal', id: 'tabs', title: 'Tabs', css: ['tabs'], create: 'createTabs', auto: 'tabs', react: 'Tabs.jsx',
    purpose: 'The indicator slides, showing how the new view relates to the last one.',
    use: 'Two to six related views on one page. Use links when each view has its own URL.',
    trigger: 'Click, arrow keys',
    timing: [['Indicator slide', 'base', 'in-out'], ['Panel fade', 'fast', 'out']],
    html: `<div class="reply-tabs" id="plan-tabs" data-reply="tabs">
  <div class="reply-tabs__list" aria-label="Project">
    <button type="button" class="reply-tabs__tab" aria-selected="true">Overview</button>
    <button type="button" class="reply-tabs__tab">Activity</button>
    <button type="button" class="reply-tabs__tab">Team members</button>
    <span class="reply-tabs__indicator" aria-hidden="true"></span>
  </div>
  <div class="reply-tabs__panel">Due Friday. 4 of 6 milestones are done.</div>
  <div class="reply-tabs__panel" hidden>2 files were updated this morning.</div>
  <div class="reply-tabs__panel" hidden>3 editors, and 1 viewer with opinions.</div>
</div>`,
    js: `createTabs(document.querySelector('#plan-tabs'), {
  onChange: (value) => console.log('Tab', value),
});`,
    jsx: `<Tabs label="Project" items={[
  { id: 'overview', label: 'Overview', content: <Overview /> },
  { id: 'activity', label: 'Activity', content: <Activity /> },
]} />`,
    jsxImport: 'Tabs',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createTabs } from 'small-replies';

const track = (value) => console.log('Tab', value);
const root = ref(null);
let tabs;
onMounted(() => {
  tabs = createTabs(root.value, { onChange: track });
});
onBeforeUnmount(() => tabs.destroy());
</script>

<template>
  <div ref="root" class="reply-tabs">
    <div class="reply-tabs__list" role="tablist" aria-label="Project">
      <button type="button" role="tab" class="reply-tabs__tab" aria-selected="true">Overview</button>
      <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Activity</button>
      <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Team members</button>
      <span class="reply-tabs__indicator" aria-hidden="true"></span>
    </div>
    <div class="reply-tabs__panel">Due Friday. 4 of 6 milestones are done.</div>
    <div class="reply-tabs__panel" hidden>2 files were updated this morning.</div>
    <div class="reply-tabs__panel" hidden>3 editors, and 1 viewer with opinions.</div>
  </div>
</template>`,
    svelte: `<script>
  import { createTabs } from 'small-replies';

  const track = (value) => console.log('Tab', value);
</script>

<div {@attach (el) => createTabs(el, { onChange: track }).destroy} class="reply-tabs">
  <div class="reply-tabs__list" role="tablist" aria-label="Project">
    <button type="button" role="tab" class="reply-tabs__tab" aria-selected="true">Overview</button>
    <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Activity</button>
    <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Team members</button>
    <span class="reply-tabs__indicator" aria-hidden="true"></span>
  </div>
  <div class="reply-tabs__panel">Due Friday. 4 of 6 milestones are done.</div>
  <div class="reply-tabs__panel" hidden>2 files were updated this morning.</div>
  <div class="reply-tabs__panel" hidden>3 editors, and 1 viewer with opinions.</div>
</div>`,
    options: [
      ['onChange', '(value, index) => void', '–', 'Runs when another tab is selected. `value` is its `data-value`, or its text. In React, it is the `id`.'],
    ],
    returns: [
      ['select(tab, { focus })', 'Selects a tab, by its value or its position from 0. Set `focus: true` to move focus to it too.'],
    ],
    props: [
      ['items', '{ id, label, content }[]', 'required', 'The tabs, in order.'],
      ['label', 'string', '–', 'Names the tab list for screen readers.'],
    ],
    a11y: ['Follows the ARIA tabs pattern; JavaScript adds the roles.', 'Left and Right move and select, Home and End jump, Tab goes to the panel. Arrow keys flip in right-to-left layouts.', 'Reduced motion: the indicator jumps and the panel fades.'],
  },
  {
    category: 'reveal', id: 'accordion', title: 'Accordion', css: ['accordion'], create: 'createAccordion', auto: 'accordion', react: 'Accordion.jsx',
    purpose: 'Opens a section in place, so people keep their position on the page.',
    use: 'Secondary detail such as FAQs and advanced settings.',
    trigger: 'Click, Enter, Space',
    timing: [['Height', 'slow', 'out'], ['Content fade', 'base', 'out'], ['Chevron', 'base', 'out']],
    html: `<div class="reply-accordion" id="faq" data-reply="accordion" data-reply-single>
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="true">Can I change plans later?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="true">
      <div class="reply-accordion__content"><p>Yes. Changes apply from your next billing date.</p></div>
    </div>
  </div>
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="false">Who can see my projects?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="false">
      <div class="reply-accordion__content"><p>Only the people you invite, unless you share a public link.</p></div>
    </div>
  </div>
</div>`,
    js: `createAccordion(document.querySelector('#faq'), { single: true });`,
    jsx: `<Accordion single defaultOpen="plans" items={[
  { id: 'plans', title: 'Can I change plans later?', content: 'Yes.' },
  { id: 'privacy', title: 'Who can see my projects?', content: 'Only the people you invite, unless you share a public link.' },
]} />`,
    jsxImport: 'Accordion',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createAccordion } from 'small-replies';

const root = ref(null);
let accordion;
onMounted(() => {
  accordion = createAccordion(root.value, { single: true });
});
onBeforeUnmount(() => accordion.destroy());
</script>

<template>
  <div ref="root" class="reply-accordion">
    <div class="reply-accordion__item">
      <h4 class="reply-accordion__heading">
        <button type="button" class="reply-accordion__trigger" aria-expanded="true">Can I change plans later?</button>
      </h4>
      <div class="reply-accordion__panel" data-open="true">
        <div class="reply-accordion__content"><p>Yes. Changes apply from your next billing date.</p></div>
      </div>
    </div>
    <div class="reply-accordion__item">
      <h4 class="reply-accordion__heading">
        <button type="button" class="reply-accordion__trigger" aria-expanded="false">Who can see my projects?</button>
      </h4>
      <div class="reply-accordion__panel" data-open="false">
        <div class="reply-accordion__content"><p>Only the people you invite, unless you share a public link.</p></div>
      </div>
    </div>
  </div>
</template>`,
    svelte: `<script>
  import { createAccordion } from 'small-replies';
</script>

<div {@attach (el) => createAccordion(el, { single: true }).destroy} class="reply-accordion">
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="true">Can I change plans later?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="true">
      <div class="reply-accordion__content"><p>Yes. Changes apply from your next billing date.</p></div>
    </div>
  </div>
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="false">Who can see my projects?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="false">
      <div class="reply-accordion__content"><p>Only the people you invite, unless you share a public link.</p></div>
    </div>
  </div>
</div>`,
    options: [
      ['single', 'boolean', 'false', 'Opening one section closes the others.', 'data-reply-single'],
      ['onChange', '(value, open, index) => void', '–', 'Runs when a section opens or closes. `value` is the `data-value` of its button, or its text. In React, it is the `id`. Sections closed by `single` do not call it.'],
    ],
    returns: [
      ['toggle(section, open)', 'Opens or closes a section, by its value or its position from 0. Leave out `open` to switch it.'],
    ],
    props: [
      ['items', '{ id, title, content }[]', 'required', 'The sections, in order.'],
      ['defaultOpen', 'string', '–', 'The `id` of the section that starts open.'],
      ['headingLevel', 'number', '3', 'Heading level for the titles, to fit your page outline.'],
    ],
    a11y: ['Each trigger is a real button inside a heading, with `aria-expanded` and `aria-controls`. Choose the heading level that fits your page.', 'Closed panels are `inert`, so hidden links cannot be tabbed to.', 'Reduced motion: opens at once with a fade.'],
  },
  {
    category: 'reveal', id: 'tooltip', title: 'Tooltip', css: ['tooltip'], create: 'createTooltip', auto: 'tooltip', react: 'Tooltip.jsx',
    purpose: 'Adds a short explanation to a control.',
    use: 'Extra help only. Touch users may never see it, so nothing essential goes here.',
    trigger: 'Hover for 400ms, or keyboard focus at once',
    timing: [['Enter', 'fast', 'out'], ['Hover delay', '400ms', ''], ['Exit', '0ms', '']],
    html: `<button type="button" class="reply-button reply-button--quiet" id="export"
  data-reply="tooltip" data-reply-text="Downloads a CSV of the current view">
  Export
</button>`,
    js: `createTooltip(document.querySelector('#export'));`,
    jsx: `<Tooltip text="Downloads a CSV of the current view">
  <Button quiet>Export</Button>
</Tooltip>`,
    jsxNote: 'The child must be one element that accepts a `ref`, such as any button in this library. A `ref` of its own keeps working.',
    jsxImport: 'Button, Tooltip',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createTooltip } from 'small-replies';

const hint = 'Downloads a CSV of the current view';
const button = ref(null);
let tooltip;
onMounted(() => {
  tooltip = createTooltip(button.value, { text: hint });
});
onBeforeUnmount(() => tooltip.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-button reply-button--quiet">Export</button>
</template>`,
    svelte: `<script>
  import { createTooltip } from 'small-replies';

  const hint = 'Downloads a CSV of the current view';
</script>

<button {@attach (el) => createTooltip(el, { text: hint }).destroy} type="button" class="reply-button reply-button--quiet">Export</button>`,
    options: [
      ['text', 'string', '–', 'The explanation to show.', 'data-reply-text'],
      ['placement', '"top" or "bottom"', '"top"', 'Preferred side. It flips when there is no room.', 'data-reply-placement'],
      ['delay', 'number', '400', 'How long to hover before it opens, in ms. Keyboard focus opens it at once.'],
    ],
    returns: [
      ['show()', 'Opens it.'],
      ['hide()', 'Closes it.'],
    ],
    a11y: ['Linked with `aria-describedby`. The trigger still needs its own name, so give icon buttons an `aria-label`.', 'Opens on keyboard focus, closes with Escape, and stays open while the pointer is on it (WCAG 1.4.13).', 'Reduced motion: fades only.'],
  },

  {
    category: 'reveal', id: 'dialog', title: 'Dialog', css: ['button', 'dialog'], create: 'createDialog', react: 'Dialog.jsx',
    purpose: 'Asks for one answer before anything else can happen.',
    use: 'Actions that cannot be undone, and short tasks that need full attention. When it can be undone, skip the question and offer undo instead.',
    trigger: 'Click on the button that opens it',
    timing: [['Enter', 'base', 'out'], ['Exit', 'fast', 'in']],
    html: `<button type="button" class="reply-button reply-button--quiet" id="delete-project">Delete project</button>

<dialog class="reply-dialog" id="confirm-delete">
  <form method="dialog">
    <h2 class="reply-dialog__title">Delete this project?</h2>
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div class="reply-dialog__actions">
      <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
      <button type="submit" class="reply-button" value="delete">Delete project</button>
    </div>
  </form>
</dialog>`,
    js: `const dialog = createDialog(document.querySelector('#confirm-delete'), {
  onClose: (value) => { if (value === 'delete') console.log('Project deleted'); },
});
document.querySelector('#delete-project').addEventListener('click', () => dialog.open());`,
    jsx: `const [asking, setAsking] = useState(false);

<Button quiet onClick={() => setAsking(true)}>Delete project</Button>
<Dialog
  open={asking}
  title="Delete this project?"
  onClose={(value) => {
    setAsking(false);
    if (value === 'delete') deleteProject();
  }}
>
  <form method="dialog">
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div className="reply-dialog__actions">
      <Button type="submit" quiet>Keep it</Button>
      <Button type="submit" value="delete">Delete project</Button>
    </div>
  </form>
</Dialog>`,
    jsxImport: 'Button, Dialog',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createDialog } from 'small-replies';

const deleteProject = () => console.log('Project deleted');

const root = ref(null);
let dialog;
onMounted(() => {
  dialog = createDialog(root.value, {
    onClose: (value) => { if (value === 'delete') deleteProject(); },
  });
});
onBeforeUnmount(() => dialog.destroy());
const ask = () => dialog.open();
</script>

<template>
  <button type="button" class="reply-button reply-button--quiet" @click="ask">Delete project</button>

  <dialog ref="root" class="reply-dialog">
    <form method="dialog">
      <h2 class="reply-dialog__title">Delete this project?</h2>
      <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
      <div class="reply-dialog__actions">
        <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
        <button type="submit" class="reply-button" value="delete">Delete project</button>
      </div>
    </form>
  </dialog>
</template>`,
    svelte: `<script>
  import { createDialog } from 'small-replies';

  const deleteProject = () => console.log('Project deleted');

  let dialog;
  function confirmDelete(el) {
    dialog = createDialog(el, {
      onClose: (value) => { if (value === 'delete') deleteProject(); },
    });
    return dialog.destroy;
  }
</script>

<button type="button" class="reply-button reply-button--quiet" onclick={() => dialog.open()}>Delete project</button>

<dialog {@attach confirmDelete} class="reply-dialog">
  <form method="dialog">
    <h2 class="reply-dialog__title">Delete this project?</h2>
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div class="reply-dialog__actions">
      <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
      <button type="submit" class="reply-button" value="delete">Delete project</button>
    </div>
  </form>
</dialog>`,
    options: [
      ['onClose', '(value) => void', '–', 'Runs once, when the dialog is gone. `value` is the `value` of the button that closed it, or `\'\'` when it was dismissed.'],
      ['closeOnBackdrop', 'boolean', 'true', 'Whether a press outside the dialog closes it. Set it to `false` when people could lose what they typed.'],
    ],
    returns: [
      ['open()', 'Opens it as a modal. On its way out, it turns around.'],
      ['close(value)', 'Closes it with motion. The promise it returns resolves when the dialog is gone and focus is back.'],
    ],
    props: [
      ['open', 'boolean', 'false', 'Whether it shows. Your app owns this, so set it to `false` in `onClose`.'],
      ['title', 'ReactNode', '–', 'The heading, which also names the dialog. Without it, pass `aria-label`.'],
    ],
    a11y: ['Uses `<dialog>` and `showModal()`: focus stays inside, the page behind is inert, and focus returns to where it was.', '`.reply-dialog__title` names the dialog, unless it has its own `aria-label` or `aria-labelledby`.', 'Focus starts on the first button or field, so put the safe choice first. In plain HTML, `autofocus` picks another.', 'Escape always closes it. A press only counts as outside when it starts and ends there.', 'Toasts move inside while it is open. Escape on a toast dismisses only the toast.', 'Reduced motion: fades only.'],
  },
  {
    category: 'content-changes', id: 'animated-list', title: 'Animated list', css: ['animated-list'], create: 'createAnimatedList', react: 'useAnimatedList.jsx',
    purpose: 'Shows which item came or went, and where the others moved.',
    use: 'Tasks, carts, and lists people edit. Skip it for hundreds of items at once.',
    trigger: 'Item added, removed or reordered',
    timing: [['Enter', 'base', 'out'], ['Leave', 'fast', 'in'], ['Move', 'slow', 'out']],
    html: `<ul class="reply-animated-list" id="tasks" aria-label="Tasks">
  <li>Send the brief <button type="button" class="reply-toast__button" aria-label="Remove Send the brief">Remove</button></li>
  <li>Book the room <button type="button" class="reply-toast__button" aria-label="Remove Book the room">Remove</button></li>
</ul>
<button type="button" class="reply-button reply-button--quiet" id="add-task">Add task</button>`,
    js: `const tasks = document.querySelector('#tasks');
const list = createAnimatedList(tasks);

tasks.addEventListener('click', (event) => {
  if (event.target.closest('button')) list.remove(event.target.closest('li'), { message: 'Task removed' });
});
let added = 0;
document.querySelector('#add-task').addEventListener('click', () => {
  const item = document.createElement('li');
  const name = \`New task \${++added}\`;
  item.innerHTML = \`\${name} <button type="button" class="reply-toast__button" aria-label="Remove \${name}">Remove</button>\`;
  list.update(() => tasks.prepend(item)); // any DOM change goes inside update()
});`,
    jsx: `const { ref, update, remove } = useAnimatedList();

<ul ref={ref} className="reply-animated-list">
  {tasks.map((task) => (
    <li key={task.id}>
      {task.name}
      <Button quiet onClick={(event) => remove(
        event.currentTarget.closest('li'),
        () => setTasks((all) => all.filter((t) => t.id !== task.id)),
      )}>Remove</Button>
    </li>
  ))}
</ul>
<Button onClick={() => update(() => setTasks((all) => [newTask(), ...all]))}>Add task</Button>`,
    jsxImport: 'Button, useAnimatedList',
    vue: `<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { createAnimatedList } from 'small-replies';

const tasks = ref([{ id: 1, name: 'Send the brief' }, { id: 2, name: 'Book the room' }]);
const root = ref(null);
let list;
onMounted(() => { list = createAnimatedList(root.value); });
onBeforeUnmount(() => list.destroy());

// Vue changes the page a moment later, so return nextTick() to wait for it.
let id = 2;
const add = () => list.update(() => {
  id += 1;
  tasks.value.unshift({ id, name: \`New task \${id - 2}\` });
  return nextTick();
});
const remove = (event, task) => list.remove(event.currentTarget.closest('li'), {
  message: 'Task removed',
  mutate: () => {
    tasks.value = tasks.value.filter((other) => other.id !== task.id);
    return nextTick();
  },
});
</script>

<template>
  <ul ref="root" class="reply-animated-list" aria-label="Tasks">
    <li v-for="task in tasks" :key="task.id">
      {{ task.name }}
      <button type="button" class="reply-button reply-button--quiet" :aria-label="\`Remove \${task.name}\`" @click="remove($event, task)">Remove</button>
    </li>
  </ul>
  <button type="button" class="reply-button reply-button--quiet" @click="add">Add task</button>
</template>`,
    svelte: `<script>
  import { flushSync } from 'svelte';
  import { createAnimatedList } from 'small-replies';

  let tasks = $state([{ id: 1, name: 'Send the brief' }, { id: 2, name: 'Book the room' }]);
  let list;
  function animatedList(el) {
    list = createAnimatedList(el);
    return list.destroy;
  }

  // flushSync: the page has to change before update() measures it again.
  let id = 2;
  const add = () => list.update(() => flushSync(() => {
    id += 1;
    tasks.unshift({ id, name: \`New task \${id - 2}\` });
  }));
  const remove = (event, task) => list.remove(event.currentTarget.closest('li'), {
    message: 'Task removed',
    mutate: () => flushSync(() => { tasks = tasks.filter((other) => other.id !== task.id); }),
  });
</script>

<ul {@attach animatedList} class="reply-animated-list" aria-label="Tasks">
  {#each tasks as task (task.id)}
    <li>
      {task.name}
      <button type="button" class="reply-button reply-button--quiet" aria-label="Remove {task.name}" onclick={(event) => remove(event, task)}>Remove</button>
    </li>
  {/each}
</ul>
<button type="button" class="reply-button reply-button--quiet" onclick={add}>Add task</button>`,
    options: [],
    returns: [
      ['update(change)', 'Runs `change`, which edits the list, and animates the difference. If `change` returns a promise, it waits for that first.'],
      ['remove(item, { mutate, message })', 'Fades an item out while the gap closes, then removes it. `mutate` replaces the default removal. `message` is announced: "Item removed" by default.'],
    ],
    reactNote: '`useAnimatedList()` takes no options and returns `{ ref, update, remove }`. Here `remove(item, setState, { message })` takes your state change second.',
    a11y: ['When a focused item goes, focus moves to its neighbor, or to the list if it was the last one.', 'Removals are announced. Give each remove button a name that includes its item.', 'Reduced motion: items fade and nothing slides.'],
  },
  {
    category: 'content-changes', id: 'undo', title: 'Undo', css: ['animated-list', 'toast'], uses: ['animated-list', 'toast'],
    purpose: 'Removes at once, and leaves time to change your mind.',
    use: 'Deleting or archiving something you can still bring back. If a mistake would be serious, ask first with a dialog.',
    trigger: 'Item removed',
    timing: [['Leave', 'fast', 'in'], ['Come back', 'base', 'out'], ['Time to undo', '10000ms', '']],
    html: `<ul class="reply-animated-list" id="files" aria-label="Files">
  <li data-name="Budget">Budget <button type="button" class="reply-toast__button" aria-label="Delete Budget">Delete</button></li>
  <li data-name="Contract">Contract (locked) <button type="button" class="reply-toast__button" aria-label="Delete Contract">Delete</button></li>
  <li data-name="Floor plan">Floor plan <button type="button" class="reply-toast__button" aria-label="Delete Floor plan">Delete</button></li>
</ul>`,
    imports: 'announce, createAnimatedList, createToaster',
    js: `const files = document.querySelector('#files');
const list = createAnimatedList(files);
const toast = createToaster(); // one per app
const order = [...files.children];

// Your request. Use fetch(url, { method: 'DELETE', keepalive: true }), so it still
// arrives when the page closes, and throw if the response is not ok.
const deleteFile = async (name) => {
  if (name === 'Contract') throw new Error('Locked');
};

files.addEventListener('click', (event) => {
  const row = event.target.closest('button')?.closest('li');
  if (!row || row.inert) return;
  const { name } = row.dataset;
  const gone = list.remove(row, { message: '' }); // the toast speaks instead
  const restore = async () => {
    await gone;
    const next = order.slice(order.indexOf(row) + 1).find((other) => other.isConnected);
    list.update(() => files.insertBefore(row, next ?? null));
  };
  toast.show({
    message: \`\${name} deleted\`,
    duration: 10000,
    action: { label: 'Undo', onClick: () => { restore(); announce(\`\${name} is back\`); } },
    onEnd: async ({ actionUsed }) => {
      if (actionUsed) return;
      try {
        await deleteFile(name);
      } catch {
        restore();
        toast.error(\`Couldn’t delete \${name}. It’s back in the list.\`);
      }
    },
  });
});`,
    jsx: `const toast = useToast(); // needs a <ToastProvider> near the root of the app
const { ref, update, remove } = useAnimatedList();
const [files, setFiles] = useState(initialFiles); // [{ id, name }]
// Deleted files stay in the state, so each one comes back to its own place.
const mark = (id, deleted) => setFiles((all) => all.map((file) => (file.id === id ? { ...file, deleted } : file)));

function removeFile(file, row) {
  const gone = remove(row, () => mark(file.id, true), { message: '' }); // the toast speaks instead
  const restore = async () => {
    await gone;
    update(() => mark(file.id, false));
  };
  toast.show({
    message: \`\${file.name} deleted\`,
    duration: 10000,
    action: { label: 'Undo', onClick: () => { restore(); announce(\`\${file.name} is back\`); } },
    onEnd: async ({ actionUsed }) => {
      if (actionUsed) return;
      try {
        await deleteFile(file.id); // your request, with keepalive: true
      } catch {
        restore();
        toast.error(\`Couldn’t delete \${file.name}. It’s back in the list.\`);
      }
    },
  });
}

<ul ref={ref} className="reply-animated-list" aria-label="Files">
  {files.filter((file) => !file.deleted).map((file) => (
    <li key={file.id}>
      {file.name}
      <Button quiet aria-label={\`Delete \${file.name}\`} onClick={(event) => removeFile(file, event.currentTarget.closest('li'))}>Delete</Button>
    </li>
  ))}
</ul>`,
    jsxImport: 'Button, useAnimatedList, useToast',
    jsxNote: '`announce` comes from `small-replies`.',
    vue: `<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { announce, createAnimatedList, createToaster } from 'small-replies';

// Your request. Use fetch(url, { method: 'DELETE', keepalive: true }), and throw if the response is not ok.
const deleteFile = async (id) => console.log('Deleted', id);

const files = ref([{ id: 1, name: 'Budget' }, { id: 2, name: 'Contract' }, { id: 3, name: 'Floor plan' }]);
// Deleted files stay in the state, so each one comes back to its own place.
const shown = computed(() => files.value.filter((file) => !file.deleted));

const root = ref(null);
let list;
let toast; // one per app: do this in your root component, and share it with provide()
onMounted(() => {
  list = createAnimatedList(root.value);
  toast = createToaster();
});
onBeforeUnmount(() => {
  list.destroy();
  toast.destroy(); // saves what is still waiting
});

// Vue changes the page a moment later, so return nextTick() to wait for it.
const mark = (file, deleted) => {
  file.deleted = deleted;
  return nextTick();
};
function removeFile(event, file) {
  const gone = list.remove(event.currentTarget.closest('li'), { message: '', mutate: () => mark(file, true) });
  const restore = async () => {
    await gone;
    list.update(() => mark(file, false));
  };
  toast.show({
    message: \`\${file.name} deleted\`,
    duration: 10000,
    action: { label: 'Undo', onClick: () => { restore(); announce(\`\${file.name} is back\`); } },
    onEnd: async ({ actionUsed }) => {
      if (actionUsed) return;
      try {
        await deleteFile(file.id);
      } catch {
        restore();
        toast.error(\`Couldn’t delete \${file.name}. It’s back in the list.\`);
      }
    },
  });
}
</script>

<template>
  <ul ref="root" class="reply-animated-list" aria-label="Files">
    <li v-for="file in shown" :key="file.id">
      {{ file.name }}
      <button type="button" class="reply-toast__button" :aria-label="\`Delete \${file.name}\`" @click="removeFile($event, file)">Delete</button>
    </li>
  </ul>
</template>`,
    svelte: `<script>
  import { flushSync, onMount } from 'svelte';
  import { announce, createAnimatedList, createToaster } from 'small-replies';

  // Your request. Use fetch(url, { method: 'DELETE', keepalive: true }), and throw if the response is not ok.
  const deleteFile = async (id) => console.log('Deleted', id);

  let files = $state([{ id: 1, name: 'Budget' }, { id: 2, name: 'Contract' }, { id: 3, name: 'Floor plan' }]);
  // Deleted files stay in the state, so each one comes back to its own place.
  const shown = $derived(files.filter((file) => !file.deleted));

  let list;
  function animatedList(el) {
    list = createAnimatedList(el);
    return list.destroy;
  }
  let toast; // one per app: do this in your root component, and share it with setContext()
  onMount(() => {
    toast = createToaster();
    return toast.destroy; // saves what is still waiting
  });

  // flushSync: the page has to change before the list measures it again.
  const mark = (file, deleted) => flushSync(() => { file.deleted = deleted; });
  function removeFile(event, file) {
    const gone = list.remove(event.currentTarget.closest('li'), { message: '', mutate: () => mark(file, true) });
    const restore = async () => {
      await gone;
      list.update(() => mark(file, false));
    };
    toast.show({
      message: \`\${file.name} deleted\`,
      duration: 10000,
      action: { label: 'Undo', onClick: () => { restore(); announce(\`\${file.name} is back\`); } },
      onEnd: async ({ actionUsed }) => {
        if (actionUsed) return;
        try {
          await deleteFile(file.id);
        } catch {
          restore();
          toast.error(\`Couldn’t delete \${file.name}. It’s back in the list.\`);
        }
      },
    });
  }
</script>

<ul {@attach animatedList} class="reply-animated-list" aria-label="Files">
  {#each shown as file (file.id)}
    <li>
      {file.name}
      <button type="button" class="reply-toast__button" aria-label="Delete {file.name}" onclick={(event) => removeFile(event, file)}>Delete</button>
    </li>
  {/each}
</ul>`,
    options: [],
    notes: [
      'This is a recipe, not a function of its own. It uses the options of the [toast](../toast/README.md) and the [animated list](../animated-list/README.md).',
      '- **When it saves:** when the toast ends without Undo. That is after 10 seconds, when it is dismissed, or when a fifth toast needs its place.',
      '- **When saving fails:** the item comes back to its place, and an error toast says so.',
      '- **When the page closes:** the toast ends, so waiting removals are saved then. Browsers let a request outlive the page only with `keepalive: true`. If the browser is stopped before that, as phones do with apps in the background, nothing is deleted and the item is there next time.',
      '- **Several at once:** each item has its own toast and its own Undo.',
      '- **More time:** leave out `duration` and the toast stays until someone answers it. Nothing is saved until then.',
    ],
    a11y: ['Focus moves to the next item, not to the toast. The toast is announced.', 'The 10 seconds pause while the toast is hovered or focused. Some people need longer, so also offer another way back, such as a list of recently deleted items.', 'Coming back is announced.', 'Reduced motion: fades only.'],
  },
  {
    category: 'content-changes', id: 'animated-number', title: 'Animated number', css: ['animated-number'], create: 'createAnimatedNumber', react: 'AnimatedNumber.jsx',
    purpose: 'Counts to the new value, so people notice it changed and in which direction.',
    use: 'Totals and stats that respond to an action. Values that arrive less than 500ms apart show at once, without counting.',
    trigger: 'Value update',
    timing: [['Count', 'slower', 'cubic out']],
    html: `<p style="margin: 0; font-size: 40px"><span class="reply-animated-number" id="total"></span></p>
<button type="button" class="reply-button reply-button--quiet" id="add-seat">Add seat</button>`,
    js: `const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
let amount = 240;
const total = createAnimatedNumber(document.querySelector('#total'), { value: amount, format: (n) => usd.format(n) });

document.querySelector('#add-seat').addEventListener('click', () => {
  amount += 48;
  total.set(amount);
});`,
    jsx: `<AnimatedNumber value={total} format={(n) => usd.format(n)} />`,
    jsxImport: 'AnimatedNumber',
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createAnimatedNumber } from 'small-replies';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const amount = ref(240);

const root = ref(null);
let total;
onMounted(() => {
  total = createAnimatedNumber(root.value, { value: amount.value, format: (n) => usd.format(n) });
});
onBeforeUnmount(() => total.destroy());
watch(amount, (value) => total.set(value));
</script>

<template>
  <p style="margin: 0; font-size: 40px"><span ref="root" class="reply-animated-number"></span></p>
  <button type="button" class="reply-button reply-button--quiet" @click="amount += 48">Add seat</button>
</template>`,
    svelte: `<script>
  import { untrack } from 'svelte';
  import { createAnimatedNumber } from 'small-replies';

  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  let amount = $state(240);

  function animatedNumber(el) {
    // untrack: a new amount should count up, not start again.
    const total = createAnimatedNumber(el, { value: untrack(() => amount), format: (n) => usd.format(n) });
    $effect(() => total.set(amount));
    return total.destroy;
  }
</script>

<p style="margin: 0; font-size: 40px"><span {@attach animatedNumber} class="reply-animated-number"></span></p>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { amount += 48; }}>Add seat</button>`,
    options: [
      ['value', 'number', '0', 'The starting value.', 'data-reply-value'],
      ['format', '(number) => string', 'whole number in the page language', 'Turns the value into text.'],
    ],
    returns: [
      ['set(value)', 'Counts to a new value.'],
    ],
    a11y: ['Screen readers get the final value only.', 'Fixed-width digits stop the text from jittering.', 'It is not announced by itself. If the change matters right away, call `announce()` too.', 'Reduced motion: the new value appears at once.'],
  },
];
