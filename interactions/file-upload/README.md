<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# File upload

Shows that a file was accepted, and how far along it is. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#file-upload-specimen).

**When to use:** Attachments and imports that upload right away. To send files together with a form, a plain file input is enough.

**Trigger:** File dropped or chosen

| Motion | Duration | Easing |
| --- | --- | --- |
| File appears | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Progress | 280ms (`slow`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| File leaves | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/progress-bar/progress-bar.css">
<link rel="stylesheet" href="/small-replies/interactions/file-upload/file-upload.css">

<div class="reply-file-upload" id="attachments">
  <label class="reply-file-upload__zone">
    <span><strong>Drop files here, or choose them</strong><br>
    <span class="reply-file-upload__hint">Images and PDFs, up to 5 MB</span></span>
    <input type="file" multiple accept="image/*,.pdf">
  </label>
  <ul class="reply-file-upload__list"></ul>
</div>
<label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" id="attachments-fail"> Make the next upload fail</label>
```

```js
import { createFileUpload } from '/small-replies/interactions/file-upload/file-upload.js';

const fail = document.querySelector('#attachments-fail');

createFileUpload(document.querySelector('#attachments'), {
  maxSize: 5_000_000,
  // Your request. fetch() cannot tell how much was sent, so use XMLHttpRequest:
  // xhr.upload.onprogress = (event) => onProgress((event.loaded / event.total) * 100);
  upload: async (file, { signal, onProgress }) => {
    const breaks = fail.checked;
    fail.checked = false;
    for (let percent = 0; percent <= 100; percent += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      signal.throwIfAborted();
      if (breaks && percent === 60) throw new Error('Demo: connection lost');
      onProgress(percent);
    }
    return `/files/${file.name}`; // onChange gets this as result
  },
  onError: () => {}, // your logging
  onChange: (files) => console.log(files.map(({ result }) => result)),
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { FileUpload } from 'small-replies/react';

// uploadFile returns a promise. Reject it when the upload fails.
<FileUpload
  accept="image/*,.pdf" maxSize={5_000_000} hint="Images and PDFs, up to 5 MB"
  upload={(file, { signal, onProgress }) => uploadFile(file, signal, onProgress)}
  onChange={(files) => setAttachments(files.map(({ result }) => result))}
>
  Drop files here, or choose them
</FileUpload>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createFileUpload } from 'small-replies';

// Your request. fetch() cannot tell how much was sent, so this uses XMLHttpRequest.
const upload = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  xhr.upload.onprogress = (event) => onProgress((event.loaded / event.total) * 100);
  xhr.onload = () => (xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(xhr.statusText)));
  xhr.onerror = () => reject(new Error('No connection'));
  signal.addEventListener('abort', () => xhr.abort());
  xhr.open('POST', '/files');
  xhr.send(file);
});

const attachments = ref([]);
const root = ref(null);
let files;
onMounted(() => {
  files = createFileUpload(root.value, {
    upload,
    maxSize: 5_000_000,
    onChange: (uploaded) => { attachments.value = uploaded.map(({ result }) => result); },
  });
});
onBeforeUnmount(() => files.destroy()); // stops what is still uploading
</script>

<template>
  <div ref="root" class="reply-file-upload">
    <label class="reply-file-upload__zone">
      <span><strong>Drop files here, or choose them</strong><br>
      <span class="reply-file-upload__hint">Images and PDFs, up to 5 MB</span></span>
      <input type="file" multiple accept="image/*,.pdf">
    </label>
    <ul class="reply-file-upload__list"></ul>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createFileUpload } from 'small-replies';

  // Your request. fetch() cannot tell how much was sent, so this uses XMLHttpRequest.
  const upload = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (event) => onProgress((event.loaded / event.total) * 100);
    xhr.onload = () => (xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(xhr.statusText)));
    xhr.onerror = () => reject(new Error('No connection'));
    signal.addEventListener('abort', () => xhr.abort());
    xhr.open('POST', '/files');
    xhr.send(file);
  });

  let attachments = $state([]);
  const fileUpload = (el) => createFileUpload(el, {
    upload,
    maxSize: 5_000_000,
    onChange: (uploaded) => { attachments = uploaded.map(({ result }) => result); },
  }).destroy; // stops what is still uploading
</script>

<div {@attach fileUpload} class="reply-file-upload">
  <label class="reply-file-upload__zone">
    <span><strong>Drop files here, or choose them</strong><br>
    <span class="reply-file-upload__hint">Images and PDFs, up to 5 MB</span></span>
    <input type="file" multiple accept="image/*,.pdf">
  </label>
  <ul class="reply-file-upload__list"></ul>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createFileUpload(element, options)`. In React, they are props of `<FileUpload>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `upload` | `(file, { signal, onProgress }) => Promise` | required | Uploads one file. Reject when it fails. `signal` aborts when people cancel, and `onProgress` takes 0 to 100. |
| `onChange` | `(files) => void` | – | Receives `[{ file, result }]`: every uploaded file still in the list, with what `upload` resolved to. |
| `onError` | `(error, file) => void` | logs to the console | Runs when an upload fails, for your own logging. |
| `maxSize` | `number` | – | Largest size in bytes. Larger files are refused, and the list says why. |
| `parallel` | `number` | `3` | How many upload at the same time. The rest wait. |
| `messages` | `{ added, finished, waiting, done, error, wrongType, tooLarge, cancel, retry, remove }` | English texts | Every text it shows or announces. `added` and `finished` get a count, and `tooLarge` gets the limit in words. |

Browsers use `accept` only in their file picker, so this also checks dropped files. Your server still has to check every file: these checks help people, they do not protect you.

Removing an uploaded file takes it out of the list and calls `onChange`. It does not delete it on your server.

### HTML, Vue and Svelte

Methods that `createFileUpload(element, options)` returns:

| Method | What it does |
| --- | --- |
| `add(files)` | Adds files from elsewhere, such as a paste. |
| `destroy()` | Removes the listeners and anything it added. |

Put `accept` and `multiple` on the file input.

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `children` | `ReactNode` | required | The text of the drop area. |
| `hint` | `ReactNode` | – | A line below it, such as the types and size you accept. |
| `accept` | `string` | – | As on a file input. |
| `multiple` | `boolean` | `true` | With `false`, a new file replaces the old one. |
| `disabled` | `boolean` | `false` | Turns the file input off. |

## Accessibility

- A native file input covers the area, so click, tap, Enter and Space all open the file picker. Dropping is only a shortcut.
- Each file has a named progress bar and named buttons.
- Announces how many files were added, each failure at once, and once when everything is uploaded.
- Focus moves to the next file when one is removed, and from the last one to the file input.
- A file dropped next to the area does nothing, instead of replacing the page.
- Reduced motion: files fade, and the bar jumps to its value.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/progress-bar/progress-bar.css](../../interactions/progress-bar/progress-bar.css), [interactions/file-upload/file-upload.css](file-upload.css)
- **JavaScript:** [interactions/file-upload/file-upload.js](file-upload.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js), [interactions/animated-list/animated-list.js](../../interactions/animated-list/animated-list.js), [shared/flip.js](../../shared/flip.js), [shared/motion.js](../../shared/motion.js), [interactions/progress-bar/progress-bar.js](../../interactions/progress-bar/progress-bar.js)
- **React, as well:** [interactions/file-upload/FileUpload.jsx](FileUpload.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
