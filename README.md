[![Every press deserves an answer. Beside it, a button turns into a green check, and a wave of colorful interface controls spreads around it.](https://kelseythejackson.github.io/small-replies/landing/share/share.gif)](https://kelseythejackson.github.io/small-replies/)

# Small Replies

Small web components, built with [Lit](https://lit.dev), so they work in plain HTML and in any framework:

- **Complete button:** shows its work is running, then draws a check when it is done.
- **[Sliding tabs](#sliding-tabs):** a line stretches as it slides to the chosen tab.
- **[OTP input](#otp-input):** takes a one-time code. When it is right, the cells move together into one bar.
- **[Reorder list](#reorder-list):** people drag its rows into order, and a slot shows where a row will land.
- **[Drop zone](#drop-zone):** its corners close around a file, and it fills up while the file uploads.
- **[Switch](#switch):** its thumb stretches toward where it is about to go while it is pressed.
- **[Text swap](#text-swap):** the letters of a link or button roll up one after another when people point at it.

**[See it](https://kelseythejackson.github.io/small-replies/)** or **[read the docs](https://kelseythejackson.github.io/small-replies/docs/)**

## Use it

### In plain HTML

```html
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/small-replies@0.8.0/dist/small-replies.min.js"
></script>

<reply-complete-button>Complete</reply-complete-button>
```

The script teaches the browser what `<reply-complete-button>` is. There is nothing to install.

### With a bundler

For apps built with a tool such as Vite:

```bash
npm install small-replies
```

Import it once, such as in `main.js`. Then use the tag anywhere:

```js
import "small-replies";
```

```html
<reply-complete-button>Complete</reply-complete-button>
```

## Connect your work

By itself it only plays. To show how real work goes, pass a promise when it is pressed:

```js
document
  .querySelector("reply-complete-button")
  .addEventListener("reply-action", (event) => {
    event.detail.waitUntil(completeTask(7));
  });
```

The spinner turns until the promise settles. If it rejects, the label comes back with a message under it, and people can try again. `fetch()` does not reject when the server says it failed, so check `response.ok`.

## Choose a look

```html
<reply-complete-button appearance="checkbox">Complete</reply-complete-button>
```

| `appearance`       | While it works                                                                            | When done                           |
| ------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------- |
| `circle` (default) | Folds into a ring, and an arc runs around its edge                                        | The ring fills green, with a check  |
| `checkbox`         | Folds into an empty checkbox with a spinner                                               | The box gets ticked                 |
| `fill`             | Keeps its label while color fills it from the left. It does not know how far the work is. | Turns green, with a check           |
| `underline`        | The line under the word paces back and forth                                              | A check takes the place of the word |
| `key`              | Goes down and stays down, with a spinner                                                  | Pops back up in green, with a check |

It is the only attribute.

## Sliding tabs

```html
<reply-tab-group>
  <reply-tab panel="general">General</reply-tab>
  <reply-tab panel="custom">Custom</reply-tab>
  <reply-tab panel="billing" disabled>Billing</reply-tab>

  <reply-tab-panel name="general" active
    >This is the general tab panel.</reply-tab-panel
  >
  <reply-tab-panel name="custom">This is the custom tab panel.</reply-tab-panel>
  <reply-tab-panel name="billing"
    >This is the billing tab panel.</reply-tab-panel
  >
</reply-tab-group>
```

A tab shows the panel with the same name, and there is no script to write. You can add, remove and change them at any time.

| Element             | Attribute  | What it does                                                                                           |
| ------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| `<reply-tab-group>` | `label`    | Names the row of tabs for screen readers                                                               |
| `<reply-tab>`       | `panel`    | The `name` of the panel it shows                                                                       |
|                     | `disabled` | People cannot choose it                                                                                |
| `<reply-tab-panel>` | `name`     | Links it to its tab                                                                                    |
|                     | `active`   | Shows it. Set it on the one to start with, or later to change to it. Without it, the first tab starts. |

- **Keyboard:** the left and right arrow keys, Home and End change the tab.
- **Many tabs:** the row scrolls sideways when they do not fit.
- **Color:** `--reply-accent` is the line, and `--reply-focus` the line around a tab with keyboard focus. The text has the color of the page.
- **More styles:** `<reply-tab>` and `<reply-tab-panel>` take your CSS directly. In the group, there are `::part(list)` and `::part(line)`.
- **Reduced motion:** the line jumps instead of sliding.

## OTP input

```html
<form>
  <reply-otp-input name="code"></reply-otp-input>
  <button>Continue</button>
</form>
```

In a form, that is all: the code is sent with the rest, and only when it is complete. To check it as soon as the last digit is in, pass a promise:

```js
const field = document.querySelector("reply-otp-input");
field.addEventListener("reply-action", (event) => {
  event.detail.waitUntil(checkCode(field.value));
});
```

The digits ripple while it runs. If the promise rejects, they drop out, and people can try again. `fetch` does not reject when the server says no, so throw an error yourself when the response is not `ok`. Check the code on your server too, since anything in a page can be changed.

| Attribute  | What it does                                                 |
| ---------- | ------------------------------------------------------------ |
| `label`    | The text above it. "Verification code" by default.           |
| `name`     | Its name in the form                                         |
| `length`   | How many digits, from 1 to 12. 6 by default.                 |
| `disabled` | People cannot use it                                         |
| `value`    | The digits so far. Set it to an empty string to start again. |

- **Typing:** it is one real field, so pasting, correcting and filling in a code from a text message work. Anything that is not a digit is left out.
- **Color and size:** `--reply-size`, `--reply-accent` for the line around the next cell, `--reply-success`, `--reply-on-success` and `--reply-danger`.
- **More styles:** `::part(label)`, `::part(cell)`, `::part(frame)` and `::part(error)`.
- **Reduced motion:** nothing moves. Colors and digits fade.

## Reorder list

```html
<reply-reorder-list label="Packing list">
  <reply-reorder-item>Passport</reply-reorder-item>
  <reply-reorder-item>Phone charger</reply-reorder-item>
  <reply-reorder-item>Rain jacket</reply-reorder-item>
</reply-reorder-list>
```

`label` names the list for screen readers. An item can hold anything, such as a link or a checkbox. You can add and remove items at any time.

There are three ways to move an item: drag its handle, use the arrow keys, Home and End on the handle, or click the handle for buttons. Escape cancels a drag. Near the top or bottom of the screen, the page scrolls along.

To save the order, listen for `reply-reorder`:

```js
list.addEventListener("reply-reorder", (event) => {
  const { item, from, to } = event.detail; // places, from 0
  saveOrder(item.id, to);
});
```

The list moves the elements right after this event. **React, Vue and Svelte** want to do that themselves, so call `event.preventDefault()` and change your own list. Give the items stable keys, and not their places. In React:

```jsx
<reply-reorder-list
  label='Packing list'
  onreply-reorder={(event) => {
    event.preventDefault();
    const { from, to } = event.detail;
    setItems((items) => items.toSpliced(from, 1).toSpliced(to, 0, items[from]));
  }}
>
  {items.map((item) => (
    <reply-reorder-item key={item.id}>{item.name}</reply-reorder-item>
  ))}
</reply-reorder-list>
```

- **Color:** `--reply-accent` is the slot, `--reply-surface` the row people drag, and `--reply-focus` the line around a button with keyboard focus.
- **More styles:** `::part(slot)` on the list, and `::part(row)` and `::part(handle)` on the items.
- **Reduced motion:** the row still follows the pointer, but does not tilt, and the others jump to their places.

## Drop zone

```html
<form method="post" enctype="multipart/form-data">
  <reply-dropzone name="photo" accept="image/*,.pdf" max-size="10"
    >An image or a PDF, up to 10 MB</reply-dropzone
  >
  <button>Send</button>
</form>
```

In a form, that is all: the file is sent with the rest. To upload it right away, pass a promise:

```js
const zone = document.querySelector("reply-dropzone");
zone.addEventListener("reply-action", (event) => {
  const { signal, waitUntil } = event.detail;
  waitUntil(
    fetch("/upload", { method: "POST", body: zone.file, signal }).then(
      (response) => {
        if (!response.ok) throw new Error("The server said no");
      },
    ),
  );
});
```

`signal` stops the upload when people press the cross. If the promise rejects, they can try again.

`fetch` cannot tell how much is uploaded, so the zone pulses. With `XMLHttpRequest` you can set `zone.progress`, from 0 to 100, and the zone fills up.

| Attribute  | What it does                                                  |
| ---------- | ------------------------------------------------------------- |
| `label`    | The text in it. "Drop a file here, or choose one" by default. |
| `name`     | Its name in the form                                          |
| `accept`   | Which files it takes, as in `<input type="file">`             |
| `max-size` | The biggest file it takes, in MB                              |
| `disabled` | People cannot use it                                          |

- **What is in it:** the hint. The file is in the `file` property, and `zone.file = undefined` empties it.
- **One file:** it takes one at a time, and says so when people drop more.
- **Next to it:** a file dropped beside the zone would replace the page, so the zone stops that.
- **Your server:** check the type and size there too, since anything in a page can be changed.
- **Color:** `--reply-accent`, `--reply-success`, `--reply-danger` and `--reply-focus`.
- **More styles:** `::part(zone)`, `::part(frame)` and `::part(problem)`.
- **Reduced motion:** nothing slides. Colors fade, and the fill jumps along.

## Switch

```html
<form>
  <reply-switch name="notifications" checked>Email notifications</reply-switch>
</form>
```

In a form, that is all: it sends `on` when it is on, and nothing when it is off. To know when people flip it, listen for `change`, as with a checkbox:

```js
const toggle = document.querySelector("reply-switch");
toggle.addEventListener("change", () => save(toggle.checked));
```

| Attribute  | What it does                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `checked`  | It starts on. People change only the `checked` property, so resetting a form goes back to what you wrote here. |
| `name`     | Its name in the form                                                                                          |
| `disabled` | People cannot use it                                                                                          |

- **What is in it:** the label. It names the switch for screen readers too, so it always needs one.
- **Keyboard:** Space flips it.
- **Wider:** the label and the switch go to opposite ends, as in a list of settings.
- **Color and size:** `--reply-accent` is the track when it is on, `--reply-focus` the line around it with keyboard focus, and `--reply-size` the width of the track. `52px` by default.
- **More styles:** `::part(label)`, `::part(track)` and `::part(thumb)`.
- **Reduced motion:** the thumb jumps, and the color fades.

## Text swap

```html
<a href="/work"><reply-text-swap>Our work</reply-text-swap></a>
```

Put it in your own link or button, around the text. When people point at that link or button, or reach it with the keyboard, the letters roll up one after another, each followed by its copy. It has no attributes, and there is no script to write. It only moves: what a press does is up to your link or button.

- **What is in it:** only text. Put an icon beside it.
- **Without a link or button:** pointing at the text itself sets it off.
- **Color:** the font and color are those around it. `::part(next)` is the letters that roll in.
- **Screen readers:** they read your text once, and never the letters that move.
- **Touch:** it stays still, as a finger cannot point without pressing.
- **Scripts:** where letters join, such as in Arabic, the text stays still.
- **Reduced motion:** nothing moves.

## Load only one

Use `small-replies/complete-button`, `small-replies/tab-group`, `small-replies/otp-input`, `small-replies/reorder-list`, `small-replies/dropzone`, `small-replies/switch` or `small-replies/text-swap` instead of `small-replies`.

## Frameworks

**React 19:**

```jsx
import "small-replies";

<reply-complete-button
  onreply-action={(event) => event.detail.waitUntil(completeTask(7))}
>
  Complete
</reply-complete-button>;
```

For TypeScript, add `import type {} from 'small-replies/react-jsx';` once. React 18 needs a wrapper made with [`@lit/react`](https://lit.dev/docs/frameworks/react/).

**Vue:** set `compilerOptions.isCustomElement` to `(tag) => tag.startsWith('reply-')`.

```vue
<reply-complete-button
  @reply-action="(event) => event.detail.waitUntil(completeTask(7))"
>Complete</reply-complete-button>
```

**Svelte 5:** for TypeScript, add `import 'small-replies/svelte';` to `src/app.d.ts`.

```svelte
<reply-complete-button onreply-action={(event) => event.detail.waitUntil(completeTask(7))}>Complete</reply-complete-button>
```

## Style the button

Set these on the button, or on anything around it. The font is that of the page, and the colors follow its `color-scheme`.

| Property                                | What it colors or sizes                                |
| --------------------------------------- | ------------------------------------------------------ |
| `--reply-size`                          | The height, which the rest follows. `52px` by default. |
| `--reply-surface`                       | The button. `underline` has none.                      |
| `--reply-text`                          | The label, and the line of `underline`                 |
| `--reply-success`, `--reply-on-success` | The button when it is done, and the check              |
| `--reply-danger`                        | The message when it failed                             |
| `--reply-focus`                         | The line around it with keyboard focus                 |

For more, use `::part(button)`, `::part(pill)` and `::part(error)`.

## Accessibility of the button

- It is a native button, so Enter and Space work. It keeps focus while it runs, and ignores more presses.
- Each step is announced, in English, and the button keeps its name.
- With reduced motion nothing moves or changes size. Colors, the spinner and the check only fade.
- Nothing next to it moves, in any look.

It does not submit forms.

## Browsers

Chrome 123, Safari 17.5 and Firefox 120, or newer.

## License

[MIT](LICENSE).

To change it, see [Contributing](CONTRIBUTING.md). Coming from 0.7? See [Upgrading](UPGRADING.md).
