<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# Validated form

Points out a mistake once, and confirms the moment it is fixed. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#validated-form-specimen).

**When to use:** Any form with rules.

**Trigger:** Leaving a changed field; each keystroke once an error shows; submit

| Motion | Duration | Easing |
| --- | --- | --- |
| Message opens | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Icon | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Shake, first problem only | 280ms (`slow`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/loading-button/loading-button.css">
<link rel="stylesheet" href="/small-replies/interactions/validated-form/validated-form.css">

<form id="signup" data-reply="validated-form">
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
```

```js
import { createValidatedForm } from '/small-replies/interactions/validated-form/validated-form.js';

createValidatedForm(document.querySelector('#signup'), {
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
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="validated-form"` element. It cannot pass `validators` or `onSubmit` or `onError`, so keep the script when you need those.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Field, LoadingButton, ValidatedForm } from 'small-replies/react';

// signUp returns a promise. Resolve to { errors: { email: '…' } } to show a server error by the field.
<ValidatedForm onSubmit={(data) => signUp(data.get('email'))}>
  <Field label="Work email" name="email" type="email" required
    error="Enter an email address, like name@company.com." />
  <LoadingButton type="submit">Create account</LoadingButton>
</ValidatedForm>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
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
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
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
</form>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createValidatedForm(element, options)`. In React, they are props of `<ValidatedForm>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `validators` | `{ [name]: (value, form) => string }` | `{}` | Your own rules, by input name. Return a message, or nothing when the value is fine. |
| `onSubmit` | `(data, form) => Promise or void` | – | Runs with the `FormData` when every field is valid, instead of the normal submit. Return a promise and further submits are ignored until it settles. Resolve to `{ errors: { [name]: message } }` to show server errors by their fields. |
| `onError` | `(error) => void` | logs to the console | Runs when that promise rejects, for your own logging. |
| `messages` | `{ error }` | `the button's own message` | Shown after the submit button when that promise rejects. |

A green tick shows only when it says something: after an error is fixed, or when one of your `validators` passes. A field that is just filled in gets none, and neither does a new value after the server refused one.

A submit button with the loading button markup shows loading, success and failure by itself. It needs no `action`, and one it has is ignored. Any other submit button gets only the failure message. An `errors` entry that matches no field shows after the button.

### HTML, Vue and Svelte

Methods that `createValidatedForm(element, options)` returns:

| Method | What it does |
| --- | --- |
| `validate()` | Checks every field and returns `true` when all are valid. |
| `destroy()` | Removes the listeners and anything it added. |

Put `data-reply-error` on an input to replace the browser's own message for it.

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `fieldsKey` | `any` | – | On `ValidatedForm`: change it when fields are added or removed, so they are picked up. |
| `label` | `string` | required | On `Field`: the field label. |
| `error` | `string` | the browser's message | On `Field`: shown when a browser rule fails. |

## Accessibility

- Errors are linked with `aria-describedby` and `aria-invalid`.
- A failed submit moves focus to the first problem, which also reads its message.
- Server errors do the same, unless focus has left the form. Then the message is only announced.
- While saving, the form has `aria-busy`, and everything typed is kept.
- Icon and text accompany the red border, so color is not the only signal.
- Reduced motion: no shake, and the message fades in.
- Client checks help people; the server still has to validate.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/button/button.css](../../interactions/button/button.css), [interactions/loading-button/loading-button.css](../../interactions/loading-button/loading-button.css), [interactions/validated-form/validated-form.css](validated-form.css)
- **JavaScript:** [interactions/validated-form/validated-form.js](validated-form.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js), [interactions/loading-button/loading-button.js](../../interactions/loading-button/loading-button.js)
- **React, as well:** [interactions/validated-form/ValidatedForm.jsx](ValidatedForm.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/loading-button/LoadingButton.jsx](../../interactions/loading-button/LoadingButton.jsx)
