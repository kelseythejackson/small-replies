# Changelog

## Unreleased

Nothing to change in your code.

### Added

- **Web components:** `<reply-loading-button>`, `<reply-copy-button>`, `<reply-progress-bar>`, `<reply-notification-badge>` and `<reply-animated-number>`. They use the same JavaScript, styles, announcements and reduced motion as the interactions they are named after. The [README](README.md#web-components) lists their attributes and events.
- **Web components with children:** tabs (`<reply-tabs>`, `<reply-tab>`, `<reply-tab-panel>`), accordion (`<reply-accordion>`, `<reply-accordion-item>`), segmented control (`<reply-segmented-control>`, `<reply-segment>`), menu (`<reply-menu-button>`, `<reply-menu-item>`) and `<reply-dialog>`. A parent holds an element for each part, so there are no class names to write. `<reply-tooltip>` goes around a button.
- **Web components in React 19 and Svelte 5:** types for their attributes, properties and events, from `small-replies/elements/react-jsx` and `small-replies/elements/svelte`. The [README](README.md#typescript) says where to import them.
- **Framework guides:** for [HTML](docs/frameworks/html.md), [React](docs/frameworks/react.md), [Express](docs/frameworks/express.md) and [Svelte](docs/frameworks/svelte.md), each with an example you can run.
- **Custom elements manifest:** `small-replies/custom-elements.json` describes every web component, for editors and tools.
- **Rendering on a server:** all web components work with `@lit-labs/ssr`. The [README](README.md#web-components) says what the browser needs.

### Fixed

- `<reply-like-button>`: `focus()` and `click()` did nothing. They now reach the native button inside.
- `<reply-like-button>`: `messages` had no effect when set after the element was on the page. It now applies right away.
- **Web components from a CDN:** `dist/small-replies-elements.min.js` needed `index.css` for its colors and timing. It now brings the styles it needs when the page has none. Your own tokens still win.

## 0.7.0

Released 2026-12-31. Nothing to change in your code.

### Added

- **Web components:** `<reply-button>` and `<reply-like-button>`, built with Lit, from `small-replies/elements/button.js` and `small-replies/elements/like-button.js`. `small-replies/elements` has both. Install `lit` to use them; nothing else needs it. For CDNs, `dist/small-replies-elements.min.js` includes it. They work with the keyboard and in forms, and use the same tokens, styles and JavaScript as the rest.
- `<reply-button ripple>` spreads a ripple from where it is pressed, or from the middle with the keyboard. With reduced motion there is none, and the color change stays.

## 0.6.0

Released 2026-12-31. Nothing to change in your code.

### Added

- Two bundled files for pages that load the library from a CDN: `dist/small-replies.min.css` and `dist/small-replies.min.js`. They hold everything except the React components, in 2 requests instead of 61. With npm, keep importing `small-replies` and `small-replies/styles.css`.

## 0.5.1

Released 2026-12-31.

### Fixed

- Character counter: in Firefox, the ring always looked full. It now fills as people type, as in other browsers. Nothing to change in your code.
- READMEs: the React, Vue and Svelte examples left out the import of the CSS.

## 0.5.0

Released 2026-12-31.

### Check before you upgrade

- **Dialog:** a press outside no longer closes a dialog that contains fields, so a stray press does not lose what people typed. Escape still closes it. Set `closeOnBackdrop` to `true` or `false` to decide yourself.
- **Animated number:** it shows the decimals of the value it counts to, up to 3, instead of rounding. Pass `format` to round. It counts in 280ms instead of 500ms, with `--reply-duration-slow` and `--reply-ease-out`.
- **Menu:** the item under the pointer takes focus, so only one is ever highlighted. Style `.reply-menu__item:focus`; there is no hover style anymore.
- **Pull to refresh:** the result stays for 600ms instead of a second.
- **Character counter:** the count shows only near the limit. `warnAt` is now a tenth of `max`, at least 5, instead of always 20. To show the count all the time, set `warnAt` to the same number as `max`. In React, the ring needs the `ring` prop.
- **Validated form:** the green tick shows only after an error is fixed or one of your `validators` passes, not on every filled field.
- **Copy and loading button:** they no longer shake on an error. The color, icon and message stay.
- **Imports:** only the documented paths of the package can be imported now. The rest, such as `shared/*.js` and the `.jsx` files, is internal. The [upgrade guide](UPGRADING.md#upgrading-from-04) lists what works.

### Added

- **Password field:** `createPasswordField` and `<PasswordField>` check off each requirement while people type, and show or hide the password. It works alone and in a validated form.
- **Autosave status:** `createAutosaveStatus` and `<AutosaveStatus>` save after a pause in typing and show Saving, Saved or Couldn’t save, with a retry button.
- **Reorderable list:** `createReorderableList` and `useReorderableList` let people drag items into order. The others open a gap where it will land. Move buttons do the same without dragging, as WCAG 2.5.7 asks.
- **File upload:** `createFileUpload` and `<FileUpload>` take dropped or chosen files, with progress, cancel and retry for each.
- **Segmented control** and **radio group:** `createSegmentedControl`, `<SegmentedControl>` and `<RadioGroup>`, made of native radios.
- **Connection status:** `createConnectionStatus` and `<ConnectionStatus>` show a banner while the connection is gone, and say briefly when it is back.
- **Notification badge:** `createNotificationBadge` and `<NotificationBadge>` show a count that pops once when it goes up.
- **Load more:** a recipe with the loading button and the animated list. Focus continues at the first new item.
- Toast: `show()` also returns `update()`, `promise()` follows one task in one toast, and the type `loading` shows a spinner.
- Skeleton: `set()` also shows `empty` and `error`, each with its own part in the markup. In React, use `state`, `empty` and `error`.
- Toggle and like button: `set()` shows a change from elsewhere, such as newer data, without calling `onChange`. In React, `LikeButton` follows its `count`.
- React tabs: `defaultTab` picks the tab that starts selected.
- React accordion: `defaultOpen` also takes a list.
- Button: a danger style, `reply-button--danger` or `<Button danger>`, solid or `quiet`. Its text color is the new token `--reply-color-on-danger`.
- `init()` warns in the console about names it does not know, interactions that need a `create*()` call, and missing markup. One broken element no longer stops the rest.
- `create*()` functions say which element or class is missing, instead of "Cannot read properties of null".
- Tooltip: right after one closes, the next opens without a wait, and only one shows at a time.
- Animated list: items also slide sideways, such as in a grid.

### Fixed

- Right-to-left pages: with `dir="rtl"`, the toggle, progress bar, skeleton, menu, toasts, tooltip, animated list and the icon in form fields now mirror, as tabs already did. The new token `--reply-dir` helps your own CSS do the same.
- Accordion: panels seemed to jump open and shut, because most of the movement was over in a few frames. The height, fade and arrow now ease in and out together.
- Button: the `hidden` attribute now hides it.
- Toasts: older ones jumped when a new one arrived. They now slide. A leaving toast also grew by 18px first, which pushed the ones above it.
- React: importing one component no longer adds all the others to your bundle. `Toggle` alone is 2.3 KB instead of 17.8 KB, minified and gzipped.

## 0.4.0

Released 2026-12-30.

### Check before you upgrade

- **Names:** callbacks for a new state are all `onChange`, and texts are all in `messages`. Tabs and accordion report a value first, and the position after it. The [upgrade guide](UPGRADING.md#upgrading-from-03) lists every old and new name.
- **CSS:** the library is in the cascade layer `reply`, so any CSS of yours outside a layer wins over it, including resets and rules for plain elements. See [your own CSS](README.md#your-own-css).
- **Tokens:** `--reply-move-fast`, `-base` and `-slow` are gone. Multiply a duration by `--reply-move` instead.
- **Loading button:** as the submit button of a validated form, it no longer runs its own `action`, and the console shows a warning. The form's `onSubmit` drives it instead.
- **Validated form:** when `onSubmit` returns a promise, further submits are ignored until it settles.
- **Like button:** the default error message is now "Couldn’t save that. Try again."
- **Skeleton:** the shapes wait 200ms before they appear, then stay at least 400ms. Set `delay` and `minDuration` to change that.
- **Loading button:** the label stays for 150ms before the spinner appears, and `minDuration` counts from then. A fast action goes straight to its result. Set `delay` to change that.
- **Pull to refresh:** `messages.done` now also shows above the list for a second, and says "Updated" instead of "Up to date". Set it to `''` to skip it.
- **Menu:** the list is now a popover that JavaScript positions. Remove your own CSS for its `position`, `inset` or `z-index`. To line it up with the right edge of its button, set `align: 'end'`. The `--reply-z-menu` token is gone.
- **Timing:** `--reply-duration-slow` is 280ms instead of 320ms.
- **React:** `small-replies/react` is now compiled, so Next.js no longer needs `transpilePackages`.

### Added

- It is on npm: `npm install small-replies`.
- `configure({ messages })` sets every text for the whole app. The character counter, toaster and animated list had texts that could not be changed.
- Tokens work on part of a page, also for what JavaScript animates. `duration()` and `easing()` take an element.
- Tabs and accordion: `select()` and `toggle()` take a value or a position.
- Types when you import a single file.
- Dialog: `createDialog` and `<Dialog>`, a native modal that also leaves with motion.
- Undo: a recipe that removes at once and saves when the toast ends.
- Toast: `onEnd({ actionUsed })` runs once, however the toast ends, also when the page closes.
- Types for the plain functions and the React components.
- Validated form: server errors by field, `onError` and `messages.error`.
- Loading button: `track(promise)` and `delay`.
- Pull to refresh: `onRefresh` can resolve to `{ message }`, such as "3 new".
- React components pass their `ref` on.
- A license (MIT).

### Fixed

- Validated form: a loading button could show success while a field still had an error. A failed submit now shakes only the first problem.
- React: components crashed or lost their behavior when given a `ref`, and validators kept using old values.
- Toasts: they could not be used while a dialog was open, and a full stack dropped errors and toasts with an action.
- Animated list: rows jumped when a second change arrived during an animation. The gap now closes while a removed item fades.
- Animated number: it showed old values when updates came quickly.
- Animated list: an element that was removed can be put back. It used to stay invisible.
- Menu: Escape also closed the dialog around it.
- Menu: it could run off the side of the screen, or be cut off by the element around it.
- Tooltip: inside a dialog, it closed when the pointer moved onto it.
- Button: disabled and busy buttons, and disabled menu items, reacted to hover.
- Toasts and announcements: with two dialogs open, they could end up in the one behind.
- Pull to refresh: it reacted to sideways swipes.
- Toggle and like button: after quick changes, or a value set from code, a failed save could go back to the wrong state.
- Accordion and tabs: one inside another did not work.
- Validated form: a character counter over its limit did not stop the submit.

## 0.3.0

- Renamed the library to Small Replies and its prefix from `mi-` to `reply-`. See the [upgrade guide](UPGRADING.md#upgrading-from-02).
