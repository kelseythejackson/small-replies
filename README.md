# Small Replies

29 small, accessible interactions in plain CSS and JavaScript, with code for React, Vue and Svelte. No dependencies, and no build step for the plain files.

**[Try them all in the live demo](https://kelseythejackson.github.io/small-replies/demo/)**, with the code for each.

## Contents

- **Framework guides:** [HTML](docs/frameworks/html.md) · [React](docs/frameworks/react.md) · [Express](docs/frameworks/express.md) · [Svelte](docs/frameworks/svelte.md)
- **Start:** [Install](#install) · [Browser support](#browser-support) · [Quick start](#quick-start) · [One interaction only](#one-interaction-only)
- **Choose:** [Interactions](#interactions)
- **Make it yours:** [Tokens](#tokens) · [Your own CSS](#your-own-css) · [Texts and translation](#texts-and-translation) · [Reduced motion](#reduced-motion) · [Right to left](#right-to-left)
- **Reference:** [Setup with init()](#setup-with-init) · [Helpers](#helpers) · [TypeScript](#typescript) · [Conventions](#conventions)
- **Help:** [Troubleshooting](#troubleshooting) · [Upgrading](UPGRADING.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

## Install

```bash
npm install small-replies
```

This suits most projects. Files you copy instead get no updates.

To copy them, take the folder `node_modules/small-replies` after installing, or [download it from GitHub](https://github.com/kelseythejackson/small-replies). Name it `small-replies`, as the examples do. If you need only one interaction, see [which files to copy](#one-interaction-only).

## Browser support

Chrome 125, Safari 17.5 and Firefox 125, or newer. The limits are `light-dark()` and the Popover API.

## Quick start

For more on one of them, see the guide for [HTML](docs/frameworks/html.md), [React](docs/frameworks/react.md), [Express](docs/frameworks/express.md) or [Svelte](docs/frameworks/svelte.md).

### HTML

To try it without installing anything, paste this into an HTML file. It loads the library from the jsDelivr CDN:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/small-replies@0.7.0/dist/small-replies.min.css">

<button type="button" class="reply-button" data-reply="tooltip" data-reply-text="Saves a draft">Save</button>

<script type="module">
  import { init } from 'https://cdn.jsdelivr.net/npm/small-replies@0.7.0/dist/small-replies.min.js';
  init();
</script>
```

Keep the exact version in both links, so an update cannot change your page.

For a live site, host the files yourself, so it does not depend on another server. [Install the package](#install), and copy `node_modules/small-replies` to where your site serves its files, so that `/small-replies/index.css` opens in the browser. Then:

```html
<link rel="stylesheet" href="/small-replies/index.css">

<button type="button" class="reply-button" data-reply="tooltip" data-reply-text="Saves a draft">Save</button>

<script type="module">
  import { init, createToaster } from '/small-replies/index.js';

  init();                         // sets up every data-reply element
  const toast = createToaster();  // interactions with callbacks have a create function
  toast.success('Saved');
</script>
```

### React

```jsx
import 'small-replies/styles.css';
import { LikeButton, ToastProvider, useToast } from 'small-replies/react';
```

[Install the package](#install). The components arrive compiled, for React 18 and 19, so your bundler has no JSX to handle.

You can also copy the folder into your source and import `react/index.js`. Those files are `.jsx`, so your bundler has to compile them.

### Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createToggle } from 'small-replies';

const input = ref(null);
let toggle;
onMounted(() => {
  toggle = createToggle(input.value, { onChange: (checked) => saveSetting(checked) });
});
onBeforeUnmount(() => toggle.destroy());
</script>

<template>
  <label class="reply-toggle-row">
    Email notifications
    <input ref="input" type="checkbox" role="switch" class="reply-toggle">
  </label>
</template>
```

[Install the package](#install). If you copy the folder into your source instead, import `index.js` and `index.css` by their path, such as `./small-replies/index.js`. There are no Vue components: you write the markup, set it up in `onMounted`, and call `destroy()` before the component goes away. Each README has a complete example.

### Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createToggle } from 'small-replies';

  const toggle = (el) => createToggle(el, { onChange: (checked) => saveSetting(checked) }).destroy;
</script>

<label class="reply-toggle-row">
  Email notifications
  <input {@attach toggle} type="checkbox" role="switch" class="reply-toggle">
</label>
```

Install or copy it the same way as for Vue. There are no Svelte components: you write the markup, and `{@attach}` sets it up and removes it. That needs Svelte 5.29 or newer.

### Web components

Thirteen interactions also come as web components, built with [Lit](https://lit.dev). They work in plain HTML and in any framework. In React, use `small-replies/react` instead. To try them, pick “Web component” under an example in the [demo](https://kelseythejackson.github.io/small-replies/demo/#like-button-specimen).

```bash
npm install small-replies lit
```

```js
import 'small-replies/styles.css'; // once per app
import 'small-replies/elements/loading-button.js';
import 'small-replies/elements/like-button.js';

document.querySelector('reply-loading-button').addEventListener('reply-action', (event) => {
  event.detail.waitUntil(publish()); // your promise. If it rejects, the error state shows.
});
document.querySelector('reply-like-button').addEventListener('reply-change', (event) => {
  event.detail.waitUntil(saveLike(event.detail.liked)); // rolls back if it rejects
});
```

```html
<reply-loading-button>Publish post</reply-loading-button>
<reply-like-button count="5"></reply-like-button>
```

Import one file per element, or all of them from `small-replies/elements`.

| Element | Attributes | Events and methods |
| --- | --- | --- |
| `<reply-button>` | `quiet`, `danger`, `disabled`, `ripple`, `type` (`button`, `submit` or `reset`), `label` to name a button with only an icon | `reply-press`. Cancel it to stop a submit or reset. |
| `<reply-loading-button>` | `quiet`, `danger`, `disabled`, `delay`, `min-duration`, `reset-after` | `reply-action`, `reply-error`, `track(promise)` |
| `<reply-copy-button>` | `text`, or `from` with a selector for the element whose text to copy; `reset-after`. Put another text for "Copied" in `<span slot="copied">`. | `copy()` |
| `<reply-like-button>` | `count`, `liked` | `reply-change`, `reply-error` |
| `<reply-progress-bar>` | `label` (required), `value` from 0 to 100. Without `value` the length is unknown. | – |
| `<reply-notification-badge>` | `count`, `max`. Put it inside a button or link. | – |
| `<reply-animated-number>` | `value` | – |
| `<reply-tooltip>` | `text`, `placement` (`top` or `bottom`), `delay`. Goes around one button or link. | `show()`, `hide()` |

Some have a child element for each part, so there are no class names to write:

```html
<reply-tabs label="Project">
  <reply-tab slot="tab" selected>Overview</reply-tab>
  <reply-tab slot="tab">Activity</reply-tab>
  <reply-tab-panel>Due Friday.</reply-tab-panel>
  <reply-tab-panel>2 files were updated this morning.</reply-tab-panel>
</reply-tabs>

<reply-accordion single heading-level="3">
  <reply-accordion-item open>
    <span slot="summary">Can I change plans later?</span>
    <p>Yes. Changes apply from your next billing date.</p>
  </reply-accordion-item>
</reply-accordion>

<reply-segmented-control label="View" name="view">
  <reply-segment value="day" checked>Day</reply-segment>
  <reply-segment value="week">Week</reply-segment>
</reply-segmented-control>

<reply-dialog>
  <h2 slot="heading">Delete this project?</h2>
  <p>You can’t get it back.</p>
  <reply-button slot="footer" quiet>Keep it</reply-button>
  <reply-button slot="footer" danger>Delete</reply-button>
</reply-dialog>

<reply-menu-button quiet size="s" label="More actions for Harbour fees 2026.pdf">
  <svg slot="button" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/>
  </svg>
  <reply-menu-item value="rename">Rename…</reply-menu-item>
  <hr>
  <reply-menu-item value="delete">Delete</reply-menu-item>
</reply-menu-button>
```

| Element | Attributes | Events and methods |
| --- | --- | --- |
| `<reply-tabs>` | `label` (required) | `reply-select` with `tab`, `index` and `value` |
| `<reply-tab>` | `selected`, `label` for a tab with only an icon. Slots `start` and `end` go around the text. | – |
| `<reply-tab-panel>` | One for each tab, in the same order | – |
| `<reply-accordion>` | `single` for one open at a time, `heading-level` (3 by default) | – |
| `<reply-accordion-item>` | `open`, `heading-level`. Its button shows the `summary` slot. | `reply-open`, `reply-close` |
| `<reply-segmented-control>` | `label` (required), `name`, `disabled` | `input`, `change`, and `value` to read or set |
| `<reply-segment>` | `value`, `checked`, `disabled` | – |
| `<reply-dialog>` | `open`, `label` if it has no heading, `close-on-backdrop` or `close-on-backdrop="false"` | `reply-close` with `value`, `show()`, `hide()`, `requestClose(value)` |
| `<reply-menu-button>` | `quiet`, `danger`, `disabled`, `size` (`s` or `m`), `align` (`start` or `end`), `label` for a button with only an icon. Its text or icon has `slot="button"`. | `reply-select` with `value` and `item`, `show()`, `hide()` |
| `<reply-menu-item>` | `value`, `disabled`. Slot `start` is for an icon. | `click`. Cancel it to stop `reply-select`. |

- **Events are for what people do.** Setting `selected`, `open`, `checked` or `value` from code sends none, and neither do `show()` and `hide()`.
- **They bubble,** so with one inside another, such as a menu in a tab panel, check `event.target`.
- **Closing a dialog:** call `requestClose(value)` from its buttons. Native buttons in a `<form method="dialog">` close it by themselves.
- **After a menu closes,** its button has focus before the item gets its `click`. So an item can open a dialog, and focus returns to the button after it.
- **Properties:** `messages` and `format` take what they take elsewhere, but only from JavaScript: `element.messages = { success: 'Published' }`.
- **Errors:** `reply-error` also logs to the console. Cancel it to prevent that.
- **Styles:** the [tokens](#tokens) apply. Your classes do not reach inside, so use a part: `reply-button::part(button)`. What you put in a panel, section or dialog is yours to style. The parts are `button`, `menu`, `list`, `option`, `indicator`, `content`, `dialog`, `footer`, `bar`, `badge` and `number`. `--reply-ripple-color` sets the color of the ripple. With reduced motion there is no ripple.
- **Forms:** `<reply-button type="submit">` checks and submits its form, but does not send a name and value. Pressing Enter in a form with several fields needs a native `<button class="reply-button">`. A loading button that submits a form needs the [native markup](interactions/loading-button/README.md) too.
- **Native buttons:** the button in a tooltip has to be a native `<button>`, not `<reply-button>`. Screen readers cannot follow its description into a web component.
- **Vue:** set `compilerOptions.isCustomElement` to `(tag) => tag.startsWith('reply-')`.
- **Without a bundler:** load `dist/small-replies-elements.min.js`. It includes Lit and the styles the web components need, so one script is enough. To use the CSS classes too, also load `dist/small-replies.min.css`.
- **Rendering on a server:** they work with [`@lit-labs/ssr`](https://lit.dev/docs/ssr/overview/), which is experimental. In the browser, import `@lit-labs/ssr-client/lit-element-hydrate-support.js` before anything else that uses Lit, or everything shows twice. A segmented control does not show which option is chosen until then.

### One interaction only

Copy `tokens/`, `shared/` and the interaction's folder, and keep them in the same places relative to each other: the scripts import from `../../shared/`. For React, copy `react/useEnhancer.js` too. A few interactions also need the CSS of another one, such as the button. The Files section in each README lists everything.

## Interactions

<!-- list:start -->

### Actions

Do something, and see that it happened.

| Interaction | What it does | Trigger | JavaScript |
| --- | --- | --- | --- |
| [Button](interactions/button/README.md) | Confirms a button is clickable and that the press registered. | Hover, pointer down, Space | CSS only |
| [Loading button](interactions/loading-button/README.md) | Shows an action is running, then whether it worked, in the place people are already looking. | Click | `createLoadingButton` |
| [Copy button](interactions/copy-button/README.md) | Confirms that something invisible, the clipboard, has changed. | Click | `createCopyButton` |
| [Like button](interactions/like-button/README.md) | Gives a small reward for a positive action. | Click, Enter, Space | `createLikeButton` |
| [Menu](interactions/menu/README.md) | Grows out of its button, which shows what the actions belong to. | Click, Enter, Space, Up or Down arrow | `createMenu` |

### Inputs

Enter or choose something, and correct it easily.

| Interaction | What it does | Trigger | JavaScript |
| --- | --- | --- | --- |
| [Toggle](interactions/toggle/README.md) | Shows a setting is on or off, and that it changed right away. | Click, Space | `createToggle` |
| [Checkbox group](interactions/checkbox-group/README.md) | Draws the check, so the change is easy to notice in a long list. | Click, Space | `createCheckboxGroup` |
| [Radio group](interactions/radio-group/README.md) | The dot grows into the choice, and leaves the old one sooner. | Click, arrow keys | CSS only |
| [Segmented control](interactions/segmented-control/README.md) | One highlight slides to the choice, so it reads as one setting. | Click, arrow keys | `createSegmentedControl` |
| [Validated form](interactions/validated-form/README.md) | Points out a mistake once, and confirms the moment it is fixed. | Leaving a changed field; each keystroke once an error shows; submit | `createValidatedForm` |
| [Character counter](interactions/character-counter/README.md) | Stays quiet until people are close to the limit, then shows how much room is left. | Typing | `createCharacterCounter` |
| [Password field](interactions/password-field/README.md) | Checks off each requirement while people type, and lets them see what they typed. | Typing; click on Show; leaving the field with something missing | `createPasswordField` |
| [File upload](interactions/file-upload/README.md) | Shows that a file was accepted, and how far along it is. | File dropped or chosen | `createFileUpload` |

### Status

Know what the app is doing, and how it went.

| Interaction | What it does | Trigger | JavaScript |
| --- | --- | --- | --- |
| [Toast](interactions/toast/README.md) | Reports the result of an action without interrupting. | An action completes or fails | `createToaster` |
| [Progress bar](interactions/progress-bar/README.md) | Shows how far along a long task is. | Progress events | `createProgressBar` |
| [Skeleton](interactions/skeleton/README.md) | Holds the layout while content loads, and tells loading, empty and broken apart. | Data request starts and ends | `createSkeleton` |
| [Pull to refresh](interactions/pull-to-refresh/README.md) | Refreshes a feed with a gesture that follows the finger. | Pull the list down past 64px from its top | `createPullToRefresh` |
| [Autosave status](interactions/autosave-status/README.md) | Saves while people work, and always says whether their work is safe. | A pause in typing | `createAutosaveStatus` |
| [Connection status](interactions/connection-status/README.md) | Explains why saving fails for as long as it does, then says when it works again. | Connection lost or back | `createConnectionStatus` |
| [Notification badge](interactions/notification-badge/README.md) | Pops once when something new arrives, then stays still. | Count goes up | `createNotificationBadge` |

### Reveal

See more without leaving your place.

| Interaction | What it does | Trigger | JavaScript |
| --- | --- | --- | --- |
| [Tabs](interactions/tabs/README.md) | The indicator slides, showing how the new view relates to the last one. | Click, arrow keys | `createTabs` |
| [Accordion](interactions/accordion/README.md) | Opens a section in place, so people keep their position on the page. | Click, Enter, Space | `createAccordion` |
| [Tooltip](interactions/tooltip/README.md) | Adds a short explanation to a control. | Hover for 400ms, or keyboard focus at once | `createTooltip` |
| [Dialog](interactions/dialog/README.md) | Asks for one answer before anything else can happen. | Click on the button that opens it | `createDialog` |

### Content changes

Notice what’s different, and where it went.

| Interaction | What it does | Trigger | JavaScript |
| --- | --- | --- | --- |
| [Animated list](interactions/animated-list/README.md) | Shows which item came or went, and where the others moved. | Item added, removed or reordered | `createAnimatedList` |
| [Reorderable list](interactions/reorderable-list/README.md) | Shows what you hold, and opens a gap where it will land. | Drag the handle, or press a move button | `createReorderableList` |
| [Undo](interactions/undo/README.md) | Removes at once, and leaves time to change your mind. | Item removed | Recipe |
| [Load more](interactions/load-more/README.md) | Says how much is left, and continues where you stopped reading. | Click | Recipe |
| [Animated number](interactions/animated-number/README.md) | Counts to the new value, so people notice it changed and in which direction. | Value update | `createAnimatedNumber` |

<!-- list:end -->

## Tokens

All timing, easing and color lives in [tokens/tokens.css](tokens/tokens.css). JavaScript reads the same variables, so one change updates everything.

| Duration | Value | For |
| --- | --- | --- |
| `--reply-duration-instant` | 100ms | Press, hover |
| `--reply-duration-fast` | 150ms | Exits, fades, small color changes |
| `--reply-duration-base` | 220ms | Most enters and state changes |
| `--reply-duration-slow` | 280ms | Size and position |
| `--reply-duration-slower` | 500ms | Rare celebrations |
| `--reply-duration-loop` | 800ms | One spinner turn |

| Easing | For |
| --- | --- |
| `--reply-ease-out` | Entering |
| `--reply-ease-in` | Leaving |
| `--reply-ease-in-out` | Moving from one place to another |
| `--reply-ease-spring` | Small playful overshoot |

| Color | For |
| --- | --- |
| `--reply-color-text` | Text |
| `--reply-color-muted` | Secondary text and icons |
| `--reply-color-surface` | Background of fields, cards, menus and dialogs |
| `--reply-color-subtle` | Quiet fills, such as tracks, placeholders and hover |
| `--reply-color-border` | Borders |
| `--reply-color-accent` | Main buttons, and what is selected or on |
| `--reply-color-on-accent` | Text and icons on the accent color |
| `--reply-color-success` | Success |
| `--reply-color-danger` | Errors, danger buttons and the notification badge |
| `--reply-color-on-danger` | Text on the danger color |
| `--reply-color-like` | The heart of a liked item |
| `--reply-color-focus` | Focus outline |

| Shape and layering | Value | For |
| --- | --- | --- |
| `--reply-radius` | 8px | Corners of fields, cards, menus and dialogs |
| `--reply-shadow` | Two soft shadows | Toasts, menus and dialogs |
| `--reply-z-toast` | 1000 | `z-index` of toasts and the connection banner |

To change some of them:

```css
:root {
  --reply-color-accent: #5a31d6;
  --reply-color-on-accent: #ffffff;
  --reply-duration-base: 180ms;
}
```

Tokens also work on part of a page. Set them on any element, and everything inside follows, including the parts that JavaScript animates:

```css
.checkout {
  --reply-color-accent: #17754a;
  --reply-duration-base: 160ms;
}
```

Toasts and tooltips are added to the end of the page, so they use the tokens of `:root`. To theme toasts, pass `createToaster` a `container` inside the themed part.

Colors use `light-dark()`. Set `color-scheme: light dark` on `:root` to follow the system theme; without it you get the light colors.

## Your own CSS

The whole library is in one cascade layer, `reply`. CSS outside a layer always wins over it, so one class is enough to change anything:

```css
.reply-button { border-radius: 6px; }
```

This also goes for broad rules. A reset such as `button { padding: 0 }` or a rule for every `h2` now reaches the library too. Put those in a layer that comes first:

```css
@layer reset, reply;
@import 'your-reset.css' layer(reset);
@import 'small-replies/styles.css';
```

With Tailwind 4, name the order before you import either, so that utilities win and the reset does not:

```css
@layer theme, base, reply, components, utilities;
```

## Texts and translation

Every text the library shows or announces is in the `messages` option of its interaction. To set them for the whole app, call `configure` once, before you set anything up or render:

```js
import { configure } from 'small-replies';

configure({
  messages: {
    toggle: { error: 'Nicht gespeichert. Die Einstellung ist wie vorher.' },
    toast: { label: 'Mitteilungen', dismiss: 'Mitteilung schließen' },
    characterCounter: { left: (count) => `${count} übrig` },
  },
});
```

The names are those of the interactions, in camelCase. The README of each interaction lists its texts. The `messages` of a single interaction win over `configure`. Texts change when an interaction is set up, not afterwards.

## Reduced motion

`tokens.css` handles the system setting for the whole library: distances and scales become 0, position changes become instant, and spinners pulse. Fades stay. If your app has its own switch, set `<html data-reply-motion="reduce">` or `"full"`.

## Right to left

Set `dir="rtl"` on `<html>`, or on part of the page, and everything mirrors: the toggle, progress bar and skeleton, where menus and toasts sit, the way items slide out, and the arrow keys in tabs. Use the attribute and not the CSS `direction` property, because the styles look for it. In your own CSS, multiply sideways movement by `--reply-dir`, which is 1, or -1 from right to left. Check marks and spinners look the same in both directions.

The texts are in English until you [set your own](#texts-and-translation).

## Setup with init()

`init()` sets up every element on the page whose `data-reply` has one of these values:

<!-- init:start -->

- [`copy-button`](interactions/copy-button/README.md)
- [`checkbox-group`](interactions/checkbox-group/README.md)
- [`segmented-control`](interactions/segmented-control/README.md)
- [`validated-form`](interactions/validated-form/README.md)
- [`character-counter`](interactions/character-counter/README.md)
- [`password-field`](interactions/password-field/README.md)
- [`connection-status`](interactions/connection-status/README.md)
- [`notification-badge`](interactions/notification-badge/README.md)
- [`tabs`](interactions/tabs/README.md)
- [`accordion`](interactions/accordion/README.md)
- [`tooltip`](interactions/tooltip/README.md)
- [`reorderable-list`](interactions/reorderable-list/README.md)

<!-- init:end -->

It reads HTML attributes only. To pass a callback, call the `create*()` function instead. The other interactions always need that call, or work with CSS alone: the JavaScript column [above](#interactions) says which.

After you add elements to the page, call `init()` again. It skips those already set up. To look only inside one element, pass it: `init(element)`. It returns a function that removes everything it added.

## Helpers

For motion and announcements of your own that match the library. Import them from `small-replies`:

| Function | What it does |
| --- | --- |
| `animate(element, keyframes, options)` | Runs a Web Animation with the tokens: `{ duration: 'base', easing: 'out' }` by default. With reduced motion, only opacity plays. Returns a promise that resolves when it ends. |
| `duration(name, element)` | A duration token in milliseconds: `duration('fast')` is 150. |
| `easing(name, element)` | An easing token as a CSS string, such as `easing('out')`. |
| `prefersReducedMotion()` | `true` when the system, or `data-reply-motion`, asks for reduced motion. |
| `announce(message, options)` | Tells screen readers something. Pass `{ assertive: true }` for errors only. |

`element` is optional. Pass one to read the tokens that apply there.

## TypeScript

Types come with the package, for `small-replies`, `small-replies/react` and `small-replies/elements`. Options and props have named types, such as `ValidatedFormOptions` and `LoadingButtonProps`. Importing a single file, such as `small-replies/interactions/toast/toast.js`, has them too.

To use the [web components](#web-components) in the markup of a framework, add their types once:

- **React 19:** put `import type {} from 'small-replies/elements/react-jsx';` in any `.ts` or `.tsx` file of your app. Events are `on` and the exact name, such as `onreply-press`. TypeScript does not report a misspelled name with a hyphen in JSX. React 18 does not send these events, so use `small-replies/react` there.
- **Svelte 5:** put `import 'small-replies/elements/svelte';` in `src/app.d.ts`. Components with `<script lang="ts">` are then checked, also for misspelled events.

Editors and tools that read a [custom elements manifest](https://custom-elements-manifest.open-wc.org) find it through `package.json`, or as `small-replies/custom-elements.json`.

## Conventions

- `interactions/[name]/` holds `name.css`, `name.js`, a React file and a README.
- Each interaction has one name, used for its folder, its `reply-` class, its `create*()` function, its `data-reply` value and its React component. Undo has no code of its own: it is a recipe made of the animated list and the toast. Parts keep their own names, such as `Field` inside `ValidatedForm`, or `createToaster` for the stack that holds toasts.
- Names are the same everywhere: `onChange` reports a new state, `onError` a failure, and `messages` holds the texts.
- Tabs and accordion sections are known by a value: `data-value` on the button, or its text. In React it is the `id` of the item.
- Every `create*()` takes an element and options, and returns methods plus `destroy()`.
- Setting up an element twice is safe. A second `create*()` call replaces the first, and `init()` skips elements that are already set up.
- Mistakes are named. A `create*()` call throws an error that says which element or class is missing. `init()` warns in the console instead and sets up the rest.
- State lives in `aria-*` and `data-*` attributes, so you can style and test against it.
- React components pass `ref` to their main element: the control for `Toggle`, `Checkbox`, `Field`, `CharacterCounter` and `PasswordField`, the outer element for the rest. `Tooltip` renders nothing itself, so put the `ref` on its child.
- React components render the markup and reuse the same JavaScript. Toggle and LikeButton are uncontrolled, because they undo themselves when saving fails.

## Troubleshooting

Look in the browser console first. A `create*()` call throws an error that names the missing element or class, and `init()` logs a warning.

**It works, but has no styles.** The CSS is not loaded. With a bundler, import `small-replies/styles.css` once per app. In HTML, open the address of the stylesheet in the browser: if it does not show CSS, the path is wrong. Paths that start with `/`, as in the examples, need a web server, and do not work in a page you open as a file.

**The styles are there, but some look wrong.** A reset or a broad rule of yours probably wins. See [your own CSS](#your-own-css).

**Nothing happens after `init()`.** Check that `data-reply` has one of [the names it knows](#setup-with-init), and that the element was on the page when you called it. For elements added later, call it again.

**"Needs an element, but got null".** The selector found nothing. Check it, and call the function after the element is on the page: in `onMounted` in Vue, or with `{@attach}` in Svelte.

**React says "Invalid hook call".** The app probably loads two copies of React. Run `npm ls react` to see them. This also happens when you install the library from a local folder: [install a packed file instead](CONTRIBUTING.md#set-up).

**`useToast()` needs a `<ToastProvider>`.** Put one `<ToastProvider>` around the app, above every component that calls `useToast()`.

**A path "is not exported".** Only [some paths](UPGRADING.md#upgrading-from-04) of the package can be imported.

**Colors are missing, or menus and tooltips do not open.** The browser may be too old. See [browser support](#browser-support).

Still stuck? [Open an issue](https://github.com/kelseythejackson/small-replies/issues).

## Upgrading

[UPGRADING.md](UPGRADING.md) says what to check and change for each version. The [changelog](CHANGELOG.md) lists everything that changed.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to run, change and test the library. [RELEASING.md](RELEASING.md) covers versions and publishing.
