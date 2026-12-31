# Small Replies

29 small, accessible interactions in plain CSS and JavaScript, with code for React, Vue and Svelte. No dependencies, and no build step for the plain files.

```bash
npm run demo
```

Then open http://localhost:5199/ for the landing page, or http://localhost:5199/demo/ for every interaction with its code.

## Install

```bash
npm install small-replies
```

To try a change you made to the library in an app, run `npm pack` in this folder and install the `.tgz` file it makes. Do not install the folder itself in a React app: npm links it instead of copying it, so the app can load a second copy of React, and hooks stop working.

## Quick start

### Plain HTML

Serve this folder from your site, then:

```html
<link rel="stylesheet" href="/small-replies/index.css" />

<button
  type="button"
  class="reply-button"
  data-reply="tooltip"
  data-reply-text="Saves a draft"
>
  Save
</button>

<script type="module">
  import { init, createToaster } from "/small-replies/index.js";

  init(); // sets up every data-reply element
  const toast = createToaster(); // interactions with callbacks have a create function
  toast.success("Saved");
</script>
```

### React

```jsx
import "small-replies/styles.css";
import { LikeButton, ToastProvider, useToast } from "small-replies/react";
```

[Install the package](#install). The components arrive compiled, for React 18 and 19, so your bundler has no JSX to handle.

You can also copy the folder into your source and import `react/index.js`. Those files are `.jsx`, so your bundler has to compile them.

### Vue

```vue
<script setup>
import "small-replies/styles.css"; // once per app
import { onBeforeUnmount, onMounted, ref } from "vue";
import { createToggle } from "small-replies";

const input = ref(null);
let toggle;
onMounted(() => {
  toggle = createToggle(input.value, {
    onChange: (checked) => saveSetting(checked),
  });
});
onBeforeUnmount(() => toggle.destroy());
</script>

<template>
  <label class="reply-toggle-row">
    Email notifications
    <input ref="input" type="checkbox" role="switch" class="reply-toggle" />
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

### One interaction only

Copy `tokens/`, `shared/` and the interaction's folder, and keep them in the same places relative to each other: the scripts import from `../../shared/`. For React, copy `react/useEnhancer.js` too. A few interactions also need the CSS of another one, such as the button. The Files section in each README lists everything.

## Interactions

<!-- list:start -->

### Actions

Do something, and see that it happened.

| Interaction                                             | Trigger                               | Main timing                                | JavaScript            |
| ------------------------------------------------------- | ------------------------------------- | ------------------------------------------ | --------------------- |
| [Button](interactions/button/README.md)                 | Hover, pointer down, Space            | Press: 100ms (`instant`), `out`            | CSS only              |
| [Loading button](interactions/loading-button/README.md) | Click                                 | Label and icon swap: 150ms (`fast`), `out` | `createLoadingButton` |
| [Copy button](interactions/copy-button/README.md)       | Click                                 | Label swap: 220ms (`base`), `out`          | `createCopyButton`    |
| [Like button](interactions/like-button/README.md)       | Click, Enter, Space                   | Heart pop: 500ms (`slower`), `spring`      | `createLikeButton`    |
| [Menu](interactions/menu/README.md)                     | Click, Enter, Space, Up or Down arrow | Open: 150ms (`fast`), `out`                | `createMenu`          |

### Inputs

Enter or choose something, and correct it easily.

| Interaction                                                   | Trigger                                                             | Main timing                                | JavaScript               |
| ------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------ | ------------------------ |
| [Toggle](interactions/toggle/README.md)                       | Click, Space                                                        | Thumb: 220ms (`base`), `spring`            | `createToggle`           |
| [Checkbox group](interactions/checkbox-group/README.md)       | Click, Space                                                        | Check draw: 220ms (`base`), `out`          | `createCheckboxGroup`    |
| [Radio group](interactions/radio-group/README.md)             | Click, arrow keys                                                   | Dot in: 220ms (`base`), `spring`           | CSS only                 |
| [Segmented control](interactions/segmented-control/README.md) | Click, arrow keys                                                   | Highlight slide: 220ms (`base`), `in-out`  | `createSegmentedControl` |
| [Validated form](interactions/validated-form/README.md)       | Leaving a changed field; each keystroke once an error shows; submit | Message opens: 220ms (`base`), `out`       | `createValidatedForm`    |
| [Character counter](interactions/character-counter/README.md) | Typing                                                              | Ring, if you add it: 150ms (`fast`), `out` | `createCharacterCounter` |
| [Password field](interactions/password-field/README.md)       | Typing; click on Show; leaving the field with something missing     | Check: 220ms (`base`), `spring`            | `createPasswordField`    |
| [File upload](interactions/file-upload/README.md)             | File dropped or chosen                                              | File appears: 220ms (`base`), `out`        | `createFileUpload`       |

### Status

Know what the app is doing, and how it went.

| Interaction                                                     | Trigger                                   | Main timing                            | JavaScript                |
| --------------------------------------------------------------- | ----------------------------------------- | -------------------------------------- | ------------------------- |
| [Toast](interactions/toast/README.md)                           | An action completes or fails              | Enter: 220ms (`base`), `out`           | `createToaster`           |
| [Progress bar](interactions/progress-bar/README.md)             | Progress events                           | Fill: 280ms (`slow`), `out`            | `createProgressBar`       |
| [Skeleton](interactions/skeleton/README.md)                     | Data request starts and ends              | Content fade in: 220ms (`base`), `out` | `createSkeleton`          |
| [Pull to refresh](interactions/pull-to-refresh/README.md)       | Pull the list down past 64px from its top | Settle: 280ms (`slow`), `out`          | `createPullToRefresh`     |
| [Autosave status](interactions/autosave-status/README.md)       | A pause in typing                         | Check draw: 220ms (`base`), `out`      | `createAutosaveStatus`    |
| [Connection status](interactions/connection-status/README.md)   | Connection lost or back                   | Open and close: 280ms (`slow`), `out`  | `createConnectionStatus`  |
| [Notification badge](interactions/notification-badge/README.md) | Count goes up                             | Pop: 220ms (`base`), `spring`          | `createNotificationBadge` |

### Reveal

See more without leaving your place.

| Interaction                                   | Trigger                                    | Main timing                               | JavaScript        |
| --------------------------------------------- | ------------------------------------------ | ----------------------------------------- | ----------------- |
| [Tabs](interactions/tabs/README.md)           | Click, arrow keys                          | Indicator slide: 220ms (`base`), `in-out` | `createTabs`      |
| [Accordion](interactions/accordion/README.md) | Click, Enter, Space                        | Height: 280ms (`slow`), `in-out`          | `createAccordion` |
| [Tooltip](interactions/tooltip/README.md)     | Hover for 400ms, or keyboard focus at once | Enter: 150ms (`fast`), `out`              | `createTooltip`   |
| [Dialog](interactions/dialog/README.md)       | Click on the button that opens it          | Enter: 220ms (`base`), `out`              | `createDialog`    |

### Content changes

Notice what’s different, and where it went.

| Interaction                                                 | Trigger                                 | Main timing                             | JavaScript              |
| ----------------------------------------------------------- | --------------------------------------- | --------------------------------------- | ----------------------- |
| [Animated list](interactions/animated-list/README.md)       | Item added, removed or reordered        | Enter: 220ms (`base`), `out`            | `createAnimatedList`    |
| [Reorderable list](interactions/reorderable-list/README.md) | Drag the handle, or press a move button | Others make room: 220ms (`base`), `out` | `createReorderableList` |
| [Undo](interactions/undo/README.md)                         | Item removed                            | Leave: 150ms (`fast`), `in`             | Recipe                  |
| [Load more](interactions/load-more/README.md)               | Click                                   | New items: 220ms (`base`), `out`        | Recipe                  |
| [Animated number](interactions/animated-number/README.md)   | Value update                            | Count: 280ms (`slow`), `out`            | `createAnimatedNumber`  |

<!-- list:end -->

## Tokens

All timing, easing and color lives in [tokens/tokens.css](tokens/tokens.css). JavaScript reads the same variables, so one change updates everything.

| Duration                   | Value | For                               |
| -------------------------- | ----- | --------------------------------- |
| `--reply-duration-instant` | 100ms | Press, hover                      |
| `--reply-duration-fast`    | 150ms | Exits, fades, small color changes |
| `--reply-duration-base`    | 220ms | Most enters and state changes     |
| `--reply-duration-slow`    | 280ms | Size and position                 |
| `--reply-duration-slower`  | 500ms | Rare celebrations                 |
| `--reply-duration-loop`    | 800ms | One spinner turn                  |

| Easing                | For                              |
| --------------------- | -------------------------------- |
| `--reply-ease-out`    | Entering                         |
| `--reply-ease-in`     | Leaving                          |
| `--reply-ease-in-out` | Moving from one place to another |
| `--reply-ease-spring` | Small playful overshoot          |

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
.reply-button {
  border-radius: 6px;
}
```

This also goes for broad rules. A reset such as `button { padding: 0 }` or a rule for every `h2` now reaches the library too. Put those in a layer that comes first:

```css
@layer reset, reply;
@import "your-reset.css" layer(reset);
@import "small-replies/styles.css";
```

With Tailwind 4, name the order before you import either, so that utilities win and the reset does not:

```css
@layer theme, base, reply, components, utilities;
```

## Texts and translation

Every text the library shows or announces is in the `messages` option of its interaction. To set them for the whole app, call `configure` once, before you set anything up or render:

```js
import { configure } from "small-replies";

configure({
  messages: {
    toggle: { error: "Nicht gespeichert. Die Einstellung ist wie vorher." },
    toast: { label: "Mitteilungen", dismiss: "Mitteilung schließen" },
    characterCounter: { left: (count) => `${count} übrig` },
  },
});
```

The names are those of the interactions, in camelCase. The README of each interaction lists its texts. The `messages` of a single interaction win over `configure`. Texts change when an interaction is set up, not afterwards.

## TypeScript

Types come with the package, for `small-replies` and `small-replies/react`. Options and props have named types, such as `ValidatedFormOptions` and `LoadingButtonProps`. Importing a single file, such as `small-replies/interactions/toast/toast.js`, has them too.

## Reduced motion

`tokens.css` handles the system setting for the whole library: distances and scales become 0, position changes become instant, and spinners pulse. Fades stay. If your app has its own switch, set `<html data-reply-motion="reduce">` or `"full"`.

## Right to left

Set `dir="rtl"` on `<html>`, or on part of the page, and everything mirrors: the toggle, progress bar and skeleton, where menus and toasts sit, the way items slide out, and the arrow keys in tabs. Use the attribute and not the CSS `direction` property, because the styles look for it. In your own CSS, multiply sideways movement by `--reply-dir`, which is 1, or -1 from right to left. Check marks and spinners look the same in both directions.

The texts are in English until you [set your own](#texts-and-translation).

## Conventions

- `interactions/[name]/` holds `name.css`, `name.js`, a React file and a README. Categories live only in the catalog, so regrouping never changes a path.
- Each interaction has one name, used for its folder, its `reply-` class, its `create*()` function, its `data-reply` value and its React component. Undo has no code of its own: it is a recipe made of the animated list and the toast. Parts keep their own names, such as `Field` inside `ValidatedForm`, or `createToaster` for the stack that holds toasts.
- Names are the same everywhere: `onChange` reports a new state, `onError` a failure, and `messages` holds the texts.
- Tabs and accordion sections are known by a value: `data-value` on the button, or its text. In React it is the `id` of the item.
- Every `create*()` takes an element and options, and returns methods plus `destroy()`.
- Setting up an element twice is safe. A second `create*()` call replaces the first, and `init()` skips elements that are already set up.
- Mistakes are named. A `create*()` call throws an error that says which element or class is missing. `init()` warns in the console instead and sets up the rest.
- `init()` reads HTML attributes only. To pass a callback, call the `create*()` function.
- State lives in `aria-*` and `data-*` attributes, so you can style and test against it.
- React components pass `ref` to their main element: the control for `Toggle`, `Checkbox`, `Field`, `CharacterCounter` and `PasswordField`, the outer element for the rest. `Tooltip` renders nothing itself, so put the `ref` on its child.
- React components render the markup and reuse the same JavaScript. Toggle and LikeButton are uncontrolled, because they undo themselves when saving fails.
- The share image and icons in `landing/share/` are drawn by `npm run share` while `npm run demo` is running. It needs Chrome and ffmpeg.
- READMEs are generated from [catalog.js](catalog.js) with `npm run docs`. The demo runs the same examples.

## Working on the library

```bash
npm install
npm test
```

`npm test` checks the types against the code, then runs every test in Chrome with React 18 and React 19, and opens the landing and demo pages. It opens them in Safari's engine too if you have it: `npx playwright-core install webkit`. Set `CHROME` to the path of another Chromium browser if Chrome is not installed. GitHub runs the same checks on every pull request.

- `npm run build` compiles the React components to `dist/`. It also runs by itself on `npm install` and `npm pack` in this folder.
- To release, change the version with `npm version [version] --no-git-tag-version`, update the changelog, and merge to `main`. Then push a tag such as `v0.5.0` from there. GitHub runs all checks and publishes to npm.
- `npm run docs` writes the interaction READMEs again after you change [catalog.js](catalog.js).
- Types in `types/` are written by hand. The check fails when an option, prop, method or export is missing from them.

## Upgrading from 0.4

- A dialog that contains fields no longer closes on a press outside it. Set `closeOnBackdrop: true` to bring that back.
- Only these paths can be imported from the package. Anything else fails with an error that the path is not exported:

| Path                                                               | What it is                                                     |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| `small-replies`                                                    | The plain JavaScript                                           |
| `small-replies/react`                                              | The React components. Use this instead of the `.jsx` files.    |
| `small-replies/styles.css`                                         | All the CSS. Use this instead of `small-replies/index.css`.    |
| `small-replies/tokens/tokens.css`, `small-replies/shared/base.css` | What every interaction needs, if you import the CSS one by one |
| `small-replies/interactions/[name]/[name].js` and `.css`           | One interaction                                                |

Files you copy into your source, or load by URL, are not affected.

## Upgrading from 0.3

See the [changelog](CHANGELOG.md). Check these first:

- A loading button that submits a validated form no longer runs its own `action`. Move that work to the form's `onSubmit`.
- A validated form whose `onSubmit` returns a promise ignores further submits until it settles.
- The library is in a cascade layer, so your resets and element rules now win over it. See [your own CSS](#your-own-css).
- Some options have new names. The old ones do nothing, and TypeScript reports them:

| Interaction              | 0.3                             | 0.4                                                    |
| ------------------------ | ------------------------------- | ------------------------------------------------------ |
| Like button              | `onToggle`, `errorMessage`      | `onChange`, `messages.error`                           |
| Toggle                   | `errorMessage`                  | `messages.error`                                       |
| Copy button              | `copiedMessage`, `errorMessage` | `messages.copied`, `messages.error`                    |
| Progress bar             | `completeMessage`               | `messages.complete`                                    |
| Skeleton                 | `loadedMessage`                 | `messages.loaded`                                      |
| Toaster, `ToastProvider` | `label`                         | `messages.label`                                       |
| Accordion                | `onToggle(index, open)`         | `onChange(value, open, index)`                         |
| Tabs                     | `onChange(index)`               | `onChange(value, index)`                               |
| CSS                      | `var(--reply-move-base)`        | `calc(var(--reply-duration-base) * var(--reply-move))` |

## Upgrading from 0.2

Version 0.3 renamed the library to Small Replies and its prefix from `mi-` to `reply-`. The old names no longer work.

| What                          | 0.2                                 | 0.3                                       |
| ----------------------------- | ----------------------------------- | ----------------------------------------- |
| Package                       | `micro-interactions`                | `small-replies`                           |
| Classes                       | `mi-toggle`                         | `reply-toggle`                            |
| HTML attributes               | `data-mi="tooltip"`, `data-mi-text` | `data-reply="tooltip"`, `data-reply-text` |
| CSS variables                 | `--mi-duration-base`                | `--reply-duration-base`                   |
| Attributes read in JavaScript | `dataset.miText`                    | `dataset.replyText`                       |

Only the prefix changed. JavaScript functions, options and React components keep their names.

## Upgrading from 0.1

Version 0.2 moved every folder and settled on one name per interaction. The old names no longer work. This section uses the 0.2 names, so change `mi-` to `reply-` afterwards.

Every folder moved from its category to `interactions/`, so `feedback/toast/toast.js` is now `interactions/toast/toast.js`. Names in the package's own `index.js`, `react` and `styles.css` entry points stay the same unless listed here.

| Interaction       | Folder                                | CSS class                                                                       | JavaScript                              | `data-mi`                       |
| ----------------- | ------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------- |
| Button            | `button-press` → `button`             | –                                                                               | –                                       | –                               |
| Toggle            | `toggle-switch` → `toggle`            | –                                                                               | –                                       | –                               |
| Checkbox group    | `checkbox` → `checkbox-group`         | –                                                                               | –                                       | –                               |
| Validated form    | `field-validation` → `validated-form` | –                                                                               | –                                       | `form` → `validated-form`       |
| Animated number   | `number-change` → `animated-number`   | `mi-number` → `mi-animated-number`                                              | `createNumber` → `createAnimatedNumber` | –                               |
| Copy button       | –                                     | `mi-copy` → `mi-copy-button`                                                    | –                                       | `copy` → `copy-button`          |
| Like button       | –                                     | `mi-like` → `mi-like-button`                                                    | –                                       | –                               |
| Character counter | –                                     | `mi-counter` → `mi-character-counter`                                           | –                                       | `counter` → `character-counter` |
| Progress bar      | –                                     | `mi-progress` → `mi-progress-bar`, `mi-progress__bar` → `mi-progress-bar__fill` | `createProgress` → `createProgressBar`  | –                               |
| Pull to refresh   | –                                     | `mi-ptr` → `mi-pull-to-refresh`                                                 | –                                       | –                               |
| Animated list     | –                                     | `mi-list` → `mi-animated-list`                                                  | –                                       | –                               |

- Parts of a class change with it: `mi-copy__icon` is now `mi-copy-button__icon`.
- React component names did not change. If you import their files directly, `ButtonPress.jsx` is now `Button.jsx` and `Checkbox.jsx` is now `CheckboxGroup.jsx`.
- Options, `data-mi-*` option attributes such as `data-mi-copy`, and design tokens did not change.

## Browser support

Chrome 125, Safari 17.5 and Firefox 125, or newer. The limits are `light-dark()` and the Popover API.
