<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# Password field

Checks off each requirement while people type, and lets them see what they typed. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#password-field-specimen).

**When to use:** Choosing a new password. For signing in, leave out the requirements and keep the Show button.

**Trigger:** Typing; click on Show; leaving the field with something missing

| Motion | Duration | Easing |
| --- | --- | --- |
| Check | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Color | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Announce after pause | 1000ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/validated-form/validated-form.css">
<link rel="stylesheet" href="/small-replies/interactions/password-field/password-field.css">

<div class="reply-password-field reply-field" id="password-field" data-reply="password-field">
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
```

```js
import { createPasswordField } from '/small-replies/interactions/password-field/password-field.js';

createPasswordField(document.querySelector('#password-field'));
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="password-field"` element.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { LoadingButton, PasswordField, ValidatedForm } from 'small-replies/react';

<ValidatedForm onSubmit={(data) => savePassword(data.get('password'))}>
  <PasswordField label="New password" name="password" required
    rules={[
      { label: 'At least 12 characters', pattern: '.{12,}' },
      { label: 'A capital letter', pattern: '[A-Z]' },
      { label: 'A number', pattern: '[0-9]' },
    ]} />
  <LoadingButton type="submit">Save password</LoadingButton>
</ValidatedForm>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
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
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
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
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createPasswordField(element, options)`. In React, they are props of `<PasswordField>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `messages` | `{ show, hide, showLabel, hideLabel, shown, hidden, met, unmet, progress, error }` | `"Show", "Hide", "Show password", "Hide password", "Password is visible", "Password is hidden", "met", "not met", "1 of 3 requirements met", "This password doesn’t meet every requirement yet."` | `progress` is a function that takes how many are met and the total. The labels are the names of the button for screen readers, `shown`, `hidden` and `progress` are announced, and `met` and `unmet` are read after each requirement. |

Unmet requirements make the input invalid for the browser, so they stop a plain form too. In a [validated form](../validated-form/README.md), the form shows the message and moves focus. Put rules that need other data, such as "not your email address", in its `validators`.

### HTML, Vue and Svelte

Methods that `createPasswordField(element, options)` returns:

| Method | What it does |
| --- | --- |
| `update()` | Checks again after you change the value from code. |
| `destroy()` | Removes the listeners and anything it added. |

Each `data-reply-rule` is a regular expression that has to match somewhere in the password, so `[0-9]` means it contains a number. The list and the Show button are optional.

In a [validated form](../validated-form/README.md), keep the `reply-field` classes and the error row, or there is no place for the message.

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | required | The field label. |
| `rules` | `{ label, pattern }[]` | `[]` | The requirements. `pattern` is a regular expression, as text. |
| `error` | `string` | the default message | Shown in a `ValidatedForm` when the password is missing or not finished. |
| `reveal` | `boolean` | `true` | The Show button. |

## Accessibility

- The requirements are in the field's description, each with "met" or "not met" in words.
- After a pause in typing, the number of met requirements is announced. The password itself never is.
- Nothing is marked as wrong while people type. Unmet requirements turn red only after they leave the field.
- A press on Show keeps the cursor in the field, and the button changes its name to say what it does next.
- The password is hidden again on submit, and never sent to a spell checker while it shows.
- Pasting and password managers work as usual.
- Reduced motion: the check fades in without growing.
- Check the password again on the server.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/validated-form/validated-form.css](../../interactions/validated-form/validated-form.css), [interactions/password-field/password-field.css](password-field.css)
- **JavaScript:** [interactions/password-field/password-field.js](password-field.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/password-field/PasswordField.jsx](PasswordField.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/loading-button/loading-button.css](../../interactions/loading-button/loading-button.css), [interactions/loading-button/LoadingButton.jsx](../../interactions/loading-button/LoadingButton.jsx), [interactions/loading-button/loading-button.js](../../interactions/loading-button/loading-button.js), [shared/motion.js](../../shared/motion.js), [interactions/validated-form/ValidatedForm.jsx](../../interactions/validated-form/ValidatedForm.jsx), [interactions/validated-form/validated-form.js](../../interactions/validated-form/validated-form.js)
