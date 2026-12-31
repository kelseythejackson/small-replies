/* One source for the READMEs (npm run docs) and the demo page, which runs every
   `html` + `js` example below exactly as written.
   vue, svelte: whole components that call the same create*() functions, shown in the demo and READMEs
   element: the web component, if there is one. files: which of elements/ to import. The demo runs and shows it
   options: [name, type, default, what it does, HTML attribute]
   returns: [method, what it does]; every create*() also returns destroy()
   props:   [name, type, default, what it does], for React only
   The docs group these by where they apply: all frameworks, HTML with Vue and Svelte, and React.
   optionsIntro: replaces the sentence that React takes the same names as props
   optionsNote:  true in every framework
   markupNote:   only for markup you write yourself, so not for React
   reactNote:    only for React
   notInReact:   names of options that React does not take
   reactHook:    the hook that returns the same methods in React
   uses:    the interactions a recipe is made of. A recipe has no code of its own, so it has
            `imports` for its example and `notes` instead of create, react and options */
export const categories = [
  {
    id: "actions",
    title: "Actions",
    intro: "Do something, and see that it happened.",
  },
  {
    id: "inputs",
    title: "Inputs",
    intro: "Enter or choose something, and correct it easily.",
  },
  {
    id: "status",
    title: "Status",
    intro: "Know what the app is doing, and how it went.",
  },
  {
    id: "reveal",
    title: "Reveal",
    intro: "See more without leaving your place.",
  },
  {
    id: "content-changes",
    title: "Content changes",
    intro: "Notice what’s different, and where it went.",
  },
];

/** What just happened to someone, for the search on the demo page. `words` lead to a situation, in any form:
    "wait" also finds "waiting". `interactions` are in the order they are shown. Each interaction is in at least one. */
export const situations = [
  {
    title: "They pressed something",
    words: "press click tap push submit",
    interactions: ["button", "loading-button", "copy-button", "like-button", "menu"],
  },
  {
    title: "They are choosing",
    words: "choose choice pick select option setting switch",
    interactions: ["toggle", "checkbox-group", "radio-group", "segmented-control"],
  },
  {
    title: "They are typing",
    words: "type write enter form field text input password",
    interactions: ["character-counter", "password-field", "validated-form", "autosave-status"],
  },
  {
    title: "They are waiting",
    words: "wait load slow busy progress pending fetch upload",
    interactions: ["skeleton", "progress-bar", "file-upload", "loading-button", "pull-to-refresh"],
  },
  {
    title: "Something went wrong",
    words: "wrong error fail invalid mistake problem broken offline internet",
    interactions: ["validated-form", "toast", "connection-status", "toggle"],
  },
  {
    title: "They might regret it",
    words: "regret undo delete remove sorry confirm accident back",
    interactions: ["undo", "dialog"],
  },
  {
    title: "Something new arrived",
    words: "new arrive notify notification unread message update",
    interactions: ["notification-badge", "toast", "animated-number", "animated-list"],
  },
  {
    title: "They want to see more",
    words: "more see show reveal expand hide detail",
    interactions: ["tabs", "accordion", "tooltip", "load-more"],
  },
  {
    title: "They are changing the order",
    words: "order reorder sort drag move arrange rank",
    interactions: ["reorderable-list", "animated-list"],
  },
];

const styles = "import 'small-replies/styles.css'; // once per app";
/** Adds the CSS import at the top of a component's script, apart from code that is not an import. */
const withStyles = (component, indent = "") =>
  component.replace(/^(<script[^>]*>\n)(\s*import )?/, (_, tag, next) => `${tag}${indent}${styles}\n${next ?? "\n"}`);

/** The imports of a React example. What comes from React or the plain JavaScript is found in the code. */
const jsxImports = ({ jsx, jsxImport }) => {
  const used = (names) => names.filter((name) => jsx.includes(`${name}(`)).join(', ');
  const line = (names, from) => (names ? [`import { ${names} } from '${from}';`] : []);
  return [
    styles,
    ...line(used(["useRef", "useState"]), "react"),
    ...line(used(["announce"]), "small-replies"),
    ...line(jsxImport, "small-replies/react"),
  ].join("\n");
};

/** The framework examples as people copy them, for the demo and the READMEs. */
export const examples = (c) => ({
  jsx: `${jsxImports(c)}\n\n${c.jsx}`,
  vue: withStyles(c.vue),
  svelte: withStyles(c.svelte, "  "),
});

export const catalog = [
  {
    category: "actions",
    id: "button",
    title: "Button",
    css: ["button"],
    react: "Button.jsx",
    purpose: "Confirms a button is clickable and that the press registered.",
    use: "Every button.",
    trigger: "Hover, pointer down, Space",
    timing: [
      ["Press", "instant", "out"],
      ["Release", "base", "spring"],
      ["Hover color", "fast", "out"],
    ],
    html: `<button type="button" class="reply-button">Save changes</button>
<button type="button" class="reply-button reply-button--quiet">Cancel</button>
<button type="button" class="reply-button reply-button--danger">Delete</button>`,
    element: {
      files: ["button"],
      html: `<reply-button ripple>Save changes</reply-button>
<reply-button quiet>Cancel</reply-button>
<reply-button danger>Delete</reply-button>`,
    },
    jsx: `<Button onClick={save}>Save changes</Button>
<Button quiet onClick={cancel}>Cancel</Button>
<Button danger onClick={remove}>Delete</Button>`,
    jsxImport: "Button",
    vue: `<script setup>
const save = () => console.log('Saved');
const cancel = () => console.log('Canceled');
const remove = () => console.log('Deleted');
</script>

<template>
  <button type="button" class="reply-button" @click="save">Save changes</button>
  <button type="button" class="reply-button reply-button--quiet" @click="cancel">Cancel</button>
  <button type="button" class="reply-button reply-button--danger" @click="remove">Delete</button>
</template>`,
    svelte: `<script>
  const save = () => console.log('Saved');
  const cancel = () => console.log('Canceled');
  const remove = () => console.log('Deleted');
</script>

<button type="button" class="reply-button" onclick={save}>Save changes</button>
<button type="button" class="reply-button reply-button--quiet" onclick={cancel}>Cancel</button>
<button type="button" class="reply-button reply-button--danger" onclick={remove}>Delete</button>`,
    markupNote:
      "No options to pass. Add `reply-button--quiet` or `reply-button--danger` to the class, or both.",
    props: [
      [
        "quiet",
        "boolean",
        "false",
        "The outlined style, for secondary actions.",
      ],
      [
        "danger",
        "boolean",
        "false",
        "Red, for actions that delete something or cannot be undone. Works with `quiet` too.",
      ],
    ],
    a11y: [
      "Native `<button>`, so Enter and Space already work.",
      'Danger is a color, so let the label say what happens: "Delete project", not "Yes".',
      "44px minimum height for touch.",
      "Hover styles apply only to devices that hover, so they never stick after a tap.",
      "Reduced motion: no scaling; the color change stays.",
    ],
  },

  {
    category: "actions",
    id: "loading-button",
    title: "Loading button",
    css: ["button", "loading-button"],
    create: "createLoadingButton",
    react: "LoadingButton.jsx",
    purpose:
      "Shows an action is running, then whether it worked, in the place people are already looking.",
    use: "Actions that take roughly 0.3 to 10 seconds. For longer ones, use a progress bar.",
    trigger: "Click",
    timing: [
      ["Label and icon swap", "fast", "out"],
      ["Wait before spinner", "150ms", ""],
      ["Spinner turn", "loop", "linear"],
    ],
    html: `<button type="button" class="reply-button reply-loading-button" id="publish">
  <span class="reply-loading-button__label">Publish post</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>`,
    js: `createLoadingButton(document.querySelector('#publish'), {
  // Return a promise. If it rejects, the error state shows.
  action: () => new Promise((resolve) => setTimeout(resolve, 1200)),
  messages: { loading: 'Publishing', success: 'Post published' },
});`,
    element: {
      files: ["loading-button"],
      html: `<reply-loading-button>Publish post</reply-loading-button>`,
      js: `const publish = document.querySelector('reply-loading-button');
publish.messages = { loading: 'Publishing', success: 'Post published' };
publish.addEventListener('reply-action', (event) => {
  // Pass your promise. If it rejects, the error state shows.
  event.detail.waitUntil(new Promise((resolve) => setTimeout(resolve, 1200)));
});`,
    },
    jsx: `<LoadingButton action={() => publish(post)} messages={{ success: 'Post published' }}>
  Publish post
</LoadingButton>`,
    jsxImport: "LoadingButton",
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
      [
        "action",
        "(event) => Promise",
        "does nothing",
        "The work to run. If it rejects, the error state shows. Leave it out on the submit button of a validated form, where `onSubmit` does this.",
      ],
      [
        "onError",
        "(error) => void",
        "logs to the console",
        "Runs when the promise rejects, for your own logging.",
      ],
      [
        "messages",
        "{ loading, success, error }",
        '"Loading", "Done", "That didn’t work. Try again."',
        "Announced to screen readers. `error` is also shown after the button. Set one to `''` to skip it.",
      ],
      [
        "delay",
        "number",
        "150",
        "How long the label stays before the spinner appears, in ms. Faster actions go straight to the result.",
      ],
      [
        "minDuration",
        "number",
        "400",
        "Shortest time the spinner shows once it has appeared, in ms, so it never flashes.",
      ],
      [
        "resetAfter",
        "number",
        "1600",
        "How long the success or error icon stays, in ms.",
      ],
    ],
    returns: [
      ["run()", "Starts the action, as a click does."],
      [
        "track(promise)",
        "Shows loading until your promise settles, then the result. Resolve to `{ state, message }` to choose `success`, `error` or `idle`.",
      ],
    ],
    a11y: [
      "Uses `aria-disabled`, not `disabled`, so keyboard focus is not lost while loading.",
      "Announces loading, success and error. Write specific `messages`.",
      "A failed action also shows a message after the button. It stays until the next try; set it with `messages.error`.",
      "The button keeps its name while the label is hidden.",
      "Reduced motion: the spinner pulses instead of turning.",
    ],
  },

  {
    category: "actions",
    id: "copy-button",
    title: "Copy button",
    css: ["button", "copy-button"],
    create: "createCopyButton",
    auto: "copy-button",
    react: "CopyButton.jsx",
    purpose: "Confirms that something invisible, the clipboard, has changed.",
    use: "Code, links, keys and IDs.",
    trigger: "Click",
    timing: [
      ["Label swap", "base", "out"],
      ["Icon pop", "base", "spring"],
      ["Resets after", "2000ms", ""],
    ],
    html: `<button type="button" class="reply-button reply-button--quiet reply-copy-button" id="copy-link"
  data-reply="copy-button" data-reply-copy="https://example.com/invite/8f3k">
  <span class="reply-copy-button__icon" aria-hidden="true"></span>
  <span class="reply-copy-button__labels">
    <span class="reply-copy-button__idle">Copy link</span>
    <span class="reply-copy-button__done">Copied</span>
  </span>
</button>`,
    js: `createCopyButton(document.querySelector('#copy-link'));`,
    element: {
      files: ["copy-button"],
      html: `<reply-copy-button text="https://example.com/invite/8f3k">Copy link</reply-copy-button>`,
    },
    jsx: `<CopyButton text={inviteUrl} label="Copy link" />`,
    jsxImport: "CopyButton",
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
      ["text", "string", "–", "The text to copy.", "data-reply-copy"],
      ["resetAfter", "number", "2000", 'How long "Copied" stays, in ms.'],
      [
        "messages",
        "{ copied, error }",
        '"Copied to clipboard", "Couldn’t copy that. Try again, or copy it by hand."',
        "`copied` is announced. `error` is shown and announced when the browser blocks copying.",
      ],
    ],
    returns: [["copy()", "Copies, as a click does."]],
    props: [
      ["label", "string", '"Copy"', "The button text."],
      ["copiedLabel", "string", '"Copied"', "The button text after copying."],
    ],
    optionsNote:
      "To copy the text of another element, leave out `text` and set `data-reply-copy-from` to its selector. It is read at the moment of the click.",
    a11y: [
      'Announces "Copied to clipboard". If the browser blocks it, a message beside the button says what to do and stays until the next try. If the text is not on the page, set your own `messages.error`.',
      "The label changes as well as the icon, so color is not the only signal.",
      "Reduced motion: the labels cross-fade in place.",
    ],
  },

  {
    category: "actions",
    id: "like-button",
    title: "Like button",
    css: ["like-button"],
    create: "createLikeButton",
    react: "LikeButton.jsx",
    purpose: "Gives a small reward for a positive action.",
    use: "Likes, favorites and bookmarks. Undoing is deliberately quiet.",
    trigger: "Click, Enter, Space",
    timing: [
      ["Heart pop", "slower", "spring"],
      ["Burst", "slower", "out"],
      ["Fill", "fast", "out"],
    ],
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
    element: {
      files: ["like-button"],
      html: `<reply-like-button count="128"></reply-like-button>`,
      js: `document.querySelector('reply-like-button').addEventListener('reply-change', (event) => {
  // Updates at once, and goes back if this rejects. event.detail.liked says which way it went.
  event.detail.waitUntil(new Promise((resolve) => setTimeout(resolve, 400)));
});`,
    },
    jsx: `<LikeButton count={post.likes} defaultLiked={post.liked} onChange={(liked) => saveLike(post.id, liked)} />`,
    jsxImport: "LikeButton",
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
      [
        "onChange",
        "(liked) => Promise or void",
        "–",
        "Saves the change. If it rejects, the button goes back.",
      ],
      [
        "onError",
        "(error) => void",
        "logs to the console",
        "Runs when the promise rejects, for your own logging.",
      ],
      [
        "messages",
        "{ error }",
        '"Couldn’t save that. Try again."',
        "Shown and announced when saving fails.",
      ],
    ],
    returns: [
      [
        "set({ liked, count })",
        "Shows a change from elsewhere, such as newer data. It counts as saved and does not call `onChange`. Leave out what stays the same. `count` includes the person's own like.",
      ],
    ],
    props: [
      [
        "count",
        "number",
        "0",
        "The count, including the person's own like. The button follows when it changes.",
      ],
      [
        "defaultLiked",
        "boolean",
        "false",
        "Whether it starts liked. To start over with other data, change its `key`.",
      ],
      ["label", "string", '"Like"', "The button text."],
    ],
    markupNote:
      "Set the starting count with `data-reply-count`, including the person's own like.",
    a11y: [
      '`aria-pressed` carries the state while the name stays "Like". Changing both would read as a double negative.',
      "The heart fills as well as changing color.",
      "A failed save shows a message beside the button and announces it. The message stays until the next press; set it with `messages.error`.",
      "Reduced motion: the heart fills, with no pop or burst.",
    ],
  },

  {
    category: "actions",
    id: "menu",
    title: "Menu",
    css: ["button", "menu"],
    create: "createMenu",
    react: "Menu.jsx",
    purpose: "Grows out of its button, which shows what the actions belong to.",
    use: "Three or more actions on one thing. For site navigation, use a list of links.",
    trigger: "Click, Enter, Space, Up or Down arrow",
    timing: [
      ["Open", "fast", "out"],
      ["Close", "instant", "in"],
    ],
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
    element: {
      files: ["menu-button"],
      html: `<reply-menu-button quiet>
  <span slot="button">File actions</span>
  <reply-menu-item value="rename">Rename</reply-menu-item>
  <reply-menu-item value="duplicate">Duplicate</reply-menu-item>
  <reply-menu-item value="move">Move to folder</reply-menu-item>
  <hr>
  <reply-menu-item value="delete">Delete</reply-menu-item>
</reply-menu-button>`,
      js: `document.querySelector('reply-menu-button').addEventListener('reply-select', (event) => {
  console.log('Chose', event.detail.value);
});`,
    },
    jsx: `<Menu
  label="File actions"
  items={[{ value: 'rename', label: 'Rename' }, { value: 'move', label: 'Move to folder' }]}
  onSelect={(value) => run(value)}
/>`,
    jsxImport: "Menu",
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
      [
        "onSelect",
        "(value, item) => void",
        "–",
        "Runs when an item is chosen. `value` is its `data-value`, or its text.",
      ],
      [
        "align",
        '"start" or "end"',
        '"start"',
        "Which edge of the button the list lines up with. Use `end` for a button at the end of a card or toolbar.",
        "data-reply-align",
      ],
    ],
    returns: [
      [
        "open(index)",
        "Opens the menu and focuses an item, the first by default.",
      ],
      [
        "close({ returnFocus })",
        "Closes it. Focus goes back to the button unless `returnFocus` is `false`.",
      ],
    ],
    props: [
      ["label", "string", "required", "The button text."],
      [
        "items",
        "{ value, label, disabled }[]",
        "required",
        "The actions, in order.",
      ],
    ],
    a11y: [
      "Follows the ARIA menu button pattern; JavaScript adds the roles.",
      "Arrow keys, Home, End and typing a letter move between items. Escape closes and returns focus to the button.",
      "Stays on screen: it opens upward, or lines up with the other edge of its button, when there is no room. A long list scrolls. Nothing around it can clip it.",
      "Reduced motion: fades without scaling.",
    ],
  },

  {
    category: "inputs",
    id: "toggle",
    title: "Toggle",
    css: ["toggle"],
    create: "createToggle",
    react: "Toggle.jsx",
    purpose: "Shows a setting is on or off, and that it changed right away.",
    use: "Settings that apply at once. If there is a Save button, use a checkbox.",
    trigger: "Click, Space",
    timing: [
      ["Thumb", "base", "spring"],
      ["Track color", "base", "out"],
      ["Press stretch", "fast", "out"],
    ],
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
    jsxImport: "Toggle",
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
      [
        "onChange",
        "(checked) => Promise or void",
        "–",
        "Saves the change. If it rejects, the switch goes back.",
      ],
      [
        "onError",
        "(error) => void",
        "logs to the console",
        "Runs when the promise rejects, for your own logging.",
      ],
      [
        "messages",
        "{ error }",
        '"Couldn’t save that, so the setting is back to how it was."',
        "Shown and announced when saving fails.",
      ],
    ],
    returns: [
      [
        "set(checked)",
        "Shows a change from elsewhere, such as newer data. It counts as saved and does not call `onChange`.",
      ],
    ],
    props: [
      [
        "defaultChecked",
        "boolean",
        "false",
        "Whether it starts on. To start over with other data, change its `key`.",
      ],
    ],
    a11y: [
      'A native checkbox with `role="switch"`: it works in forms, with labels and without JavaScript.',
      "State shows in the thumb position, not just color, and is adapted for Windows high contrast.",
      "A failed save shows a message under the row and announces it. The message stays until the next change; set it with `messages.error`.",
      "Reduced motion: the thumb jumps and the color fades.",
    ],
  },

  {
    category: "inputs",
    id: "checkbox-group",
    title: "Checkbox group",
    css: ["checkbox-group"],
    create: "createCheckboxGroup",
    auto: "checkbox-group",
    react: "CheckboxGroup.jsx",
    purpose: "Draws the check, so the change is easy to notice in a long list.",
    use: 'Choosing any number of options. The script adds "select all".',
    trigger: "Click, Space",
    timing: [
      ["Check draw", "base", "out"],
      ["Uncheck", "fast", "in"],
      ["Fill", "fast", "out"],
    ],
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
    jsxImport: "CheckboxGroup",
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
      [
        "onChange",
        "(values) => void",
        "–",
        "Runs on every change, with the `value` of each checked box.",
      ],
    ],
    returns: [
      ["sync()", 'Updates "select all" after you change boxes from code.'],
    ],
    props: [
      ["legend", "string", "required", "Names the group."],
      ["options", "{ value, label }[]", "required", "The choices, in order."],
      ["name", "string", "–", "Form field name for the choices."],
      ["allLabel", "string", '"Select all"', 'Label for the "select all" box.'],
      ["defaultValue", "string[]", "[]", "Values that start checked."],
    ],
    markupNote:
      'Put `data-reply-parent` on the "select all" checkbox. It is optional: leave it out for a plain group.',
    a11y: [
      "Native checkboxes in a `fieldset` with a `legend`.",
      '"Select all" uses the real `indeterminate` state, which screen readers read as mixed.',
      "The whole row is clickable.",
      "Reduced motion: the check appears at once.",
    ],
  },

  {
    category: "inputs",
    id: "radio-group",
    title: "Radio group",
    css: ["radio-group"],
    react: "RadioGroup.jsx",
    purpose: "The dot grows into the choice, and leaves the old one sooner.",
    use: "Choosing one of two to seven options that need a full line each. For short labels next to each other, use a segmented control.",
    trigger: "Click, arrow keys",
    timing: [
      ["Dot in", "base", "spring"],
      ["Dot out", "instant", "in"],
    ],
    html: `<fieldset class="reply-radio-group">
  <legend class="reply-label">Send me a summary</legend>
  <label class="reply-radio-row"><input type="radio" class="reply-radio" name="summary" value="daily"> Every day</label>
  <label class="reply-radio-row"><input type="radio" class="reply-radio" name="summary" value="weekly" checked> Every week</label>
  <label class="reply-radio-row"><input type="radio" class="reply-radio" name="summary" value="never"> Never</label>
</fieldset>`,
    jsx: `<RadioGroup
  legend="Send me a summary" name="summary"
  options={[{ value: 'daily', label: 'Every day' }, { value: 'weekly', label: 'Every week' }]}
  defaultValue="weekly" onChange={setSummary}
/>`,
    jsxImport: "RadioGroup",
    vue: `<script setup>
import { ref } from 'vue';

const summary = ref('weekly');
</script>

<template>
  <fieldset class="reply-radio-group">
    <legend class="reply-label">Send me a summary</legend>
    <label class="reply-radio-row"><input v-model="summary" type="radio" class="reply-radio" name="summary" value="daily"> Every day</label>
    <label class="reply-radio-row"><input v-model="summary" type="radio" class="reply-radio" name="summary" value="weekly"> Every week</label>
    <label class="reply-radio-row"><input v-model="summary" type="radio" class="reply-radio" name="summary" value="never"> Never</label>
  </fieldset>
</template>`,
    svelte: `<script>
  let summary = $state('weekly');
</script>

<fieldset class="reply-radio-group">
  <legend class="reply-label">Send me a summary</legend>
  <label class="reply-radio-row"><input bind:group={summary} type="radio" class="reply-radio" name="summary" value="daily"> Every day</label>
  <label class="reply-radio-row"><input bind:group={summary} type="radio" class="reply-radio" name="summary" value="weekly"> Every week</label>
  <label class="reply-radio-row"><input bind:group={summary} type="radio" class="reply-radio" name="summary" value="never"> Never</label>
</fieldset>`,
    options: [],
    markupNote:
      "No options to pass. These are native radios, so use `name`, `value`, `checked` and `disabled`, and listen for `change`.",
    props: [
      ["legend", "ReactNode", "required", "Names the group."],
      [
        "options",
        "{ value, label, disabled }[]",
        "required",
        "The choices, in order.",
      ],
      ["name", "string", "–", "Form field name."],
      ["defaultValue", "string", "–", "The value that starts chosen."],
      ["onChange", "(value) => void", "–", "Receives the chosen value."],
    ],
    a11y: [
      "Native radios in a `fieldset` with a `legend`. Tab reaches the group once, and the arrow keys choose.",
      "The whole row is clickable.",
      "Reduced motion: the dot appears at once.",
    ],
  },

  {
    category: "inputs",
    id: "segmented-control",
    title: "Segmented control",
    css: ["segmented-control"],
    create: "createSegmentedControl",
    auto: "segmented-control",
    react: "SegmentedControl.jsx",
    purpose: "One highlight slides to the choice, so it reads as one setting.",
    use: "Two to five short options that apply at once, such as a view or a period. If each option shows its own panel, use tabs.",
    trigger: "Click, arrow keys",
    timing: [
      ["Highlight slide", "base", "in-out"],
      ["Label color", "fast", "out"],
    ],
    html: `<fieldset class="reply-segmented-control" id="view" data-reply="segmented-control">
  <legend class="reply-label">View</legend>
  <div class="reply-segmented-control__list">
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="day"><span>Day</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="week" checked><span>Week</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="month"><span>Month</span></label>
    <span class="reply-segmented-control__indicator" aria-hidden="true"></span>
  </div>
</fieldset>`,
    js: `createSegmentedControl(document.querySelector('#view'), {
  onChange: (value) => console.log('View', value),
});`,
    element: {
      files: ["segmented-control"],
      html: `<reply-segmented-control label="View" name="calendar-view">
  <reply-segment value="day">Day</reply-segment>
  <reply-segment value="week" checked>Week</reply-segment>
  <reply-segment value="month">Month</reply-segment>
</reply-segmented-control>`,
      js: `document.querySelector('reply-segmented-control').addEventListener('change', (event) => {
  console.log('View', event.target.value);
});`,
    },
    jsx: `<SegmentedControl
  legend="View" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]}
  defaultValue="week" onChange={setView}
/>`,
    jsxImport: "SegmentedControl",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createSegmentedControl } from 'small-replies';

const view = ref('week');
const root = ref(null);
let control;
onMounted(() => {
  control = createSegmentedControl(root.value, { onChange: (value) => { view.value = value; } });
});
onBeforeUnmount(() => control.destroy());
</script>

<template>
  <fieldset ref="root" class="reply-segmented-control">
    <legend class="reply-label">View</legend>
    <div class="reply-segmented-control__list">
      <label class="reply-segmented-control__option"><input type="radio" name="view" value="day"><span>Day</span></label>
      <label class="reply-segmented-control__option"><input type="radio" name="view" value="week" checked><span>Week</span></label>
      <label class="reply-segmented-control__option"><input type="radio" name="view" value="month"><span>Month</span></label>
      <span class="reply-segmented-control__indicator" aria-hidden="true"></span>
    </div>
  </fieldset>
</template>`,
    svelte: `<script>
  import { createSegmentedControl } from 'small-replies';

  let view = $state('week');
  const segmented = (el) => createSegmentedControl(el, { onChange: (value) => { view = value; } }).destroy;
</script>

<fieldset {@attach segmented} class="reply-segmented-control">
  <legend class="reply-label">View</legend>
  <div class="reply-segmented-control__list">
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="day"><span>Day</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="week" checked><span>Week</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="month"><span>Month</span></label>
    <span class="reply-segmented-control__indicator" aria-hidden="true"></span>
  </div>
</fieldset>`,
    options: [
      [
        "onChange",
        "(value) => void",
        "–",
        "Receives the `value` of the chosen radio.",
      ],
    ],
    returns: [
      ["set(value)", "Chooses an option from code. Does not call `onChange`."],
    ],
    props: [
      ["legend", "ReactNode", "required", "Names the group."],
      [
        "options",
        "{ value, label, disabled }[]",
        "required",
        "The choices, in order.",
      ],
      ["name", "string", "–", "Form field name."],
      [
        "defaultValue",
        "string",
        "–",
        "The value that starts chosen. Without it, the first one is.",
      ],
    ],
    markupNote:
      "To hide the legend but keep it for screen readers, add `reply-sr-only` to it.",
    a11y: [
      'Native radios in a `fieldset` with a `legend`, so screen readers say "2 of 3" and forms send the value.',
      "Tab reaches the group once, and the arrow keys choose.",
      "Works without the script: the chosen option then has its own background.",
      "On a narrow screen the options scroll sideways instead of shrinking.",
      "Reduced motion: the highlight moves at once.",
    ],
  },

  {
    category: "inputs",
    id: "validated-form",
    title: "Validated form",
    css: ["button", "loading-button", "validated-form"],
    create: "createValidatedForm",
    auto: "validated-form",
    react: "ValidatedForm.jsx",
    purpose: "Points out a mistake once, and confirms the moment it is fixed.",
    use: "Any form with rules.",
    trigger:
      "Leaving a changed field; each keystroke once an error shows; submit",
    timing: [
      ["Message opens", "base", "out"],
      ["Icon", "base", "spring"],
      ["Shake, first problem only", "slow", "in-out"],
    ],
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
    jsxImport: "Field, LoadingButton, ValidatedForm",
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
      [
        "validators",
        "{ [name]: (value, form) => string }",
        "{}",
        "Your own rules, by input name. Return a message, or nothing when the value is fine.",
      ],
      [
        "onSubmit",
        "(data, form) => Promise or void",
        "–",
        "Runs with the `FormData` when every field is valid, instead of the normal submit. Return a promise and further submits are ignored until it settles. Resolve to `{ errors: { [name]: message } }` to show server errors by their fields.",
      ],
      [
        "onError",
        "(error) => void",
        "logs to the console",
        "Runs when that promise rejects, for your own logging.",
      ],
      [
        "messages",
        "{ error }",
        "the button's own message",
        "Shown after the submit button when that promise rejects.",
      ],
    ],
    returns: [
      [
        "validate()",
        "Checks every field and returns `true` when all are valid.",
      ],
    ],
    props: [
      [
        "fieldsKey",
        "any",
        "–",
        "On `ValidatedForm`: change it when fields are added or removed, so they are picked up.",
      ],
      ["label", "string", "required", "On `Field`: the field label."],
      [
        "error",
        "string",
        "the browser's message",
        "On `Field`: shown when a browser rule fails.",
      ],
    ],
    markupNote:
      "Put `data-reply-error` on an input to replace the browser's own message for it.",
    optionsNote:
      "A green tick shows only when it says something: after an error is fixed, or when one of your `validators` passes. A field that is just filled in gets none, and neither does a new value after the server refused one.\n\nA submit button with the loading button markup shows loading, success and failure by itself. It needs no `action`, and one it has is ignored. Any other submit button gets only the failure message. An `errors` entry that matches no field shows after the button.",
    a11y: [
      "Errors are linked with `aria-describedby` and `aria-invalid`.",
      "A failed submit moves focus to the first problem, which also reads its message.",
      "Server errors do the same, unless focus has left the form. Then the message is only announced.",
      "While saving, the form has `aria-busy`, and everything typed is kept.",
      "Icon and text accompany the red border, so color is not the only signal.",
      "Reduced motion: no shake, and the message fades in.",
      "Client checks help people; the server still has to validate.",
    ],
  },

  {
    category: "inputs",
    id: "character-counter",
    title: "Character counter",
    css: ["character-counter"],
    create: "createCharacterCounter",
    auto: "character-counter",
    react: "CharacterCounter.jsx",
    purpose:
      "Stays quiet until people are close to the limit, then shows how much room is left.",
    use: "Bios, messages, and anything with a real limit.",
    trigger: "Typing",
    timing: [
      ["Ring, if you add it", "fast", "out"],
      ["Announce after pause", "1000ms", ""],
    ],
    html: `<div class="reply-character-counter" id="bio-counter" data-reply="character-counter" data-reply-max="60">
  <label class="reply-label" for="bio">Short bio</label>
  <textarea class="reply-input" id="bio" rows="2">Designer, part-time beekeeper, and maker of tiny ceramics.</textarea>
  <div class="reply-character-counter__status">
    <span class="reply-character-counter__text"></span>
  </div>
</div>`,
    js: `createCharacterCounter(document.querySelector('#bio-counter'));`,
    jsx: `<CharacterCounter label="Short bio" name="bio" max={60} />`,
    jsxImport: "CharacterCounter",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCharacterCounter } from 'small-replies';

const bio = ref('Designer, part-time beekeeper, and maker of tiny ceramics.');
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
    </div>
  </div>
</template>`,
    svelte: `<script>
  import { createCharacterCounter } from 'small-replies';

  let bio = $state('Designer, part-time beekeeper, and maker of tiny ceramics.');
</script>

<div {@attach (el) => createCharacterCounter(el, { max: 60 }).destroy} class="reply-character-counter">
  <label class="reply-label" for="bio">Short bio</label>
  <textarea bind:value={bio} class="reply-input" id="bio" rows="2"></textarea>
  <div class="reply-character-counter__status">
    <span class="reply-character-counter__text"></span>
  </div>
</div>`,
    options: [
      [
        "max",
        "number",
        "140",
        "The limit. An emoji usually counts as one.",
        "data-reply-max",
      ],
      [
        "warnAt",
        "number",
        "a tenth of `max`, at least 5",
        "How many characters are left when the count and the announcements start.",
      ],
      [
        "messages",
        "{ limit, left, over, spokenLeft, spokenOver }",
        '"Up to 60 characters", "12 left", "3 over", "12 characters left", "3 characters over"',
        "Functions that take the number and return the text. `limit` describes the field, `left` and `over` are shown, and the spoken ones are announced.",
      ],
    ],
    returns: [["update()", "Recounts after you change the text from code."]],
    props: [
      ["label", "string", "required", "The field label."],
      ["rows", "number", "3", "Height of the text area."],
      [
        "ring",
        "boolean",
        "false",
        "Also shows the length as a ring that fills.",
      ],
    ],
    markupNote:
      'To always show the length, add a ring after the text:\n\n```html\n<svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">\n  <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>\n</svg>\n```',
    a11y: [
      "The limit is in the field's description, so it is read on focus.",
      "The count is announced only near the limit and after a pause, not on every key.",
      "Typing past the limit is allowed and marked `aria-invalid`, so pasted text is never cut off unnoticed.",
      "Reduced motion: the ring steps instead of gliding.",
    ],
  },

  {
    category: "inputs",
    id: "password-field",
    title: "Password field",
    css: ["validated-form", "password-field"],
    create: "createPasswordField",
    auto: "password-field",
    react: "PasswordField.jsx",
    purpose:
      "Checks off each requirement while people type, and lets them see what they typed.",
    use: "Choosing a new password. For signing in, leave out the requirements and keep the Show button.",
    trigger: "Typing; click on Show; leaving the field with something missing",
    timing: [
      ["Check", "base", "spring"],
      ["Color", "fast", "out"],
      ["Announce after pause", "1000ms", ""],
    ],
    html: `<div class="reply-password-field reply-field" id="password-field" data-reply="password-field">
  <label class="reply-label" for="new-password">New password</label>
  <div class="reply-password-field__control reply-field__control">
    <input class="reply-input" id="new-password" name="password" type="password" autocomplete="new-password" required>
    <button type="button" class="reply-password-field__reveal">Show</button>
  </div>
  <ul class="reply-password-field__rules">
    <li data-reply-rule=".{12,}">At least 12 characters</li>
    <li data-reply-rule="[A-Z]">A capital letter</li>
    <li data-reply-rule="[0-9]">A number</li>
  </ul>
  <div class="reply-field__error"><span></span></div>
</div>`,
    js: `createPasswordField(document.querySelector('#password-field'));`,
    jsx: `<ValidatedForm onSubmit={(data) => savePassword(data.get('password'))}>
  <PasswordField label="New password" name="password" required
    rules={[
      { label: 'At least 12 characters', pattern: '.{12,}' },
      { label: 'A capital letter', pattern: '[A-Z]' },
      { label: 'A number', pattern: '[0-9]' },
    ]} />
  <LoadingButton type="submit">Save password</LoadingButton>
</ValidatedForm>`,
    jsxImport: "LoadingButton, PasswordField, ValidatedForm",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createPasswordField } from 'small-replies';

const root = ref(null);
let field;
onMounted(() => {
  field = createPasswordField(root.value);
});
onBeforeUnmount(() => field.destroy());
</script>

<template>
  <div ref="root" class="reply-password-field reply-field">
    <label class="reply-label" for="new-password">New password</label>
    <div class="reply-password-field__control reply-field__control">
      <input class="reply-input" id="new-password" name="password" type="password" autocomplete="new-password" required>
      <button type="button" class="reply-password-field__reveal">Show</button>
    </div>
    <ul class="reply-password-field__rules">
      <li data-reply-rule=".{12,}">At least 12 characters</li>
      <li data-reply-rule="[A-Z]">A capital letter</li>
      <li data-reply-rule="[0-9]">A number</li>
    </ul>
    <div class="reply-field__error"><span></span></div>
  </div>
</template>`,
    svelte: `<script>
  import { createPasswordField } from 'small-replies';
</script>

<div {@attach (el) => createPasswordField(el).destroy} class="reply-password-field reply-field">
  <label class="reply-label" for="new-password">New password</label>
  <div class="reply-password-field__control reply-field__control">
    <input class="reply-input" id="new-password" name="password" type="password" autocomplete="new-password" required>
    <button type="button" class="reply-password-field__reveal">Show</button>
  </div>
  <ul class="reply-password-field__rules">
    <li data-reply-rule={'.{12,}'}>At least 12 characters</li>
    <li data-reply-rule="[A-Z]">A capital letter</li>
    <li data-reply-rule="[0-9]">A number</li>
  </ul>
  <div class="reply-field__error"><span></span></div>
</div>`,
    options: [
      [
        "messages",
        "{ show, hide, showLabel, hideLabel, shown, hidden, met, unmet, progress, error }",
        '"Show", "Hide", "Show password", "Hide password", "Password is visible", "Password is hidden", "met", "not met", "1 of 3 requirements met", "This password doesn’t meet every requirement yet."',
        "`progress` is a function that takes how many are met and the total. The labels are the names of the button for screen readers, `shown`, `hidden` and `progress` are announced, and `met` and `unmet` are read after each requirement.",
      ],
    ],
    returns: [
      ["update()", "Checks again after you change the value from code."],
    ],
    props: [
      ["label", "string", "required", "The field label."],
      [
        "rules",
        "{ label, pattern }[]",
        "[]",
        "The requirements. `pattern` is a regular expression, as text.",
      ],
      [
        "error",
        "string",
        "the default message",
        "Shown in a `ValidatedForm` when the password is missing or not finished.",
      ],
      ["reveal", "boolean", "true", "The Show button."],
    ],
    markupNote:
      "Each `data-reply-rule` is a regular expression that has to match somewhere in the password, so `[0-9]` means it contains a number. The list and the Show button are optional.\n\nIn a [validated form](../validated-form/README.md), keep the `reply-field` classes and the error row, or there is no place for the message.",
    optionsNote:
      'Unmet requirements make the input invalid for the browser, so they stop a plain form too. In a [validated form](../validated-form/README.md), the form shows the message and moves focus. Put rules that need other data, such as "not your email address", in its `validators`.',
    a11y: [
      'The requirements are in the field\'s description, each with "met" or "not met" in words.',
      "After a pause in typing, the number of met requirements is announced. The password itself never is.",
      "Nothing is marked as wrong while people type. Unmet requirements turn red only after they leave the field.",
      "A press on Show keeps the cursor in the field, and the button changes its name to say what it does next.",
      "The password is hidden again on submit, and never sent to a spell checker while it shows.",
      "Pasting and password managers work as usual.",
      "Reduced motion: the check fades in without growing.",
      "Check the password again on the server.",
    ],
  },

  {
    category: "inputs",
    id: "file-upload",
    title: "File upload",
    css: ["progress-bar", "file-upload"],
    create: "createFileUpload",
    react: "FileUpload.jsx",
    purpose: "Shows that a file was accepted, and how far along it is.",
    use: "Attachments and imports that upload right away. To send files together with a form, a plain file input is enough.",
    trigger: "File dropped or chosen",
    timing: [
      ["File appears", "base", "out"],
      ["Progress", "slow", "out"],
      ["File leaves", "fast", "in"],
    ],
    html: `<div class="reply-file-upload" id="attachments">
  <label class="reply-file-upload__zone">
    <span><strong>Drop files here, or choose them</strong><br>
    <span class="reply-file-upload__hint">Images and PDFs, up to 5 MB</span></span>
    <input type="file" multiple accept="image/*,.pdf">
  </label>
  <ul class="reply-file-upload__list"></ul>
</div>
<label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" id="attachments-fail"> Make the next upload fail</label>`,
    js: `const fail = document.querySelector('#attachments-fail');

createFileUpload(document.querySelector('#attachments'), {
  maxSize: 5_000_000,
  // Your request. fetch() cannot tell how much was sent, so use XMLHttpRequest:
  // xhr.upload.onprogress = (event) => onProgress((event.loaded / event.total) * 100);
  upload: async (file, { signal, onProgress }) => {
    const breaks = fail.checked;
    fail.checked = false;
    for (let percent = 0; percent <= 100; percent += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      signal.throwIfAborted();
      if (breaks && percent === 60) throw new Error('Demo: connection lost');
      onProgress(percent);
    }
    return \`/files/\${file.name}\`; // onChange gets this as result
  },
  onError: () => {}, // your logging
  onChange: (files) => console.log(files.map(({ result }) => result)),
});`,
    jsx: `// uploadFile returns a promise. Reject it when the upload fails.
<FileUpload
  accept="image/*,.pdf" maxSize={5_000_000} hint="Images and PDFs, up to 5 MB"
  upload={(file, { signal, onProgress }) => uploadFile(file, signal, onProgress)}
  onChange={(files) => setAttachments(files.map(({ result }) => result))}
>
  Drop files here, or choose them
</FileUpload>`,
    jsxImport: "FileUpload",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createFileUpload } from 'small-replies';

// Your request. fetch() cannot tell how much was sent, so this uses XMLHttpRequest.
const upload = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  xhr.upload.onprogress = (event) => onProgress((event.loaded / event.total) * 100);
  xhr.onload = () => (xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(xhr.statusText)));
  xhr.onerror = () => reject(new Error('No connection'));
  signal.addEventListener('abort', () => xhr.abort());
  xhr.open('POST', '/files');
  xhr.send(file);
});

const attachments = ref([]);
const root = ref(null);
let files;
onMounted(() => {
  files = createFileUpload(root.value, {
    upload,
    maxSize: 5_000_000,
    onChange: (uploaded) => { attachments.value = uploaded.map(({ result }) => result); },
  });
});
onBeforeUnmount(() => files.destroy()); // stops what is still uploading
</script>

<template>
  <div ref="root" class="reply-file-upload">
    <label class="reply-file-upload__zone">
      <span><strong>Drop files here, or choose them</strong><br>
      <span class="reply-file-upload__hint">Images and PDFs, up to 5 MB</span></span>
      <input type="file" multiple accept="image/*,.pdf">
    </label>
    <ul class="reply-file-upload__list"></ul>
  </div>
</template>`,
    svelte: `<script>
  import { createFileUpload } from 'small-replies';

  // Your request. fetch() cannot tell how much was sent, so this uses XMLHttpRequest.
  const upload = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (event) => onProgress((event.loaded / event.total) * 100);
    xhr.onload = () => (xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(xhr.statusText)));
    xhr.onerror = () => reject(new Error('No connection'));
    signal.addEventListener('abort', () => xhr.abort());
    xhr.open('POST', '/files');
    xhr.send(file);
  });

  let attachments = $state([]);
  const fileUpload = (el) => createFileUpload(el, {
    upload,
    maxSize: 5_000_000,
    onChange: (uploaded) => { attachments = uploaded.map(({ result }) => result); },
  }).destroy; // stops what is still uploading
</script>

<div {@attach fileUpload} class="reply-file-upload">
  <label class="reply-file-upload__zone">
    <span><strong>Drop files here, or choose them</strong><br>
    <span class="reply-file-upload__hint">Images and PDFs, up to 5 MB</span></span>
    <input type="file" multiple accept="image/*,.pdf">
  </label>
  <ul class="reply-file-upload__list"></ul>
</div>`,
    options: [
      [
        "upload",
        "(file, { signal, onProgress }) => Promise",
        "required",
        "Uploads one file. Reject when it fails. `signal` aborts when people cancel, and `onProgress` takes 0 to 100.",
      ],
      [
        "onChange",
        "(files) => void",
        "–",
        "Receives `[{ file, result }]`: every uploaded file still in the list, with what `upload` resolved to.",
      ],
      [
        "onError",
        "(error, file) => void",
        "logs to the console",
        "Runs when an upload fails, for your own logging.",
      ],
      [
        "maxSize",
        "number",
        "–",
        "Largest size in bytes. Larger files are refused, and the list says why.",
      ],
      [
        "parallel",
        "number",
        "3",
        "How many upload at the same time. The rest wait.",
      ],
      [
        "messages",
        "{ added, finished, waiting, done, error, wrongType, tooLarge, cancel, retry, remove }",
        "English texts",
        "Every text it shows or announces. `added` and `finished` get a count, and `tooLarge` gets the limit in words.",
      ],
    ],
    returns: [["add(files)", "Adds files from elsewhere, such as a paste."]],
    props: [
      ["children", "ReactNode", "required", "The text of the drop area."],
      [
        "hint",
        "ReactNode",
        "–",
        "A line below it, such as the types and size you accept.",
      ],
      ["accept", "string", "–", "As on a file input."],
      [
        "multiple",
        "boolean",
        "true",
        "With `false`, a new file replaces the old one.",
      ],
      ["disabled", "boolean", "false", "Turns the file input off."],
    ],
    markupNote: "Put `accept` and `multiple` on the file input.",
    optionsNote:
      "Browsers use `accept` only in their file picker, so this also checks dropped files. Your server still has to check every file: these checks help people, they do not protect you.\n\nRemoving an uploaded file takes it out of the list and calls `onChange`. It does not delete it on your server.",
    a11y: [
      "A native file input covers the area, so click, tap, Enter and Space all open the file picker. Dropping is only a shortcut.",
      "Each file has a named progress bar and named buttons.",
      "Announces how many files were added, each failure at once, and once when everything is uploaded.",
      "Focus moves to the next file when one is removed, and from the last one to the file input.",
      "A file dropped next to the area does nothing, instead of replacing the page.",
      "Reduced motion: files fade, and the bar jumps to its value.",
    ],
  },

  {
    category: "status",
    id: "toast",
    title: "Toast",
    css: ["toast"],
    create: "createToaster",
    react: "Toast.jsx",
    purpose: "Reports the result of an action without interrupting.",
    use: "Outcomes that happen away from where people are looking. Put form errors next to the field instead.",
    trigger: "An action completes or fails",
    timing: [
      ["Enter", "base", "out"],
      ["Older ones make room", "base", "out"],
      ["Exit", "fast", "in"],
      ["New text in an updated toast", "fast", "out"],
      ["Time on screen", "5000ms", ""],
    ],
    html: `<button type="button" class="reply-button reply-button--quiet" id="toast-success">Success</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-error">Error</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-undo">With undo</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-task">Follow a task</button>`,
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
});
document.querySelector('#toast-task').addEventListener('click', () => {
  const report = new Promise((resolve) => setTimeout(() => resolve(12), 2000)); // your request
  toast.promise(report, {
    loading: 'Exporting report',
    success: (pages) => \`Report ready, \${pages} pages\`,
    error: 'Couldn’t export the report. Try again.',
  });
});`,
    jsx: `// Once, near the root of the app:
<ToastProvider><App /></ToastProvider>

// Anywhere inside it:
const toast = useToast();
toast.success('Invitation sent');

// One toast from start to finish:
toast.promise(exportReport(), {
  loading: 'Exporting report',
  success: 'Report ready',
  error: 'Couldn’t export the report. Try again.',
});`,
    jsxImport: "ToastProvider, useToast",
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
    optionsIntro:
      "In React, they are props of `<ToastProvider>`.",
    notInReact: ["container"],
    reactHook: "useToast",
    reactNote:
      "Put one `<ToastProvider>` near the root of the app. Any component inside it can call `useToast()`.",
    options: [
      [
        "container",
        "HTMLElement",
        "document.body",
        "Where the stack is added.",
      ],
      [
        "max",
        "number",
        "4",
        "How many toasts show at once. To make room, the oldest timed toast leaves. If all are errors, have an action or are being read, the new one waits.",
      ],
      [
        "messages",
        "{ label, dismiss }",
        '"Notifications", "Dismiss notification"',
        "Names the region and the close button for screen readers.",
      ],
    ],
    returns: [
      [
        "show({ message, type, duration, action, onEnd })",
        "Shows a toast and returns `{ dismiss, update }`. `type` is `info`, `success`, `error` or `loading`. `duration` is in ms: 5000 by default, or 0 (stays until dismissed) for errors, loading and toasts with an action. `action` is `{ label, onClick }`. `onEnd({ actionUsed })` runs once, however the toast ends, also when the page closes: see [undo](../undo/README.md).",
      ],
      [
        "success(message, options)",
        "Shortcut for `show` with `type: 'success'`.",
      ],
      ["error(message, options)", "Shortcut for `show` with `type: 'error'`."],
      [
        "promise(work, { loading, success, error, onError })",
        "Follows one task in one toast. `success` and `error` are texts, or functions that get the result or the error. If people close it early, a success stays away, but a failure still shows. `onError` is for your own logging. Returns `{ dismiss, update }`.",
      ],
    ],
    optionsNote:
      "`update({ message, type, duration, action })` changes only what you pass, and the time starts again. Set `action: undefined` to take the button away. Once a toast is gone, `update()` does nothing.",
    a11y: [
      "Success is announced politely, errors immediately. Focus never moves to a toast.",
      "Errors and toasts with an action stay until dismissed. The rest pause while hovered or focused.",
      "While a modal `<dialog>` is open the stack moves inside it, so it stays visible and reachable.",
      "An updated toast is announced again, keeps its place, and keeps focus.",
      "Escape dismisses the focused toast, and focus goes to the next toast or back where it was.",
      "Reduced motion: fades only.",
    ],
  },

  {
    category: "status",
    id: "progress-bar",
    title: "Progress bar",
    css: ["progress-bar"],
    create: "createProgressBar",
    react: "ProgressBar.jsx",
    purpose: "Shows how far along a long task is.",
    use: "Uploads, imports and anything over about 10 seconds.",
    trigger: "Progress events",
    timing: [
      ["Fill", "slow", "out"],
      ["Complete color", "base", "out"],
      ["Unknown length", "loop × 1.75", "in-out"],
    ],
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
    element: {
      files: ["progress-bar", "button"],
      html: `<reply-progress-bar label="Uploading photos" value="35"></reply-progress-bar>
<reply-button quiet id="start-upload">Upload</reply-button>
<reply-button quiet id="unknown-length">Unknown length</reply-button>`,
      js: `const progress = document.querySelector('reply-progress-bar');
progress.messages = { complete: 'Photos uploaded' };

let ticking;
document.querySelector('#start-upload').addEventListener('click', () => {
  progress.value = 0;
  clearInterval(ticking);
  ticking = setInterval(() => {
    progress.value += 20;
    if (progress.value >= 100) clearInterval(ticking);
  }, 500);
});
document.querySelector('#unknown-length').addEventListener('click', () => {
  clearInterval(ticking);
  progress.value = null;
});`,
    },
    jsx: `<ProgressBar label="Uploading photos" value={percent} />
<ProgressBar label="Preparing" value={null} />`,
    jsxImport: "ProgressBar",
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
      [
        "value",
        "number or null",
        "0",
        "Starting value, 0 to 100. `null` means the length is unknown.",
      ],
      [
        "messages",
        "{ complete }",
        '"Done"',
        "Announced at 100. Set it to `''` to skip it.",
      ],
    ],
    returns: [
      ["set(value)", "Moves to a value from 0 to 100, or `null` for unknown."],
    ],
    props: [
      ["label", "string", "required", "Names the bar for screen readers."],
    ],
    a11y: [
      '`role="progressbar"` with a name and a current value. The value is removed when the length is unknown.',
      "Completion is announced once.",
      "Reduced motion: the bar steps, and the unknown state pulses.",
    ],
  },

  {
    category: "status",
    id: "skeleton",
    title: "Skeleton",
    css: ["skeleton"],
    create: "createSkeleton",
    react: "Skeleton.jsx",
    purpose:
      "Holds the layout while content loads, and tells loading, empty and broken apart.",
    use: "Content whose shape you know. Loads faster than `delay` never show it.",
    trigger: "Data request starts and ends",
    timing: [
      ["Content fade in", "base", "out"],
      ["Wait before showing", "200ms", ""],
      ["Shimmer", "loop × 2", "linear"],
    ],
    html: `<div id="profile">
  <div class="reply-skeleton__placeholder" aria-hidden="true">
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line reply-skeleton__line--short"></div>
  </div>
  <div class="reply-skeleton__content" hidden>
    <p>You closed 12 tasks this week. The last 3 are holding out for Friday.</p>
  </div>
  <div class="reply-skeleton__empty" hidden>
    <p>Nothing closed this week. Finished tasks show up here.</p>
  </div>
  <div class="reply-skeleton__error" hidden>
    <p>Couldn’t load your week.</p>
    <button type="button" class="reply-button reply-button--quiet" id="retry-profile">Try again</button>
  </div>
</div>
<button type="button" class="reply-button reply-button--quiet" id="load-ready">Load</button>
<button type="button" class="reply-button reply-button--quiet" id="load-empty">Load nothing</button>
<button type="button" class="reply-button reply-button--quiet" id="load-error">Fail</button>`,
    js: `const skeleton = createSkeleton(document.querySelector('#profile'));

let timer;
function load(result) { // 'ready', 'empty' or 'error'
  skeleton.set('loading');
  clearTimeout(timer);
  timer = setTimeout(() => skeleton.set(result), 1800); // when your data arrives
}
document.querySelector('#load-ready').addEventListener('click', () => load('ready'));
document.querySelector('#load-empty').addEventListener('click', () => load('empty'));
document.querySelector('#load-error').addEventListener('click', () => load('error'));
document.querySelector('#retry-profile').addEventListener('click', () => load('ready'));
load('ready');`,
    jsx: `// 'loading', 'ready', 'empty' or 'error'
<Skeleton
  state={state} lines={3}
  empty={<p>Nothing closed this week. Finished tasks show up here.</p>}
  error={<><p>Couldn’t load your week.</p><Button quiet onClick={load}>Try again</Button></>}
>
  <p>{summary}</p>
</Skeleton>

// When it can only load or be ready, this is enough:
<Skeleton loading={isLoading}><p>{summary}</p></Skeleton>`,
    jsxImport: "Button, Skeleton",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createSkeleton } from 'small-replies';

const state = ref('loading');
const summary = ref('');
// Your request. Throw if the response is not ok.
const fetchSummary = async () => 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
async function load() {
  state.value = 'loading';
  try {
    summary.value = await fetchSummary();
    state.value = summary.value ? 'ready' : 'empty';
  } catch {
    state.value = 'error';
  }
}

const root = ref(null);
let skeleton;
onMounted(() => {
  skeleton = createSkeleton(root.value);
  load();
});
onBeforeUnmount(() => skeleton.destroy());
watch(state, (value) => skeleton.set(value));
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
    <div class="reply-skeleton__empty" hidden>
      <p>Nothing closed this week. Finished tasks show up here.</p>
    </div>
    <div class="reply-skeleton__error" hidden>
      <p>Couldn’t load your week.</p>
      <button type="button" class="reply-button reply-button--quiet" @click="load">Try again</button>
    </div>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="load">Load again</button>
</template>`,
    svelte: `<script>
  import { onMount } from 'svelte';
  import { createSkeleton } from 'small-replies';

  let status = $state('loading');
  let summary = $state('');
  // Your request. Throw if the response is not ok.
  const fetchSummary = async () => 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
  async function load() {
    status = 'loading';
    try {
      summary = await fetchSummary();
      status = summary ? 'ready' : 'empty';
    } catch {
      status = 'error';
    }
  }
  onMount(load);

  function skeleton(el) {
    const instance = createSkeleton(el);
    $effect(() => { instance.set(status); });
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
  <div class="reply-skeleton__empty" hidden>
    <p>Nothing closed this week. Finished tasks show up here.</p>
  </div>
  <div class="reply-skeleton__error" hidden>
    <p>Couldn’t load your week.</p>
    <button type="button" class="reply-button reply-button--quiet" onclick={load}>Try again</button>
  </div>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={load}>Load again</button>`,
    options: [
      ["loading", "boolean", "true", "Whether to start with the placeholder. In React it is `false` by default, and changing it switches between the two."],
      [
        "state",
        "'loading' | 'ready' | 'empty' | 'error'",
        "–",
        "Where to start, instead of `loading`.",
      ],
      [
        "messages",
        "{ loaded, empty, error }",
        '"Loaded"',
        "Announced when that state appears. Without `empty` and `error`, the words on the page are announced. Set one to `''` to skip it.",
      ],
      [
        "delay",
        "number",
        "200",
        "How long to wait before the shapes appear, in ms. Their space is held from the start.",
      ],
      [
        "minDuration",
        "number",
        "400",
        "Shortest time the shapes show once they have appeared, in ms, so they never flash.",
      ],
    ],
    returns: [
      [
        "set(state)",
        "Shows `loading`, `ready`, `empty` or `error`. The last two need their part in the markup.",
      ],
      [
        "setLoading(isLoading)",
        "Shows the placeholder (`true`) or the content (`false`).",
      ],
    ],
    props: [
      ["lines", "number", "3", "How many placeholder lines to draw."],
      ["empty", "ReactNode", "–", "Shown in the state `empty`."],
      ["error", "ReactNode", "–", "Shown in the state `error`."],
    ],
    optionsNote:
      "The parts `empty` and `error` are optional. Say in `empty` how to get the first item, and give `error` a way to try again. An empty result is not an error, so it is never red.",
    a11y: [
      "The container has `aria-busy`; the placeholder shapes are hidden from screen readers.",
      "Announces once when content is ready. Pass `messages: { loaded: '' }` when several load together.",
      "An error is announced at once, and an empty result politely.",
      'If the focused button goes away, as "Try again" does, focus moves to the container.',
      "Reduced motion: the shapes stay still.",
    ],
  },

  {
    category: "status",
    id: "pull-to-refresh",
    title: "Pull to refresh",
    css: ["pull-to-refresh"],
    create: "createPullToRefresh",
    react: "PullToRefresh.jsx",
    purpose: "Refreshes a feed with a gesture that follows the finger.",
    use: "Touch-first feeds and inboxes, together with a refresh button.",
    trigger: "Pull the list down past 64px from its top",
    timing: [
      ["Settle", "slow", "out"],
      ["Spinner turn", "loop", "linear"],
      ["Result stays", "600ms", ""],
      ["While pulling", "0ms", ""],
    ],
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
    jsxImport: "Button, PullToRefresh",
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
      [
        "onRefresh",
        "() => Promise",
        "does nothing",
        "Fetches the new content. Resolve to `{ message }`, such as `3 new`, to show that instead of `messages.done`.",
      ],
      [
        "onError",
        "(error) => void",
        "logs to the console",
        "Runs when the promise rejects, for your own logging.",
      ],
      [
        "threshold",
        "number",
        "64",
        "How far the list must move before letting go refreshes it, in px. The list resists, so 64 takes about 100px of finger travel. It never moves more than 120.",
      ],
      ["mouse", "boolean", "false", "Also allows dragging with a mouse."],
      [
        "messages",
        "{ loading, done, error }",
        '"Refreshing", "Updated", "Couldn’t refresh. Try again."',
        "Announced to screen readers. `done` also shows above the list for a moment, and `error` after the list. Set `done` to `''` to skip it.",
      ],
    ],
    returns: [
      ["refresh()", "Refreshes. Call it from your visible refresh button."],
    ],
    props: [
      [
        "label",
        "string",
        "required",
        "Names the scroll area for screen readers.",
      ],
      [
        "controls",
        "ref",
        "–",
        "Receives `{ refresh }`, for your refresh button.",
      ],
    ],
    a11y: [
      "The gesture needs a visible button that does the same thing (WCAG 2.5.7).",
      "Sideways swipes are left alone, so carousels inside the list still work.",
      "Announces refreshing, then the result, and sets `aria-busy`.",
      "A failed refresh also shows a message after the list. It stays until the next try; set it with `messages.error`.",
      "The scroll area is focusable, so keyboard users can scroll it.",
      "Reduced motion: still follows the finger, but snaps back instead of gliding.",
    ],
  },

  {
    category: "status",
    id: "autosave-status",
    title: "Autosave status",
    css: ["autosave-status"],
    create: "createAutosaveStatus",
    react: "AutosaveStatus.jsx",
    purpose:
      "Saves while people work, and always says whether their work is safe.",
    use: "Notes, drafts and long forms without a Save button. For a single setting, use a toggle.",
    trigger: "A pause in typing",
    timing: [
      ["Check draw", "base", "out"],
      ["Pause before saving", "1000ms", ""],
    ],
    html: `<label class="reply-label" for="draft">Note</label>
<textarea class="reply-input" id="draft" rows="2">Buy a new smoker for the bees.</textarea>
<div class="reply-autosave-status" id="draft-status">
  <span class="reply-autosave-status__icon" aria-hidden="true"></span>
  <span class="reply-autosave-status__text"></span>
  <button type="button" class="reply-autosave-status__retry" hidden>Try again</button>
</div>
<label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" id="draft-fail"> Make the next save fail</label>`,
    js: `const draft = document.querySelector('#draft');
const fail = document.querySelector('#draft-fail');

const autosave = createAutosaveStatus(document.querySelector('#draft-status'), {
  save: async (text) => {
    await new Promise((resolve) => setTimeout(resolve, 600)); // your request
    if (!fail.checked) return;
    fail.checked = false;
    throw new Error('Demo: could not save');
  },
  onError: () => {}, // your logging
});
draft.addEventListener('input', () => autosave.change(draft.value));`,
    jsx: `// saveDraft returns a promise. Reject it when saving fails.
<textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
<AutosaveStatus value={draft} save={(text) => saveDraft(text)} />`,
    jsxImport: "AutosaveStatus",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createAutosaveStatus } from 'small-replies';

const draft = ref('Buy a new smoker for the bees.');
const root = ref(null);
let autosave;
onMounted(() => {
  autosave = createAutosaveStatus(root.value, {
    save: (text) => new Promise((resolve) => setTimeout(resolve, 600)), // your request
  });
});
onBeforeUnmount(() => autosave.destroy()); // also saves the last change
watch(draft, (text) => autosave.change(text));
</script>

<template>
  <label class="reply-label" for="draft">Note</label>
  <textarea v-model="draft" class="reply-input" id="draft" rows="2"></textarea>
  <div ref="root" class="reply-autosave-status">
    <span class="reply-autosave-status__icon" aria-hidden="true"></span>
    <span class="reply-autosave-status__text"></span>
    <button type="button" class="reply-autosave-status__retry" hidden>Try again</button>
  </div>
</template>`,
    svelte: `<script>
  import { createAutosaveStatus } from 'small-replies';

  let autosave;
  const status = (el) => {
    autosave = createAutosaveStatus(el, {
      save: (text) => new Promise((resolve) => setTimeout(resolve, 600)), // your request
    });
    return autosave.destroy; // also saves the last change
  };
</script>

<label class="reply-label" for="draft">Note</label>
<textarea class="reply-input" id="draft" rows="2" oninput={(event) => autosave.change(event.currentTarget.value)}>Buy a new smoker for the bees.</textarea>
<div {@attach status} class="reply-autosave-status">
  <span class="reply-autosave-status__icon" aria-hidden="true"></span>
  <span class="reply-autosave-status__text"></span>
  <button type="button" class="reply-autosave-status__retry" hidden>Try again</button>
</div>`,
    options: [
      [
        "save",
        "(value) => Promise",
        "required",
        "Saves the newest value. Return a promise that rejects when it fails.",
      ],
      [
        "onError",
        "(error) => void",
        "logs to the console",
        "Runs when a save fails, for your own logging.",
      ],
      [
        "delay",
        "number",
        "1000",
        "How long a pause has to be before it saves, in ms. Someone who never pauses is saved every 10 seconds.",
      ],
      [
        "warnOnLeave",
        "boolean",
        "true",
        "Lets the browser ask before people leave the page with unsaved work.",
      ],
      [
        "messages",
        "{ saving, saved, error, retry }",
        '"Saving…", "Saved", "Couldn’t save", "Try again"',
        "The three states, and the text of the button.",
      ],
    ],
    returns: [
      [
        "change(value)",
        "Call it on every change, with everything `save` needs.",
      ],
      [
        "flush()",
        "Saves now, such as on Ctrl+S or before you go to another page. Resolves to whether everything is saved.",
      ],
    ],
    props: [
      [
        "value",
        "any",
        "required",
        "Saved whenever it changes, but not on the first render. A new object counts as a change, so keep it in state.",
      ],
      ["controls", "ref", "–", "Receives `{ flush }`, to save at once."],
    ],
    optionsNote:
      'It shows "Saving…" from the first change, so it never says "Saved" while something is not. Saves never overlap: a change during a save goes next, and only the newest one is sent.\n\nAfter a failure, the message stays until a save works. It tries again after the next change, when the connection is back, and with the button. A waiting change is also saved when the page goes to the background, and by `destroy()`.',
    a11y: [
      'Failures are announced at once. "Saved" is announced the first time and after a failure, not after every pause.',
      "The retry button keeps focus while it tries. When it worked, focus goes back to the field.",
      "Icon and text accompany the color.",
      "There is no spinner, so nothing moves next to the text while people type.",
      "Reduced motion: the check appears at once.",
    ],
  },

  {
    category: "status",
    id: "connection-status",
    title: "Connection status",
    css: ["connection-status"],
    create: "createConnectionStatus",
    auto: "connection-status",
    react: "ConnectionStatus.jsx",
    purpose:
      "Explains why saving fails for as long as it does, then says when it works again.",
    use: "Apps where people save, send or load while they work. One per page, first in the `body`.",
    trigger: "Connection lost or back",
    timing: [
      ["Open and close", "slow", "out"],
      ["Wait before showing", "1000ms", ""],
      ["Back online stays", "2500ms", ""],
    ],
    html: `<div class="reply-connection-status" id="connection" data-reply="connection-status">
  <p class="reply-connection-status__text"></p>
</div>
<button type="button" class="reply-button reply-button--quiet" id="connection-switch">Go offline</button>`,
    js: `const connection = createConnectionStatus(document.querySelector('#connection'));

// Only for this demo: it follows the browser by itself.
let online = true;
document.querySelector('#connection-switch').addEventListener('click', (event) => {
  online = !online;
  connection.set(online);
  event.currentTarget.textContent = online ? 'Go offline' : 'Go online';
});`,
    jsx: `// Once, first in the app:
<ConnectionStatus />`,
    jsxImport: "ConnectionStatus",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createConnectionStatus } from 'small-replies';

const root = ref(null);
let connection;
onMounted(() => { connection = createConnectionStatus(root.value); });
onBeforeUnmount(() => connection.destroy());
</script>

<template>
  <div ref="root" class="reply-connection-status">
    <p class="reply-connection-status__text"></p>
  </div>
</template>`,
    svelte: `<script>
  import { createConnectionStatus } from 'small-replies';

  const connectionStatus = (el) => createConnectionStatus(el).destroy;
</script>

<div {@attach connectionStatus} class="reply-connection-status">
  <p class="reply-connection-status__text"></p>
</div>`,
    options: [
      [
        "online",
        "boolean",
        "what the browser says",
        "Whether it starts online. In React, change it to say what your own requests found.",
      ],
      [
        "delay",
        "number",
        "1000",
        "How long it is offline before it says so, in ms. A shorter drop goes unnoticed.",
      ],
      [
        "backFor",
        "number",
        "2500",
        "How long the message stays once it is back, in ms.",
      ],
      [
        "onChange",
        "(online) => void",
        "–",
        "Runs at once on every change, also when nothing shows. Use it to pause and resume your requests.",
      ],
      [
        "messages",
        "{ offline, online }",
        '"You’re offline", "You’re back online"',
        'Say what happens to unsaved work, if you know it: "You’re offline. Changes are kept on this device."',
      ],
    ],
    returns: [
      ["set(online)", "For when your requests know more than the browser."],
    ],
    optionsNote:
      "Browsers only know whether there is a network, not whether your server answers.",
    markupNote:
      "When requests keep failing on a working network, call `set(false)`, and `set(true)` once one works.",
    a11y: [
      "Both messages are announced politely. Focus never moves.",
      "It opens above the page content and pushes it down, so it covers nothing, and stays in view while people scroll.",
      "Icon and text accompany the color.",
      "Reduced motion: it appears at once.",
    ],
  },

  {
    category: "status",
    id: "notification-badge",
    title: "Notification badge",
    css: ["notification-badge"],
    create: "createNotificationBadge",
    auto: "notification-badge",
    react: "NotificationBadge.jsx",
    purpose: "Pops once when something new arrives, then stays still.",
    use: "New messages or tasks behind a button or link. If it can’t wait, use a toast.",
    trigger: "Count goes up",
    timing: [
      ["Pop", "base", "spring"],
      ["Leave at 0", "fast", "in"],
    ],
    html: `<button type="button" class="reply-button reply-button--quiet" id="inbox">Inbox <span class="reply-notification-badge" data-reply="notification-badge" data-reply-count="2"></span></button>
<button type="button" class="reply-button reply-button--quiet" id="new-message">Send a message</button>`,
    js: `const inbox = document.querySelector('#inbox');
const badge = createNotificationBadge(inbox.querySelector('.reply-notification-badge'));

let unread = 2;
document.querySelector('#new-message').addEventListener('click', () => badge.set(unread += 1));
inbox.addEventListener('click', () => badge.set(unread = 0));`,
    element: {
      files: ["notification-badge", "button"],
      html: `<reply-button quiet id="open-inbox">Inbox <reply-notification-badge count="2"></reply-notification-badge></reply-button>
<reply-button quiet id="send-message">Send a message</reply-button>`,
      js: `const badge = document.querySelector('reply-notification-badge');
document.querySelector('#send-message').addEventListener('click', () => { badge.count += 1; });
document.querySelector('#open-inbox').addEventListener('click', () => { badge.count = 0; });`,
    },
    jsx: `<Button quiet onClick={openInbox}>
  Inbox <NotificationBadge count={unread} />
</Button>`,
    jsxImport: "Button, NotificationBadge",
    vue: `<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createNotificationBadge } from 'small-replies';

const unread = ref(2);
const root = ref(null);
let badge;
onMounted(() => { badge = createNotificationBadge(root.value, { count: unread.value }); });
onBeforeUnmount(() => badge.destroy());
watch(unread, (count) => badge.set(count));
</script>

<template>
  <button type="button" class="reply-button reply-button--quiet" @click="unread = 0">
    Inbox <span ref="root" class="reply-notification-badge"></span>
  </button>
  <button type="button" class="reply-button reply-button--quiet" @click="unread += 1">Send a message</button>
</template>`,
    svelte: `<script>
  import { untrack } from 'svelte';
  import { createNotificationBadge } from 'small-replies';

  let unread = $state(2);
  function badge(el) {
    const instance = createNotificationBadge(el, { count: untrack(() => unread) });
    $effect(() => { instance.set(unread); });
    return instance.destroy;
  }
</script>

<button type="button" class="reply-button reply-button--quiet" onclick={() => { unread = 0; }}>
  Inbox <span {@attach badge} class="reply-notification-badge"></span>
</button>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { unread += 1; }}>Send a message</button>`,
    options: [
      [
        "count",
        "number",
        "0",
        "The number to start with. At 0 the badge hides.",
        "data-reply-count",
      ],
      [
        "max",
        "number",
        "99",
        "Shows `99+` above this. Screen readers still get the number.",
      ],
      [
        "messages",
        "{ label }",
        '"3 new"',
        "`label(count)` returns the words for screen readers.",
      ],
    ],
    returns: [
      ["set(count)", "Changes the number. It only pops when it goes up."],
    ],
    a11y: [
      'Put it inside the button or link, so its name becomes "Inbox 3 new".',
      "Changes are not announced, because new items should not interrupt. Announce the ones that should with `announce()` from `small-replies`.",
      "It never repeats: several new items at once are one pop.",
      "Reduced motion: no pop, only a fade when it appears or leaves.",
    ],
  },

  {
    category: "reveal",
    id: "tabs",
    title: "Tabs",
    css: ["tabs"],
    create: "createTabs",
    auto: "tabs",
    react: "Tabs.jsx",
    purpose:
      "The indicator slides, showing how the new view relates to the last one.",
    use: "Two to six related views on one page. Use links when each view has its own URL.",
    trigger: "Click, arrow keys",
    timing: [
      ["Indicator slide", "base", "in-out"],
      ["Panel fade", "fast", "out"],
    ],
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
    element: {
      files: ["tabs"],
      html: `<reply-tabs label="Project">
  <reply-tab slot="tab" selected>Overview</reply-tab>
  <reply-tab slot="tab">Activity</reply-tab>
  <reply-tab slot="tab">Team members</reply-tab>
  <reply-tab-panel>Due Friday. 4 of 6 milestones are done.</reply-tab-panel>
  <reply-tab-panel>2 files were updated this morning.</reply-tab-panel>
  <reply-tab-panel>3 editors, and 1 viewer with opinions.</reply-tab-panel>
</reply-tabs>`,
      js: `document.querySelector('reply-tabs').addEventListener('reply-select', (event) => {
  console.log('Tab', event.detail.value);
});`,
    },
    jsx: `<Tabs label="Project" items={[
  { id: 'overview', label: 'Overview', content: <Overview /> },
  { id: 'activity', label: 'Activity', content: <Activity /> },
]} />`,
    jsxImport: "Tabs",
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
      [
        "onChange",
        "(value, index) => void",
        "–",
        "Runs when another tab is selected. `value` is its `data-value`, or its text. In React, it is the `id`.",
      ],
    ],
    returns: [
      [
        "select(tab, { focus })",
        "Selects a tab, by its value or its position from 0. Set `focus: true` to move focus to it too.",
      ],
    ],
    props: [
      ["items", "{ id, label, content }[]", "required", "The tabs, in order."],
      ["label", "string", "–", "Names the tab list for screen readers."],
      [
        "defaultTab",
        "string",
        "the first tab",
        "The `id` of the tab that starts selected.",
      ],
    ],
    a11y: [
      "Follows the ARIA tabs pattern; JavaScript adds the roles.",
      "Left and Right move and select, Home and End jump, Tab goes to the panel. Arrow keys flip in right-to-left layouts.",
      "Reduced motion: the indicator jumps and the panel fades.",
    ],
  },

  {
    category: "reveal",
    id: "accordion",
    title: "Accordion",
    css: ["accordion"],
    create: "createAccordion",
    auto: "accordion",
    react: "Accordion.jsx",
    purpose:
      "Opens a section in place, so people keep their position on the page.",
    use: "Secondary detail such as FAQs and advanced settings.",
    trigger: "Click, Enter, Space",
    timing: [
      ["Height", "slow", "in-out"],
      ["Content fade", "slow", "in-out"],
      ["Chevron", "slow", "in-out"],
    ],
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
    element: {
      files: ["accordion"],
      html: `<reply-accordion single heading-level="4">
  <reply-accordion-item open>
    <span slot="summary">Can I change plans later?</span>
    <p>Yes. Changes apply from your next billing date.</p>
  </reply-accordion-item>
  <reply-accordion-item>
    <span slot="summary">Who can see my projects?</span>
    <p>Only the people you invite, unless you share a public link.</p>
  </reply-accordion-item>
</reply-accordion>`,
    },
    jsx: `<Accordion single defaultOpen="plans" items={[
  { id: 'plans', title: 'Can I change plans later?', content: 'Yes.' },
  { id: 'privacy', title: 'Who can see my projects?', content: 'Only the people you invite, unless you share a public link.' },
]} />`,
    jsxImport: "Accordion",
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
      [
        "single",
        "boolean",
        "false",
        "Opening one section closes the others.",
        "data-reply-single",
      ],
      [
        "onChange",
        "(value, open, index) => void",
        "–",
        "Runs when a section opens or closes. `value` is the `data-value` of its button, or its text. In React, it is the `id`. Sections closed by `single` do not call it.",
      ],
    ],
    returns: [
      [
        "toggle(section, open)",
        "Opens or closes a section, by its value or its position from 0. Leave out `open` to switch it.",
      ],
    ],
    props: [
      [
        "items",
        "{ id, title, content }[]",
        "required",
        "The sections, in order.",
      ],
      [
        "defaultOpen",
        "string or string[]",
        "–",
        "The `id` of the section that starts open, or a list of them. With `single`, only the first opens.",
      ],
      [
        "headingLevel",
        "number",
        "3",
        "Heading level for the titles, to fit your page outline.",
      ],
    ],
    a11y: [
      "Each trigger is a real button inside a heading, with `aria-expanded` and `aria-controls`. Choose the heading level that fits your page.",
      "Closed panels are `inert`, so hidden links cannot be tabbed to.",
      "Reduced motion: opens at once with a fade.",
    ],
  },

  {
    category: "reveal",
    id: "tooltip",
    title: "Tooltip",
    css: ["tooltip"],
    create: "createTooltip",
    auto: "tooltip",
    react: "Tooltip.jsx",
    purpose: "Adds a short explanation to a control.",
    use: "Extra help only. Touch users may never see it, so nothing essential goes here.",
    trigger: "Hover for 400ms, or keyboard focus at once",
    timing: [
      ["Enter", "fast", "out"],
      ["Hover delay", "400ms", ""],
      ["Exit", "0ms", ""],
    ],
    html: `<button type="button" class="reply-button reply-button--quiet" id="export"
  data-reply="tooltip" data-reply-text="Downloads a CSV of the current view">
  Export
</button>`,
    js: `createTooltip(document.querySelector('#export'));`,
    element: {
      files: ["tooltip"],
      html: `<reply-tooltip text="Downloads a CSV of the current view">
  <button type="button" class="reply-button reply-button--quiet">Export</button>
</reply-tooltip>`,
    },
    jsx: `<Tooltip text="Downloads a CSV of the current view">
  <Button quiet>Export</Button>
</Tooltip>`,
    jsxNote:
      "The child must be one element that accepts a `ref`, such as any button in this library. A `ref` of its own keeps working.",
    jsxImport: "Button, Tooltip",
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
      ["text", "string", "–", "The explanation to show.", "data-reply-text"],
      [
        "placement",
        '"top" or "bottom"',
        '"top"',
        "Preferred side. It flips when there is no room.",
        "data-reply-placement",
      ],
      [
        "delay",
        "number",
        "400",
        "How long to hover before it opens, in ms. It opens at once on keyboard focus, and right after another tooltip.",
      ],
    ],
    returns: [
      ["show()", "Opens it."],
      ["hide()", "Closes it."],
    ],
    a11y: [
      "Linked with `aria-describedby`. The trigger still needs its own name, so give icon buttons an `aria-label`.",
      "Opens on keyboard focus, closes with Escape, and stays open while the pointer is on it (WCAG 1.4.13).",
      "Reduced motion: fades only.",
    ],
  },

  {
    category: "reveal",
    id: "dialog",
    title: "Dialog",
    css: ["button", "dialog"],
    create: "createDialog",
    react: "Dialog.jsx",
    purpose: "Asks for one answer before anything else can happen.",
    use: "Actions that cannot be undone, and short tasks that need full attention. When it can be undone, skip the question and offer undo instead.",
    trigger: "Click on the button that opens it",
    timing: [
      ["Enter", "base", "out"],
      ["Exit", "fast", "in"],
    ],
    html: `<button type="button" class="reply-button reply-button--quiet" id="delete-project">Delete project</button>

<dialog class="reply-dialog" id="confirm-delete">
  <form method="dialog">
    <h3 class="reply-dialog__title">Delete this project?</h3>
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div class="reply-dialog__actions">
      <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
      <button type="submit" class="reply-button reply-button--danger" value="delete">Delete project</button>
    </div>
  </form>
</dialog>`,
    js: `const dialog = createDialog(document.querySelector('#confirm-delete'), {
  onClose: (value) => { if (value === 'delete') console.log('Project deleted'); },
});
document.querySelector('#delete-project').addEventListener('click', () => dialog.open());`,
    element: {
      files: ["dialog", "button"],
      html: `<reply-button quiet id="remove-project">Delete project</reply-button>

<reply-dialog>
  <h3 slot="heading">Delete this project?</h3>
  <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
  <reply-button slot="footer" quiet id="keep-project">Keep it</reply-button>
  <reply-button slot="footer" danger id="really-remove">Delete project</reply-button>
</reply-dialog>`,
      js: `const confirmDelete = document.querySelector('reply-dialog');
document.querySelector('#remove-project').addEventListener('click', () => confirmDelete.show());
document.querySelector('#keep-project').addEventListener('click', () => confirmDelete.requestClose());
document.querySelector('#really-remove').addEventListener('click', () => confirmDelete.requestClose('delete'));
confirmDelete.addEventListener('reply-close', (event) => {
  if (event.detail.value === 'delete') console.log('Project deleted');
});`,
    },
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
      <Button type="submit" danger value="delete">Delete project</Button>
    </div>
  </form>
</Dialog>`,
    jsxImport: "Button, Dialog",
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
      <h3 class="reply-dialog__title">Delete this project?</h3>
      <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
      <div class="reply-dialog__actions">
        <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
        <button type="submit" class="reply-button reply-button--danger" value="delete">Delete project</button>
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
    <h3 class="reply-dialog__title">Delete this project?</h3>
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div class="reply-dialog__actions">
      <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
      <button type="submit" class="reply-button reply-button--danger" value="delete">Delete project</button>
    </div>
  </form>
</dialog>`,
    options: [
      [
        "onClose",
        "(value) => void",
        "–",
        "Runs once, when the dialog is gone. `value` is the `value` of the button that closed it, or `''` when it was dismissed.",
      ],
      [
        "closeOnBackdrop",
        "boolean",
        "`true`, or `false` with fields",
        "Whether a press outside the dialog closes it. By default, a dialog with something to fill in or choose stays open, so a stray press does not lose it.",
      ],
    ],
    returns: [
      ["open()", "Opens it as a modal. On its way out, it turns around."],
      [
        "close(value)",
        "Closes it with motion. The promise it returns resolves when the dialog is gone and focus is back.",
      ],
    ],
    props: [
      [
        "open",
        "boolean",
        "false",
        "Whether it shows. Your app owns this, so set it to `false` in `onClose`.",
      ],
      [
        "title",
        "ReactNode",
        "–",
        "The heading, which also names the dialog. Without it, pass `aria-label`.",
      ],
    ],
    a11y: [
      "Uses `<dialog>` and `showModal()`: focus stays inside, the page behind is inert, and focus returns to where it was.",
      "`.reply-dialog__title` names the dialog, unless it has its own `aria-label` or `aria-labelledby`.",
      "Focus starts on the first button or field, so put the safe choice first. In HTML, `autofocus` picks another.",
      "Escape always closes it. A press only counts as outside when it starts and ends there.",
      "Toasts move inside while it is open. Escape on a toast dismisses only the toast.",
      "Reduced motion: fades only.",
    ],
  },

  {
    category: "content-changes",
    id: "animated-list",
    title: "Animated list",
    css: ["animated-list"],
    create: "createAnimatedList",
    react: "useAnimatedList.jsx",
    purpose: "Shows which item came or went, and where the others moved.",
    use: "Tasks, carts, and lists people edit. Skip it for hundreds of items at once.",
    trigger: "Item added, removed or reordered",
    timing: [
      ["Enter", "base", "out"],
      ["Leave", "fast", "in"],
      ["Move", "slow", "out"],
    ],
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
    jsxImport: "Button, useAnimatedList",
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
      [
        "update(change)",
        "Runs `change`, which edits the list, and animates the difference. If `change` returns a promise, it waits for that first.",
      ],
      [
        "remove(item, { mutate, message })",
        'Fades an item out while the gap closes, then removes it. `mutate` replaces the default removal. `message` is announced: "Item removed" by default.',
      ],
    ],
    reactNote:
      "`useAnimatedList()` takes no options and returns `{ ref, update, remove }`. Here `remove(item, setState, { message })` takes your state change second.",
    a11y: [
      "When a focused item goes, focus moves to its neighbor, or to the list if it was the last one.",
      "Removals are announced. Give each remove button a name that includes its item.",
      "Reduced motion: items fade and nothing slides.",
    ],
  },

  {
    category: "content-changes",
    id: "reorderable-list",
    title: "Reorderable list",
    css: ["reorderable-list"],
    create: "createReorderableList",
    auto: "reorderable-list",
    react: "useReorderableList.jsx",
    purpose: "Shows what you hold, and opens a gap where it will land.",
    use: "Priorities, playlists and steps where order matters. For a list that never needs a custom order, offer sorting instead.",
    trigger: "Drag the handle, or press a move button",
    timing: [
      ["Others make room", "base", "out"],
      ["Settle", "base", "out"],
    ],
    html: `<ol class="reply-reorderable-list" id="chores" aria-label="Chores" data-reply="reorderable-list">
  <li>
    <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
    <span class="reply-reorderable-list__label">Water the plants</span>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move Water the plants up"></button>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move Water the plants down"></button>
  </li>
  <li>
    <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
    <span class="reply-reorderable-list__label">Feed the cat</span>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move Feed the cat up"></button>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move Feed the cat down"></button>
  </li>
  <li>
    <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
    <span class="reply-reorderable-list__label">Take out the trash</span>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move Take out the trash up"></button>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move Take out the trash down"></button>
  </li>
</ol>`,
    js: `createReorderableList(document.querySelector('#chores'), {
  onMove: (from, to) => console.log('Moved from', from, 'to', to), // save the new order here
});`,
    jsx: `const [chores, setChores] = useState(initialChores); // [{ id, name }]
const { ref } = useReorderableList((from, to) => setChores((all) => {
  const next = [...all];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}));

<ol ref={ref} className="reply-reorderable-list" aria-label="Chores">
  {chores.map(({ id, name }) => (
    <li key={id}>
      <span className="reply-reorderable-list__handle" aria-hidden="true" />
      <span className="reply-reorderable-list__label">{name}</span>
      <button type="button" className="reply-reorderable-list__move" data-reply-move="up" aria-label={\`Move \${name} up\`} />
      <button type="button" className="reply-reorderable-list__move" data-reply-move="down" aria-label={\`Move \${name} down\`} />
    </li>
  ))}
</ol>`,
    jsxImport: "useReorderableList",
    vue: `<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { createReorderableList } from 'small-replies';

const chores = ref([{ id: 1, name: 'Water the plants' }, { id: 2, name: 'Feed the cat' }, { id: 3, name: 'Take out the trash' }]);
const root = ref(null);
let list;
onMounted(() => {
  list = createReorderableList(root.value, {
    // Vue changes the page a moment later, so return nextTick() to wait for it.
    mutate: (from, to) => {
      chores.value.splice(to, 0, ...chores.value.splice(from, 1));
      return nextTick();
    },
  });
});
onBeforeUnmount(() => list.destroy());
</script>

<template>
  <ol ref="root" class="reply-reorderable-list" aria-label="Chores">
    <li v-for="{ id, name } in chores" :key="id">
      <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
      <span class="reply-reorderable-list__label">{{ name }}</span>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="up" :aria-label="\`Move \${name} up\`"></button>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="down" :aria-label="\`Move \${name} down\`"></button>
    </li>
  </ol>
</template>`,
    svelte: `<script>
  import { flushSync } from 'svelte';
  import { createReorderableList } from 'small-replies';

  let chores = $state([{ id: 1, name: 'Water the plants' }, { id: 2, name: 'Feed the cat' }, { id: 3, name: 'Take out the trash' }]);
  const reorderable = (el) => createReorderableList(el, {
    // flushSync: the page has to change before the list measures it again.
    mutate: (from, to) => flushSync(() => { chores.splice(to, 0, ...chores.splice(from, 1)); }),
  }).destroy;
</script>

<ol {@attach reorderable} class="reply-reorderable-list" aria-label="Chores">
  {#each chores as { id, name } (id)}
    <li>
      <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
      <span class="reply-reorderable-list__label">{name}</span>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move {name} up"></button>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move {name} down"></button>
    </li>
  {/each}
</ol>`,
    optionsIntro:
      "In React, pass them to `useReorderableList(onMove, { messages })`.",
    notInReact: ["mutate"],
    options: [
      [
        "onMove",
        "(from, to) => void",
        "–",
        "Runs after a move. Positions count from 0.",
      ],
      [
        "mutate",
        "(from, to, item) => void or Promise",
        "moves the element",
        "Changes the order on the page. Vue and Svelte need it. Return a promise if that takes a moment.",
      ],
      [
        "messages",
        "{ moved }",
        '"Moved to 2 of 3"',
        "`moved(position, total)` returns what is announced.",
      ],
    ],
    returns: [
      [
        "move(from, to)",
        "Moves an item from code. To go back when saving fails, call `move(to, from)`.",
      ],
    ],
    reactNote:
      "`useReorderableList(onMove, { messages })` returns `{ ref, move }`. `onMove` has to change the order in your state, so there is no `mutate`. The items need stable keys.",
    optionsNote:
      "Keep the move buttons. Some people cannot drag, and [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) asks for a way without it. The list has to be vertical, with one item per line.",
    a11y: [
      "Two named buttons per item do the same as dragging, with a mouse, a finger or a keyboard.",
      "The new position is announced, and the button keeps focus.",
      "At the top and bottom, the button that would do nothing is `aria-disabled`, so it keeps focus too.",
      "Escape puts the item back. Near the edge of the screen, dragging scrolls.",
      "Only the handle reacts to a drag, so touch still scrolls the list.",
      "Reduced motion: the item still follows the pointer, and the others move at once.",
    ],
  },

  {
    category: "content-changes",
    id: "undo",
    title: "Undo",
    css: ["animated-list", "toast"],
    uses: ["animated-list", "toast"],
    purpose: "Removes at once, and leaves time to change your mind.",
    use: "Deleting or archiving something you can still bring back. If a mistake would be serious, ask first with a dialog.",
    trigger: "Item removed",
    timing: [
      ["Leave", "fast", "in"],
      ["Come back", "base", "out"],
      ["Time to undo", "10000ms", ""],
    ],
    html: `<ul class="reply-animated-list" id="files" aria-label="Files">
  <li data-name="Budget">Budget <button type="button" class="reply-toast__button" aria-label="Delete Budget">Delete</button></li>
  <li data-name="Contract">Contract (locked) <button type="button" class="reply-toast__button" aria-label="Delete Contract">Delete</button></li>
  <li data-name="Floor plan">Floor plan <button type="button" class="reply-toast__button" aria-label="Delete Floor plan">Delete</button></li>
</ul>`,
    imports: "announce, createAnimatedList, createToaster",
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
    jsxImport: "Button, useAnimatedList, useToast",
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
      "This is a recipe, not a function of its own. It uses the options of the [toast](../toast/README.md) and the [animated list](../animated-list/README.md).",
      "- **When it saves:** when the toast ends without Undo. That is after 10 seconds, when it is dismissed, or when a fifth toast needs its place.",
      "- **When saving fails:** the item comes back to its place, and an error toast says so.",
      "- **When the page closes:** the toast ends, so waiting removals are saved then. Browsers let a request outlive the page only with `keepalive: true`. If the browser is stopped before that, as phones do with apps in the background, nothing is deleted and the item is there next time.",
      "- **Several at once:** each item has its own toast and its own Undo.",
      "- **More time:** leave out `duration` and the toast stays until someone answers it. Nothing is saved until then.",
    ],
    a11y: [
      "Focus moves to the next item, not to the toast. The toast is announced.",
      "The 10 seconds pause while the toast is hovered or focused. Some people need longer, so also offer another way back, such as a list of recently deleted items.",
      "Coming back is announced.",
      "Reduced motion: fades only.",
    ],
  },

  {
    category: "content-changes",
    id: "load-more",
    title: "Load more",
    css: ["animated-list", "loading-button"],
    uses: ["loading-button", "animated-list"],
    purpose: "Says how much is left, and continues where you stopped reading.",
    use: "Results and feeds where people browse. If they need to find a place again, use numbered pages.",
    trigger: "Click",
    timing: [
      ["New items", "base", "out"],
      ["Spinner", "loop", "linear"],
    ],
    html: `<ul class="reply-animated-list" id="stories" aria-label="Stories">
  <li>The lighthouse that moved</li>
  <li>A map of quiet places</li>
  <li>Why owls turn their heads</li>
</ul>
<p id="stories-shown">3 of 8 stories</p>
<button type="button" class="reply-button reply-button--quiet reply-loading-button" id="stories-more">
  <span class="reply-loading-button__label">Load more</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>`,
    imports: "announce, createAnimatedList, createLoadingButton",
    js: `const stories = document.querySelector('#stories');
const shown = document.querySelector('#stories-shown');
const more = document.querySelector('#stories-more');
const list = createAnimatedList(stories);
const total = 8; // from your server

// Your request. Throw if the response is not ok.
const fetchStories = async (from) => {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return ['The last typewriter shop', 'Bread without a clock', 'A year of small walks', 'The bridge nobody built', 'Letters to a tree'].slice(from - 3, from);
};

createLoadingButton(more, {
  resetAfter: 0, // the new stories show that it worked
  messages: { success: '', error: 'Couldn’t load more. Try again.' },
  action: async () => {
    const items = (await fetchStories(stories.children.length)).map((title) => {
      const item = document.createElement('li');
      item.textContent = title;
      return item;
    });
    list.update(() => stories.append(...items));
    const count = stories.children.length;
    shown.textContent = count < total ? \`\${count} of \${total} stories\` : \`That’s all \${total} stories\`;
    announce(shown.textContent);
    // Continue at the first new story, where the button was.
    items[0].tabIndex = -1;
    items[0].focus({ preventScroll: true });
    more.hidden = count >= total;
  },
});`,
    jsx: `const { ref, update } = useAnimatedList();
const [stories, setStories] = useState(firstPage); // [{ id, title }]

async function loadMore() {
  const next = await fetchStories(stories.length); // rejects when it fails
  const all = [...stories, ...next];
  update(() => setStories(all));
  announce(all.length < total ? \`\${all.length} of \${total} stories\` : \`That’s all \${total} stories\`);
  // Continue at the first new story, where the button was.
  ref.current.children[stories.length]?.focus({ preventScroll: true });
}

<ul ref={ref} className="reply-animated-list" aria-label="Stories">
  {stories.map((story) => <li key={story.id} tabIndex={-1}>{story.title}</li>)}
</ul>
<p>{stories.length < total ? \`\${stories.length} of \${total} stories\` : \`That’s all \${total} stories\`}</p>
{stories.length < total && (
  <LoadingButton action={loadMore} resetAfter={0} messages={{ success: '', error: 'Couldn’t load more. Try again.' }}>Load more</LoadingButton>
)}`,
    jsxImport: "LoadingButton, useAnimatedList",
    vue: `<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { announce, createAnimatedList, createLoadingButton } from 'small-replies';

const total = 8; // from your server
// Your request. Throw if the response is not ok.
const fetchStories = async (from) => Array.from({ length: Math.min(3, total - from) }, (_, i) => ({ id: from + i + 1, title: \`Story \${from + i + 1}\` }));

const stories = ref([{ id: 1, title: 'Story 1' }, { id: 2, title: 'Story 2' }, { id: 3, title: 'Story 3' }]);
const shown = computed(() => (stories.value.length < total ? \`\${stories.value.length} of \${total} stories\` : \`That’s all \${total} stories\`));

const root = ref(null);
const more = ref(null);
let list;
let button;
onMounted(() => {
  list = createAnimatedList(root.value);
  button = createLoadingButton(more.value, {
    resetAfter: 0, // the new stories show that it worked
    messages: { success: '', error: 'Couldn’t load more. Try again.' },
    action: async () => {
      const from = stories.value.length;
      const next = await fetchStories(from);
      await list.update(() => {
        stories.value.push(...next);
        return nextTick();
      });
      announce(shown.value);
      // Continue at the first new story, where the button was.
      root.value.children[from]?.focus({ preventScroll: true });
    },
  });
});
onBeforeUnmount(() => {
  list.destroy();
  button.destroy();
});
</script>

<template>
  <ul ref="root" class="reply-animated-list" aria-label="Stories">
    <li v-for="story in stories" :key="story.id" tabindex="-1">{{ story.title }}</li>
  </ul>
  <p>{{ shown }}</p>
  <button v-show="stories.length < total" ref="more" type="button" class="reply-button reply-button--quiet reply-loading-button">
    <span class="reply-loading-button__label">Load more</span>
    <span class="reply-loading-button__status" aria-hidden="true"></span>
  </button>
</template>`,
    svelte: `<script>
  import { flushSync } from 'svelte';
  import { announce, createAnimatedList, createLoadingButton } from 'small-replies';

  const total = 8; // from your server
  // Your request. Throw if the response is not ok.
  const fetchStories = async (from) => Array.from({ length: Math.min(3, total - from) }, (_, i) => ({ id: from + i + 1, title: \`Story \${from + i + 1}\` }));

  let stories = $state([{ id: 1, title: 'Story 1' }, { id: 2, title: 'Story 2' }, { id: 3, title: 'Story 3' }]);
  const shown = $derived(stories.length < total ? \`\${stories.length} of \${total} stories\` : \`That’s all \${total} stories\`);

  let root;
  let list;
  function animatedList(el) {
    root = el;
    list = createAnimatedList(el);
    return list.destroy;
  }
  const loadMore = (el) => createLoadingButton(el, {
    resetAfter: 0, // the new stories show that it worked
    messages: { success: '', error: 'Couldn’t load more. Try again.' },
    action: async () => {
      const from = stories.length;
      const next = await fetchStories(from);
      // flushSync: the page has to change before the list measures it again.
      list.update(() => flushSync(() => { stories.push(...next); }));
      announce(shown);
      // Continue at the first new story, where the button was.
      root.children[from]?.focus({ preventScroll: true });
    },
  }).destroy;
</script>

<ul {@attach animatedList} class="reply-animated-list" aria-label="Stories">
  {#each stories as story (story.id)}
    <li tabindex="-1">{story.title}</li>
  {/each}
</ul>
<p>{shown}</p>
<button {@attach loadMore} hidden={stories.length >= total} type="button" class="reply-button reply-button--quiet reply-loading-button">
  <span class="reply-loading-button__label">Load more</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>`,
    options: [],
    notes: [
      "This is a recipe, not a function of its own. It uses the options of the [loading button](../loading-button/README.md) and the [animated list](../animated-list/README.md).",
      "- **Why a button:** loading by itself while people scroll keeps the footer out of reach, and nobody can stop it.",
      "- **Where focus goes:** to the first new item, which is where the button was. Left on the button, a keyboard or screen reader user would have to go back past everything new.",
      "- **The end:** the button goes away and the text says so. A button that stops working looks broken.",
      "- **When it fails:** the message stays after the button, and pressing it again tries again. Nothing that was loaded is lost.",
      "- **Coming back:** keep the number of items in the URL or in `history.state`, so the Back button returns to the same place.",
    ],
    a11y: [
      "The number shown, or that it was the last of them, is announced.",
      "Focus moves to the first new item without scrolling.",
      "The button says it is loading, and a second press does nothing.",
      "Reduced motion: new items fade in.",
    ],
  },

  {
    category: "content-changes",
    id: "animated-number",
    title: "Animated number",
    css: ["animated-number"],
    create: "createAnimatedNumber",
    react: "AnimatedNumber.jsx",
    purpose:
      "Counts to the new value, so people notice it changed and in which direction.",
    use: "Totals and stats that respond to an action. Values that arrive less than 500ms apart show at once, without counting.",
    trigger: "Value update",
    timing: [["Count", "slow", "out"]],
    html: `<p style="margin: 0; font-size: 40px"><span class="reply-animated-number" id="total"></span></p>
<button type="button" class="reply-button reply-button--quiet" id="add-seat">Add seat</button>`,
    js: `const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
let amount = 240;
const total = createAnimatedNumber(document.querySelector('#total'), { value: amount, format: (n) => usd.format(n) });

document.querySelector('#add-seat').addEventListener('click', () => {
  amount += 48;
  total.set(amount);
});`,
    element: {
      files: ["animated-number", "button"],
      html: `<p style="margin: 0; font-size: 40px"><reply-animated-number value="240"></reply-animated-number></p>
<reply-button quiet id="another-seat">Add seat</reply-button>`,
      js: `const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const total = document.querySelector('reply-animated-number');
total.format = (n) => usd.format(n);

document.querySelector('#another-seat').addEventListener('click', () => { total.value += 48; });`,
    },
    jsx: `<AnimatedNumber value={total} format={(n) => usd.format(n)} />`,
    jsxImport: "AnimatedNumber",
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
      ["value", "number", "0", "The starting value.", "data-reply-value"],
      [
        "format",
        "(number) => string",
        "the number in the page language",
        "Turns the value into text. By default, it shows as many decimals as the value it counts to has, up to 3.",
      ],
    ],
    returns: [["set(value)", "Counts to a new value."]],
    a11y: [
      "Screen readers get the final value only.",
      "Fixed-width digits stop the text from jittering.",
      "It is not announced by itself. If the change matters right away, call `announce()` too.",
      "Reduced motion: the new value appears at once.",
    ],
  },
];
