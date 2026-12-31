<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
# Validated form

Points out a mistake once, and confirms the moment it is fixed.

**When to use:** Any form with rules.

**Trigger:** Leaving a changed field; each keystroke once an error shows; submit

| Motion | Duration | Easing |
| --- | --- | --- |
| Message opens | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Icon | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Shake on submit | 320ms (`slow`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |

## HTML and JavaScript

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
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
  <button type="submit" class="reply-button">Create account</button>
</form>
```

```js
import { createValidatedForm } from '/small-replies/interactions/validated-form/validated-form.js';

createValidatedForm(document.querySelector('#signup'), {
  validators: {
    // Runs after the browser's own rules pass. Return a message, or nothing.
    email: (value) => (value.endsWith('@example.com') ? 'That one’s just for examples. Use your own address.' : ''),
  },
  onSubmit: (data) => console.log('Submitting', data.get('email')),
});
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="validated-form"` element. It cannot pass `validators` or `onSubmit`, so keep the script when you need those.

## React

```jsx
import { Button, Field, ValidatedForm } from 'small-replies/react';

<ValidatedForm onSubmit={(data) => signUp(data.get('email'))}>
  <Field label="Work email" name="email" type="email" required
    error="Enter an email address, like name@company.com." />
  <Button type="submit">Create account</Button>
</ValidatedForm>
```

## Vue

```vue
<script setup>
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
    onSubmit: (data) => console.log('Submitting', data.get('email')),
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
    <button type="submit" class="reply-button">Create account</button>
  </form>
</template>
```

## Svelte

```svelte
<script>
  import { createValidatedForm } from 'small-replies';

  const validatedForm = (el) => createValidatedForm(el, {
    validators: {
      // Runs after the browser's own rules pass. Return a message, or nothing.
      email: (value) => (value.endsWith('@example.com') ? 'That one’s just for examples. Use your own address.' : ''),
    },
    onSubmit: (data) => console.log('Submitting', data.get('email')),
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
  <button type="submit" class="reply-button">Create account</button>
</form>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

Pass these to `createValidatedForm(element, options)`. The React version takes the same names as props.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `validators` | `{ [name]: (value, form) => string }` | `{}` | Your own rules, by input name. Return a message, or nothing when the value is fine. |
| `onSubmit` | `(data, form) => void` | – | Runs with the `FormData` when every field is valid, instead of the normal submit. |

Put `data-reply-error` on an input to replace the browser's own message for it.

`createValidatedForm(element, options)` returns:

| Method | What it does |
| --- | --- |
| `validate()` | Checks every field and returns `true` when all are valid. |
| `destroy()` | Removes the listeners and anything it added. |

React only:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `fieldsKey` | `any` | – | On `ValidatedForm`: change it when fields are added or removed, so they are picked up. |
| `label` | `string` | required | On `Field`: the field label. |
| `error` | `string` | the browser's message | On `Field`: shown when a browser rule fails. |

## Accessibility

- Errors are linked with `aria-describedby` and `aria-invalid`.
- A failed submit moves focus to the first problem, which also reads its message.
- Icon and text accompany the red border, so color is not the only signal.
- Reduced motion: no shake, and the message fades in.
- Client checks help people; the server still has to validate.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/validated-form/validated-form.css](validated-form.css)
- **JavaScript:** [interactions/validated-form/validated-form.js](validated-form.js), [shared/a11y.js](../../shared/a11y.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/validated-form/ValidatedForm.jsx](ValidatedForm.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
