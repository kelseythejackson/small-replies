# Changelog

## 0.4.0 (not released yet)

### Check before you upgrade

- **Loading button:** as the submit button of a validated form, it no longer runs its own `action`, and the console shows a warning. The form's `onSubmit` drives it instead.
- **Validated form:** when `onSubmit` returns a promise, further submits are ignored until it settles.
- **Like button:** the default error message is now "Couldn’t save that. Try again."
- **Skeleton:** the shapes wait 200ms before they appear, then stay at least 400ms. Set `delay` and `minDuration` to change that.
- **Pull to refresh:** `messages.done` now also shows above the list for a second. Set it to `''` to skip it.
- **Timing:** `--reply-duration-slow` is 280ms instead of 320ms.
- **React:** `small-replies/react` is now compiled, so Next.js no longer needs `transpilePackages`.

### Added

- Types for the plain functions and the React components.
- Validated form: server errors by field, `onError` and `errorMessage`.
- Loading button: `track(promise)`.
- React components pass their `ref` on.
- A license (MIT).

### Fixed

- Validated form: a loading button could show success while a field still had an error. A failed submit now shakes only the first problem.
- React: components crashed or lost their behavior when given a `ref`, and validators kept using old values.
- Toasts: they could not be used while a dialog was open, and a full stack dropped errors and toasts with an action.
- Animated list: rows jumped when a second change arrived during an animation. The gap now closes while a removed item fades.
- Animated number: it showed old values when updates came quickly.
- Pull to refresh: it reacted to sideways swipes.

## 0.3.0

- Renamed the library to Small Replies and its prefix from `mi-` to `reply-`. See the [README](README.md#upgrading-from-02).
