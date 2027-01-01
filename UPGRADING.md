# Upgrading

What to check and change, for each version. The [changelog](CHANGELOG.md) also lists what was added and fixed.

- [From 0.7](#upgrading-from-07)
- [From 0.6](#upgrading-from-06)
- [From 0.5](#upgrading-from-05)
- [From 0.4](#upgrading-from-04)
- [From 0.3](#upgrading-from-03)
- [From 0.2](#upgrading-from-02)
- [From 0.1](#upgrading-from-01)

Coming from an older version, start at yours and work up to the newest.

## Upgrading from 0.7

Only the new [complete button, tabs, OTP input, reorder list and drop zone](README.md) are left. If you use anything else, stay on 0.7: `npm install small-replies@0.7.0`. It will not get fixes.

## Upgrading from 0.6

There is nothing to change for 0.7. The button and the like button are now also [web components](https://github.com/kelseythejackson/small-replies/blob/v0.7.0/README.md#web-components), if you want them.

## Upgrading from 0.5

There is nothing to change for 0.6. If you load the library from a CDN, you can now use [one file for the CSS and one for the JavaScript](https://github.com/kelseythejackson/small-replies/blob/v0.7.0/README.md#html).

## Upgrading from 0.4

Check these first. They are in the [changelog](CHANGELOG.md#050) too:

- A dialog that contains fields no longer closes on a press outside it. Set `closeOnBackdrop: true` to bring that back.
- An animated number shows the decimals of the value it counts to, up to 3, instead of rounding. Pass `format` to round. It counts in 280ms instead of 500ms.
- In a menu, the item under the pointer takes focus, and there is no hover style anymore. Move your own hover styles to `.reply-menu__item:focus`.
- Pull to refresh shows its result for 600ms instead of a second.
- A character counter shows the count only near the limit. `warnAt` is now a tenth of `max`, at least 5, instead of always 20. To show the count all the time, set `warnAt` to the same number as `max`. In React, the ring needs the `ring` prop.
- A validated form shows the green tick only after an error is fixed or one of your `validators` passes, not on every filled field.
- Copy and loading buttons no longer shake on an error. The color, icon and message stay.
- Only these paths can be imported from the package. Anything else fails with an error that the path is not exported:

| Path | What it is |
| --- | --- |
| `small-replies` | The plain JavaScript |
| `small-replies/react` | The React components. Use this instead of the `.jsx` files. |
| `small-replies/styles.css` | All the CSS. Use this instead of `small-replies/index.css`. |
| `small-replies/tokens/tokens.css`, `small-replies/shared/base.css` | What every interaction needs, if you import the CSS one by one |
| `small-replies/interactions/[name]/[name].js` and `.css` | One interaction |

The import paths do not affect files you copy into your source, or load by URL. The other changes do.

## Upgrading from 0.3

Check these first. The [changelog](CHANGELOG.md#040) has the rest:

- A loading button that submits a validated form no longer runs its own `action`. Move that work to the form's `onSubmit`.
- A validated form whose `onSubmit` returns a promise ignores further submits until it settles.
- The library is in a cascade layer, so your resets and element rules now win over it. See [your own CSS](https://github.com/kelseythejackson/small-replies/blob/v0.7.0/README.md#your-own-css).
- Some options have new names. The old ones do nothing, and TypeScript reports them:

| Interaction | 0.3 | 0.4 |
| --- | --- | --- |
| Like button | `onToggle`, `errorMessage` | `onChange`, `messages.error` |
| Toggle | `errorMessage` | `messages.error` |
| Copy button | `copiedMessage`, `errorMessage` | `messages.copied`, `messages.error` |
| Progress bar | `completeMessage` | `messages.complete` |
| Skeleton | `loadedMessage` | `messages.loaded` |
| Toaster, `ToastProvider` | `label` | `messages.label` |
| Accordion | `onToggle(index, open)` | `onChange(value, open, index)` |
| Tabs | `onChange(index)` | `onChange(value, index)` |
| CSS | `var(--reply-move-base)` | `calc(var(--reply-duration-base) * var(--reply-move))` |

## Upgrading from 0.2

Version 0.3 renamed the library to Small Replies and its prefix from `mi-` to `reply-`. The old names no longer work.

| What | 0.2 | 0.3 |
| --- | --- | --- |
| Package | `micro-interactions` | `small-replies` |
| Classes | `mi-toggle` | `reply-toggle` |
| HTML attributes | `data-mi="tooltip"`, `data-mi-text` | `data-reply="tooltip"`, `data-reply-text` |
| CSS variables | `--mi-duration-base` | `--reply-duration-base` |
| Attributes read in JavaScript | `dataset.miText` | `dataset.replyText` |

Only the prefix changed. JavaScript functions, options and React components keep their names.

## Upgrading from 0.1

Version 0.2 moved every folder and settled on one name per interaction. The old names no longer work. This section uses the 0.2 names, so change `mi-` to `reply-` afterwards.

Every folder moved from its category to `interactions/`, so `feedback/toast/toast.js` is now `interactions/toast/toast.js`. Names in the package's own `index.js`, `react` and `styles.css` entry points stay the same unless listed here.

| Interaction | Folder | CSS class | JavaScript | `data-mi` |
| --- | --- | --- | --- | --- |
| Button | `button-press` → `button` | – | – | – |
| Toggle | `toggle-switch` → `toggle` | – | – | – |
| Checkbox group | `checkbox` → `checkbox-group` | – | – | – |
| Validated form | `field-validation` → `validated-form` | – | – | `form` → `validated-form` |
| Animated number | `number-change` → `animated-number` | `mi-number` → `mi-animated-number` | `createNumber` → `createAnimatedNumber` | – |
| Copy button | – | `mi-copy` → `mi-copy-button` | – | `copy` → `copy-button` |
| Like button | – | `mi-like` → `mi-like-button` | – | – |
| Character counter | – | `mi-counter` → `mi-character-counter` | – | `counter` → `character-counter` |
| Progress bar | – | `mi-progress` → `mi-progress-bar`, `mi-progress__bar` → `mi-progress-bar__fill` | `createProgress` → `createProgressBar` | – |
| Pull to refresh | – | `mi-ptr` → `mi-pull-to-refresh` | – | – |
| Animated list | – | `mi-list` → `mi-animated-list` | – | – |

- Parts of a class change with it: `mi-copy__icon` is now `mi-copy-button__icon`.
- React component names did not change. If you import their files directly, `ButtonPress.jsx` is now `Button.jsx` and `Checkbox.jsx` is now `CheckboxGroup.jsx`.
- Options, `data-mi-*` option attributes such as `data-mi-copy`, and design tokens did not change.
