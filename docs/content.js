// What the docs say. scripts/build-docs.mjs makes the pages from it, and docs.js uses `play` in the browser.
// The tables under "API" are not here: they come from the comments in src/.
import { escape } from './code.js';

export const CDN = '<script type="module" src="https://cdn.jsdelivr.net/npm/small-replies@0.8.0/dist/small-replies.min.js"></script>';
const button = (attributes = '', label = 'Save') => `<reply-complete-button${attributes}>${label}</reply-complete-button>`;
const list = (names, label = 'Packing list') => `<reply-reorder-list label="${label}">\n${names.map((name) => `  <reply-reorder-item>${name}</reply-reorder-item>`).join('\n')}\n</reply-reorder-list>`;
const tabs = ({ off = false, start = 'Plan' } = {}) => `<reply-tab-group label="Trip">
  <reply-tab panel="plan">Plan</reply-tab>
  <reply-tab panel="people">People</reply-tab>
  <reply-tab panel="budget"${off ? ' disabled' : ''}>Budget</reply-tab>

  <reply-tab-panel name="plan"${start === 'Plan' ? ' active' : ''}>Three days by the sea.</reply-tab-panel>
  <reply-tab-panel name="people"${start === 'People' ? ' active' : ''}>Four people and a dog.</reply-tab-panel>
  <reply-tab-panel name="budget">600 in all.</reply-tab-panel>
</reply-tab-group>`;
const attribute = (name, value) => (value === true ? ` ${name}` : value ? ` ${name}="${String(value).replace(/"/g, '&quot;')}"` : '');
const between = (value, min, max) => Math.min(max, Math.max(min, Math.round(value) || min));
const packing = ['Passport', 'Phone charger', 'Rain jacket', 'Good book', 'Sunscreen', 'Snacks'];

export const components = {
  'complete-button': {
    name: 'Complete button', tags: ['reply-complete-button'],
    lead: 'Shows its work is running, then draws a check when it is done.',
    examples: [
      { title: 'Appearance', text: 'Use the `appearance` attribute to choose one of five looks. Press each one to see how it works.', html: ['circle', 'checkbox', 'fill', 'underline', 'key'].map((look) => button(` appearance="${look}"`, look[0].toUpperCase() + look.slice(1))).join('\n') },
      { title: 'Connect your work', text: 'By itself it only plays. Pass `waitUntil` a promise, and the spinner turns until your work is done.', html: button(), js: `button.addEventListener('reply-action', (event) => {\n  event.detail.waitUntil(save());\n});` },
      { title: 'When it fails', text: 'If the promise rejects, the label comes back with a message, and people can try again. `fetch` does not reject when the server says no, so check `response.ok`.', html: button(), js: `button.addEventListener('reply-action', (event) => {\n  event.detail.waitUntil(fetch('/save').then((response) => {\n    if (!response.ok) throw new Error('Not saved');\n  }));\n});`, fail: true },
      { title: 'Color and size', text: 'Set the CSS properties on the button, or on anything around it.', html: button(' style="--reply-surface: #b5276f; --reply-text: white; --reply-size: 64px"') },
    ],
    access: ['It is a native button, so Enter and Space work.', 'It keeps focus while it runs, and ignores more presses.', 'Each step is announced, and the button keeps its name.', 'With reduced motion, nothing moves. Colors, the spinner and the check only fade.'],
    knobs: [{ id: 'look', name: 'Appearance', choices: ['circle', 'checkbox', 'fill', 'underline', 'key'] }, { id: 'label', name: 'Label', text: 'Update' }, { id: 'fail', name: 'Make it fail', check: true, demoOnly: true }],
    play: ({ look, label }) => button(look === 'circle' ? '' : ` appearance="${look}"`, escape(label || 'Update')),
  },
  'tab-group': {
    name: 'Sliding tabs', tags: ['reply-tab-group', 'reply-tab', 'reply-tab-panel'],
    lead: 'A line stretches as it slides to the chosen tab.',
    examples: [
      { title: 'Start with another tab', text: 'Set `active` on a panel to start with it, or later to change to it.', html: tabs({ start: 'People' }) },
      { title: 'Disabled', text: 'Set `disabled` on a tab that people cannot choose.', html: tabs({ off: true }) },
    ],
    access: ['The left and right arrow keys, Home and End change the tab.', 'The row scrolls sideways when the tabs do not fit.', 'With reduced motion, the line jumps instead of sliding.'],
    knobs: [{ id: 'start', name: 'Start with', choices: ['Plan', 'People'] }, { id: 'off', name: 'Turn off Budget', check: true }],
    play: tabs,
  },
  'otp-input': {
    name: 'OTP input', tags: ['reply-otp-input'],
    lead: 'Takes a one-time code from a text message or an app. When it is right, the cells move together into one bar.',
    note: 'In these examples, 123456 is right, and 1234 where there are four digits.',
    examples: [
      { title: 'In a form', text: 'The code is sent with the rest of the form, and only when it is complete.', html: '<form>\n  <reply-otp-input name="code"></reply-otp-input>\n  <button>Continue</button>\n</form>' },
      { title: 'Check it right away', text: 'Pass a promise to check the code as soon as the last digit is in. Check it on your server too.', html: '<reply-otp-input></reply-otp-input>', js: `field.addEventListener('reply-action', (event) => {\n  event.detail.waitUntil(checkCode(field.value));\n});` },
      { title: 'Length and label', text: 'Use `length` for 1 to 12 digits, and `label` for the text above them.', html: '<reply-otp-input length="4" label="Door code"></reply-otp-input>' },
      { title: 'Disabled', text: 'Use `disabled` when people cannot use it yet.', html: '<reply-otp-input disabled></reply-otp-input>' },
    ],
    access: ['It is one real field, so pasting, correcting and filling in a code from a text message work.', 'Anything that is not a digit is left out.', 'With reduced motion, nothing moves. Colors and digits fade.'],
    knobs: [{ id: 'label', name: 'Label', text: 'Verification code' }, { id: 'length', name: 'Digits', number: 6, min: 4, max: 6 }, { id: 'disabled', name: 'Disabled', check: true }],
    play: ({ label, length, disabled }) => `<reply-otp-input${attribute('label', label === 'Verification code' ? '' : label)}${attribute('length', between(length, 4, 6) === 6 ? '' : between(length, 4, 6))}${attribute('disabled', disabled)}></reply-otp-input>`,
  },
  'reorder-list': {
    name: 'Reorder list', tags: ['reply-reorder-list', 'reply-reorder-item'],
    lead: 'People drag its rows into order, and a slot shows where a row will land.',
    examples: [
      { title: 'Save the order', text: 'Listen for `reply-reorder`. Places count from 0.', html: list(packing.slice(0, 3)), js: `list.addEventListener('reply-reorder', (event) => {\n  const { item, from, to } = event.detail;\n  saveOrder(item.id, to);\n});` },
      { title: 'In a framework', text: 'React, Vue and Svelte want to move the rows themselves. Call `preventDefault()` and change your own list. Give the rows stable keys, not their places. This is React.', js: `<reply-reorder-list label="Packing list" onreply-reorder={(event) => {
  event.preventDefault();
  const { from, to } = event.detail;
  setItems((items) => items.toSpliced(from, 1).toSpliced(to, 0, items[from]));
}}>
  {items.map((item) => (
    <reply-reorder-item key={item.id}>{item.name}</reply-reorder-item>
  ))}
</reply-reorder-list>` },
      { title: 'Anything in a row', text: 'A row can hold a link, a checkbox or other content.', html: list(['<label><input type="checkbox"> Book the train</label>', '<label><input type="checkbox"> Water the plants</label>'], 'To do') },
    ],
    access: ['Three ways to move a row: drag its handle, use the arrow keys on it, or click it for buttons.', 'Escape cancels a drag.', 'With reduced motion, rows jump to their places.'],
    knobs: [{ id: 'rows', name: 'Rows', number: 4, min: 2, max: 6 }],
    play: ({ rows }) => list(packing.slice(0, between(rows, 2, 6))),
  },
  dropzone: {
    name: 'Drop zone', tags: ['reply-dropzone'],
    lead: 'Its corners close around a file, and it fills up while the file uploads.',
    note: 'Nothing leaves your computer. These examples only pretend to upload.',
    examples: [
      { title: 'Type and size', text: 'Use `accept` and `max-size`, in MB, to say what it takes. The content is a hint for people.', html: '<reply-dropzone accept="image/*,.pdf" max-size="10">\n  An image or a PDF, up to 10 MB\n</reply-dropzone>' },
      { title: 'Upload right away', text: 'Pass a promise. `signal` stops the upload when people press the cross. With `XMLHttpRequest` you can set `zone.progress`, from 0 to 100, and the zone fills up. Without it, the zone pulses.', html: '<reply-dropzone></reply-dropzone>', js: `zone.addEventListener('reply-action', (event) => {\n  const { signal, waitUntil } = event.detail;\n  waitUntil(upload(zone.file, signal));\n});` },
      { title: 'Disabled', text: 'Use `disabled` when people cannot use it yet.', html: '<reply-dropzone disabled></reply-dropzone>' },
    ],
    access: ['People can choose a file instead of dragging one.', 'It says so when a file is too big or of the wrong type.', 'With reduced motion, nothing slides. Colors fade.'],
    knobs: [{ id: 'label', name: 'Label', text: 'Drop a file here, or choose one' }, { id: 'hint', name: 'Hint', text: 'One file of any kind' }, { id: 'images', name: 'Images only', check: true }, { id: 'disabled', name: 'Disabled', check: true }],
    play: ({ label, hint, images, disabled }) => `<reply-dropzone${attribute('label', label === 'Drop a file here, or choose one' ? '' : label)}${attribute('accept', images && 'image/*')}${attribute('disabled', disabled)}>${escape(hint)}</reply-dropzone>`,
  },
  switch: {
    name: 'Switch', tags: ['reply-switch'],
    lead: 'Turns something on or off. While it is pressed, the thumb stretches toward where it is about to go.',
    examples: [
      { title: 'Start on', text: 'Set `checked` to start with it on. To change it later, set the `checked` property.', html: '<reply-switch checked>Email notifications</reply-switch>' },
      { title: 'Know when it changes', text: 'Listen for `change`, as with a checkbox. `checked` has the new value. Nothing fires when your own code sets it.', html: '<reply-switch>Email notifications</reply-switch>', js: `toggle.addEventListener('change', () => {\n  save(toggle.checked);\n});` },
      { title: 'In a form', text: 'With a `name`, the form sends `on` when it is on, and nothing when it is off.', html: '<form>\n  <reply-switch name="news" checked>Send me news</reply-switch>\n  <button>Save</button>\n</form>' },
      { title: 'In a list of settings', text: 'Make it wider, and the label and the switch go to opposite ends.', html: '<reply-switch style="width: 100%">Email notifications</reply-switch>\n<reply-switch style="width: 100%" checked>Sounds</reply-switch>' },
      { title: 'Disabled', text: 'Use `disabled` when people cannot use it yet.', html: '<reply-switch disabled>Email notifications</reply-switch>\n<reply-switch checked disabled>Sounds</reply-switch>' },
      { title: 'Color and size', text: 'Set the CSS properties on the switch, or on anything around it. The size is the width of the track. The thumb is dark in dark mode, so use a light color there.', html: '<reply-switch checked style="--reply-accent: light-dark(#b5276f, #ffb9da); --reply-size: 72px">Email notifications</reply-switch>' },
    ],
    access: ['It is a native checkbox with the role of a switch, so Space works.', 'The label names it, and pressing the label flips it too.', 'With reduced motion, the thumb jumps, and only the color fades.'],
    knobs: [{ id: 'label', name: 'Label', text: 'Email notifications' }, { id: 'checked', name: 'Start on', check: true }, { id: 'disabled', name: 'Disabled', check: true }],
    play: ({ label, checked, disabled }) => `<reply-switch${attribute('checked', checked)}${attribute('disabled', disabled)}>${escape(label || 'Email notifications')}</reply-switch>`,
  },
  'text-swap': {
    name: 'Text swap', tags: ['reply-text-swap'],
    lead: 'The letters of a link or button roll up one after another, each followed by its copy, when people point at it.',
    examples: [
      { title: 'In a link', text: 'Put it in your own link or button, around the text. All of that link or button sets it off, also its padding.', html: '<a href="#examples"><reply-text-swap>See our latest work</reply-text-swap></a>' },
      { title: 'In a button', text: 'It only moves the text. What a press does is up to your button.', html: '<button type="button"><reply-text-swap>Get started</reply-text-swap></button>' },
      { title: 'In the Complete button', text: 'It also works in the button of this library.', html: button('', '<reply-text-swap>Send invite</reply-text-swap>') },
      { title: 'Beside an icon', text: 'It takes only text. Put an icon next to it, and the icon stays still.', html: '<a href="#examples"><reply-text-swap>Read the story</reply-text-swap> <span aria-hidden="true">→</span></a>' },
      { title: 'Another color', text: 'Style the letters that roll in with `::part(next)`. The underline of a link keeps its own color.', html: '<style>\n  .story::part(next) { color: light-dark(#b5276f, #ffb9da); }\n</style>\n<a href="#examples"><reply-text-swap class="story">Read the whole story</reply-text-swap></a>' },
    ],
    access: ['Keyboard focus sets it off too.', 'Screen readers read your text once, and never the letters that move.', 'On a touch screen it stays still, as a finger cannot point without pressing.', 'In scripts where letters join, such as Arabic, the text stays still.', 'With reduced motion, nothing moves.'],
    knobs: [{ id: 'inside', name: 'Inside', choices: ['link', 'button'] }, { id: 'label', name: 'Text', text: 'See our work' }],
    play: ({ inside, label }) => {
      const words = `<reply-text-swap>${escape(label || 'See our work')}</reply-text-swap>`;
      return inside === 'button' ? `<button type="button">${words}</button>` : `<a href="#examples">${words}</a>`;
    },
  },
};
export const guides = {
  '': {
    name: 'Installation', lead: 'Paste one script into your page, or install the package.',
    sections: [
      { title: 'In plain HTML', text: 'The script teaches the browser what the tags are. There is nothing to install.', codes: [`${CDN}\n\n${button()}`] },
      { title: 'With npm', text: 'For apps built with a tool such as Vite. Import it once, and use the tags anywhere.', codes: ['npm install small-replies', "import 'small-replies';"] },
      { title: 'Load only one', text: 'Import a component by its own name to leave the others out.', codes: ["import 'small-replies/complete-button';"] },
    ],
  },
  frameworks: {
    name: 'Frameworks', lead: 'They are HTML tags, so they work in any framework.',
    sections: [
      { title: 'React', text: 'For React 19. React 18 needs a wrapper made with `@lit/react`. In TypeScript, add `import type {} from \'small-replies/react-jsx\';` once.', codes: ['<reply-complete-button onreply-action={(event) => event.detail.waitUntil(save())}>\n  Save\n</reply-complete-button>'] },
      { title: 'Vue', text: 'Set `compilerOptions.isCustomElement` to `(tag) => tag.startsWith(\'reply-\')`.', codes: ['<reply-complete-button @reply-action="(event) => event.detail.waitUntil(save())">\n  Save\n</reply-complete-button>'] },
      { title: 'Svelte', text: 'For Svelte 5. In TypeScript, add `import \'small-replies/svelte\';` to `src/app.d.ts`.', codes: ['<reply-complete-button onreply-action={(event) => event.detail.waitUntil(save())}>\n  Save\n</reply-complete-button>'] },
    ],
  },
};

/** What the playground of a page starts with. */
export const defaults = (page) => Object.fromEntries(page.knobs.map(({ id, choices, text, number, check }) => [id, check ? false : choices?.[0] ?? text ?? number]));
