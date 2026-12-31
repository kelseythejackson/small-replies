# Changelog

## 0.4.0

### Check before you upgrade

- **Names:** callbacks for a new state are all `onChange`, and texts are all in `messages`. Tabs and accordion report a value first, and the position after it. The [README](README.md#upgrading-from-03) lists every old and new name.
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

- Renamed the library to Small Replies and its prefix from `mi-` to `reply-`. See the [README](README.md#upgrading-from-02).
