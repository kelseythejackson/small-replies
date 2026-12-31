# Distribution strategy and architecture plan

Written 2026-12-31 against `main` (0.7.0) and the unmerged branch `more-components`. "Tested" means it ran in a scratch copy of `more-components`, in Chromium, WebKit and Firefox unless noted. Anything not run is marked *untested*.

## Summary

The architecture you asked for mostly exists. Each interaction has one stylesheet and one `create*()` function. React components and Lit elements are thin layers over both. The work left is reach, not redesign.

**Decisions**

1. **Merge `more-components` first.** It takes the elements from 2 interactions to 13. Nothing else adds as much reach.
2. **Keep one npm package, `small-replies`.** Subpath exports already separate CSS, JavaScript, elements and React. A split is designed below, with the conditions that would justify it.
3. **Do not generate React wrappers.** `small-replies/react` is already better than a wrapper. Add JSX types for people who want the raw elements.
4. **Make one script tag enough.** Today the elements have no colors or timing unless the page also loads the CSS.
5. **Fix server rendering in three elements.** `reply-tabs`, `reply-segmented-control` and `reply-dialog` throw on a server.
6. **Generate a custom elements manifest.** Editor support, JSX types, Svelte types and the README tables can all come from it.

**What exists and what is missing**

| Requirement | Today | Gap |
| --- | --- | --- |
| Lit elements | 2 released, 13 on the branch | The other 16 of 29. Not all should become elements, see below |
| CSS classes, vanilla JS | All 29. 12 of them set up from HTML with `data-reply` and `init()`, the rest with a `create*()` call or CSS alone | Ripple exists only inside `<reply-button>` |
| Tokens | Duration, easing, color, one radius | Control radius, spacing. No ready-made mappings to host themes |
| React | Compiled components, React 18 and 19 | No JSX types for raw elements |
| Svelte | Attachments, documented | No element types |
| Express, server rendering | Plain HTML works | Not documented, and three elements throw |
| Packaging | ESM, types, CDN bundles, size budgets, trusted publishing | No manifest, no per-element CDN files |

---

## 1. Primary delivery: Web Components

### Naming

- **Tag:** `reply-` plus the interaction's name, so `<reply-copy-button>`. Class: `ReplyCopyButton`. Children are named for their part: `<reply-tab>`.
- **Events:** `reply-` plus a verb, so they never collide with native ones: `reply-press`, `reply-change`.
- **Where it is a native concept, use the native name:** `input` and `change` on `<reply-segmented-control>`, `disabled`, `open`, `value`.

### Avoiding collisions

Three different problems, with three answers:

| Problem | Answer |
| --- | --- |
| Another library uses the tag | The `reply-` prefix. Never ship an unprefixed or generic tag |
| Two copies of this library | `define()` already skips a registered tag, so the page does not crash. But the first version silently wins. **Add a console warning when the versions differ** |
| An app must run two versions | Rare. Export classes from a path that does not register, so the app can do `customElements.define('acme-reply-button', class extends ReplyButton {})` |

Offer the third only for elements without children, and only when someone asks. Parents such as `<reply-tabs>` belong with children of a known tag. Do not offer a configurable global prefix: it breaks docs, types, CSS selectors and those parents.

### Tree-shaking

Registering a tag is a side effect, so named imports from an index cannot be shaken. **One file per element** is the answer, and is what you have:

```js
import 'small-replies/elements/button.js'; // only this one
import 'small-replies/elements';           // all of them
```

Two rules keep it working:

- `sideEffects` must list `./dist/elements/*.js`, as it does.
- Never use a bare `import './setup.js'` inside `elements/`. While prototyping, esbuild dropped exactly such an import, with only a warning, because the source file is not in `sideEffects`. Export a function and call it.

`scripts/check-size.mjs` already checks that one import registers only its own tags. Keep that for every new element.

### Which interactions should become elements

An element must remove markup or wiring. Otherwise it only adds a shadow root.

| Good next elements | Better as CSS and JS only |
| --- | --- |
| Toast, skeleton, autosave status, connection status, character counter | Toggle, checkbox and radio group, validated form, password field, file upload: native inputs in the page keep labels, autofill, validation and form submission without extra work |
| | Animated list, reorderable list, pull to refresh: they act on children that a framework owns |

---

## 2. Secondary delivery: CSS classes and JavaScript

### Single source of truth

```
tokens/tokens.css ───────────────┐   timing, color, reduced motion
                                 │
interactions/x/x.css ────────────┼──► CSS class        class="reply-x"
        │                        │
        │   interactions/x/x.js ─┼──► JavaScript       data-reply="x" or createX(el)
        │         │              │
        └────┬────┘              │
             ├──► elements/x.ts ─┼──► Web Component    <reply-x>   (CSS as text, Enhancer)
             └──► X.jsx ─────────┴──► React            <X>         (useEnhancer)
```

**The rule:** an element or React component may hold markup, attributes and events. It may not hold motion, timing or state logic. If it does, that logic belongs in `x.js`.

The ripple in `<reply-button>` is the one place that breaks this rule: `playRipple()` lives in the element. That is why nobody else can use it. It is the sample below.

**Keeping it true**

- `catalog.js` stays the list of record. CI already checks the READMEs and types against it.
- Add a check that every element file with behavior imports a `create*()` function.
- One known limit: `data-reply` takes a single name, so a button cannot have both a tooltip and a ripple through `init()`. Let it take a space-separated list. That is backward compatible.

---

## Sample: the ripple in all three formats

Tested: the existing suite passes in all three browsers with this change (314 tests each in WebKit and Firefox, and 418 in Chrome, which also runs React 18). Two test details changed: the private class name, and a 1px correction. The current ripple ignores the button's border, so it starts 1px off.

### CSS

`interactions/ripple/ripple.css`

```css
@layer reply {
  .reply-ripple { position: relative; overflow: clip; }

  /* Without JavaScript: a wave from the middle. Holding the press parks it, letting go plays it. */
  .reply-ripple::after,
  .reply-ripple__wave {
    position: absolute;
    border-radius: 50%;
    background: var(--reply-ripple-color, currentColor);
    opacity: 0;
    pointer-events: none;
  }
  .reply-ripple::after {
    content: '';
    inset: 50% auto auto 50%;
    width: 110%;
    aspect-ratio: 1;
    translate: -50% -50%;
    transition: scale, opacity;
    transition-duration: var(--reply-duration-slower);
    transition-timing-function: var(--reply-ease-out);
  }
  .reply-ripple:active:where(:not(:disabled, [aria-disabled='true']))::after {
    scale: 0;
    opacity: calc(var(--reply-ripple-opacity, 0.3) * var(--reply-travel)); /* 0 with reduced motion */
    transition-duration: 0s;
  }

  /* createRipple() is running, and starts its waves where the press is. */
  .reply-ripple[data-ripple-live]::after { content: none; }
}
```

```html
<button type="button" class="reply-button reply-ripple">Save</button>
```

CSS cannot know where the press was, so the wave starts in the middle.

### Vanilla JavaScript

`interactions/ripple/ripple.js`

```js
import { animate, prefersReducedMotion } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Spreads a wave from where the element is pressed, or from its middle with the keyboard.
 * With reduced motion there is none, so the element needs a pressed style of its own.
 * @param {HTMLElement} el
 */
export const createRipple = once(function createRipple(el) {
  const ac = new AbortController();
  const { signal } = ac;
  const waves = new Set();
  const added = !el.classList.contains('reply-ripple');
  if (added) el.classList.add('reply-ripple');
  el.toggleAttribute('data-ripple-live', true);

  async function play(x = el.clientWidth / 2, y = el.clientHeight / 2) {
    if (prefersReducedMotion() || el.matches(':disabled, [aria-disabled="true"]')) return;
    const { clientWidth: w, clientHeight: h } = el;
    const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)); // reaches the far corner
    const wave = document.createElement('span');
    wave.className = 'reply-ripple__wave';
    wave.setAttribute('part', 'wave'); // for ::part() when this runs in a web component
    wave.setAttribute('aria-hidden', 'true');
    wave.style.cssText = `left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px;height:${radius * 2}px`;
    waves.add(wave);
    el.append(wave);
    const opacity = Number(getComputedStyle(el).getPropertyValue('--reply-ripple-opacity')) || 0.3;
    await animate(wave, [{ scale: 0, opacity }, { scale: 1, opacity: 0 }], { duration: 'slower' });
    wave.remove();
    waves.delete(wave);
  }

  el.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const box = el.getBoundingClientRect();
    play(event.clientX - box.left - el.clientLeft, event.clientY - box.top - el.clientTop);
  }, { signal });
  el.addEventListener('keydown', (event) => {
    if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) play();
  }, { signal });

  return {
    play,
    destroy() {
      ac.abort();
      waves.forEach((wave) => wave.remove());
      el.removeAttribute('data-ripple-live');
      if (added) el.classList.remove('reply-ripple');
    },
  };
});
```

Add `ripple: createRipple` to `auto` in `index.js`, and export it. Then either works:

```html
<button type="button" class="reply-button reply-ripple" data-reply="ripple">Save</button>
<script type="module">
  import { init } from 'https://cdn.jsdelivr.net/npm/small-replies@x.y.z/dist/small-replies.min.js';
  init();
</script>
```

```js
const ripple = createRipple(document.querySelector('.my-card')); // any element
ripple.destroy();
```

The CSS version is the fallback. If the script is slow or blocked, the button still ripples from the middle.

### Lit element

`elements/button.ts`. All motion is gone from it, and one part is new: `wave`.

```ts
import { css, html, nothing, unsafeCSS } from 'lit';
import { property, state } from 'lit/decorators.js';
import type { RippleInstance } from 'small-replies';
import { createRipple } from 'small-replies/interactions/ripple/ripple.js';
import baseCss from '../shared/base.css';
import buttonCss from '../interactions/button/button.css';
import rippleCss from '../interactions/ripple/ripple.css';
import { ButtonElement } from './button-element.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

export type ReplyPressEvent = CustomEvent<{ input: 'pointer' | 'keyboard' }>;

/**
 * @slot - The label
 * @csspart button - The native button
 * @csspart wave - One wave of the ripple
 * @cssprop [--reply-ripple-color=currentColor]
 * @cssprop [--reply-ripple-opacity=0.3]
 * @fires reply-press - On activation. Cancel it to stop a submit or reset.
 */
export class ReplyButton extends ButtonElement {
  static formAssociated = true;

  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(buttonCss),
    unsafeCSS(rippleCss),
    css`
      :host { display: inline-flex; }
      :host([hidden]) { display: none; }
      .reply-button { flex: 1; }
    `,
  ];

  @property({ type: Boolean, reflect: true }) quiet = false;
  @property({ type: Boolean, reflect: true }) danger = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean }) ripple = false;
  @property() type: 'button' | 'submit' | 'reset' = 'button';
  /** Names an icon-only button. An aria-label on the host would not reach the native one. */
  @property() label = '';

  @state() private fieldsetDisabled = false;
  private internals = this.attachInternals();

  constructor() {
    super();
    // The whole ripple. Starts and stops with the `ripple` property, and with the element.
    new Enhancer<RippleInstance>(this, () => (this.ripple ? createRipple(this.button!) : undefined), () => [this.ripple]);
  }

  formDisabledCallback(disabled: boolean) { this.fieldsetDisabled = disabled; }

  protected override render() {
    const variant = `${this.quiet ? ' reply-button--quiet' : ''}${this.danger ? ' reply-button--danger' : ''}`;
    return html`
      <button
        part="button"
        type="button"
        class="reply-button${variant}"
        aria-label=${this.label || nothing}
        ?disabled=${this.disabled || this.fieldsetDisabled}
        @click=${this.onClick}
      ><slot></slot></button>
    `;
  }

  private onClick(event: MouseEvent) {
    const press: ReplyPressEvent = new CustomEvent('reply-press', {
      detail: { input: event.detail === 0 ? 'keyboard' : 'pointer' }, // assistive tech counts as keyboard
      bubbles: true, composed: true, cancelable: true,
    });
    if (!this.dispatchEvent(press)) return;
    if (this.type === 'submit') this.internals.form?.requestSubmit();
    if (this.type === 'reset') this.internals.form?.reset();
  }
}

define('reply-button', ReplyButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-button': ReplyButton }
  interface HTMLElementEventMap { 'reply-press': ReplyPressEvent }
}
```

Style it from outside:

```css
reply-button { --reply-ripple-color: gold; }
reply-button::part(button) { border-radius: 4px; }
reply-button::part(wave) { mix-blend-mode: overlay; }
```

**Cost:** `<reply-button>` goes from 2,967 to 3,941 bytes gzipped without Lit, because it now includes the shared setup code. Any second element already shares that. Raise its budget from 3,200 to 4,200.

---

## 3. Theming

### Token layers

```
Host theme       --primary, --bs-primary, --wa-color-brand-…
      ↓  one small mapping file, or the app's own CSS
Library tokens   --reply-color-accent, --reply-duration-base, --reply-radius
      ↓
One interaction  --reply-ripple-color, falls back to a token or currentColor
      ↓
Escape hatch     ::part(button)
```

Custom properties inherit through shadow roots, so the same tokens theme all formats. `font: inherit` already picks up the page's typography.

### Fallbacks

Do not write `var(--reply-x, value)` everywhere. It duplicates every default, and it would lose reduced motion, which lives in `tokens.css`. Keep defaults in that one file, and let the CDN bundle add it when the page did not:

```ts
// elements/page-styles.ts, called only from elements/cdn.ts
import tokensCss from '../tokens/tokens.css';
import baseCss from '../shared/base.css';
import tooltipCss from '../interactions/tooltip/tooltip.css';

/**
 * For a page that loads only the web components from a CDN, and not index.css: the tokens, and the
 * styles of what they add to the page itself, which are tooltips and texts for screen readers.
 * Does nothing when the page has the tokens already.
 */
export function addPageStyles() {
  if (getComputedStyle(document.documentElement).getPropertyValue('--reply-duration-base')) return;
  const sheet = new CSSStyleSheet(); // a strict Content Security Policy allows this, unlike a <style>
  sheet.replaceSync(tokensCss + baseCss + tooltipCss);
  document.adoptedStyleSheets = [sheet, ...document.adoptedStyleSheets];
}
```

The tokens alone are not enough: tooltips and texts for screen readers are added to the page itself, so they need their CSS there too.

Tested: one script tag gives a styled button in the page's font, with reduced motion respected. With `small-replies.min.css` present it adds nothing. The bundle grows from 24.5 to 26.1 kB, within the 26.5 kB budget. The ripple needs about half a kB more, so raise the budget then. Do not add this to the npm files: it costs about 1.2 kB per element, for people who already import the CSS.

### Tokens to add

| Token | Replaces | Why |
| --- | --- | --- |
| `--reply-radius-control: 999px` | Fixed pill shape in buttons | Radius is the most visible mismatch with a host |
| `--reply-space: 1` | Fixed padding and gaps, as a multiplier | Dense apps |
| `--reply-ripple-color`, `--reply-ripple-opacity` | – | The sample |

Defaults equal today's values, so this is a minor release by your own rules.

### Mapping to a host theme

Ship `small-replies/themes/shadcn.css`, `bootstrap.css` and `webawesome.css`, each about ten lines:

```css
:root, .dark {
  --reply-color-accent: var(--primary);
  --reply-color-on-accent: var(--primary-foreground);
}
:root { color-scheme: light; }
.dark { color-scheme: dark; }
```

**Pitfall:** write the mapping on every selector where the host changes its own variables. `var()` resolves where it is declared, so a mapping only on `:root` keeps the light value inside a `.dark` section.

### Parts

- One part per element a designer would name: `button`, `wave`, `indicator`, `dialog`. Not wrappers.
- Part names are public API. Renaming one is a breaking change; add that row to `RELEASING.md`.
- State goes on the host as an attribute, so `reply-button[danger]::part(button)` works.
- Prefer a token to a part when more than one interaction would use it.

### Dark mode and reduced motion

Both are done well already, so keep them:

- **Dark mode:** `light-dark()` follows `color-scheme`, per section and without JavaScript. Hosts that switch with a class must also set `color-scheme`, as above. Tested with a `.dark` class.
- **Reduced motion:** `--reply-travel` and `--reply-move` become 0, and `data-reply-motion` overrides the system. A new interaction multiplies its distances by `--reply-travel`, and needs feedback that is not motion. For the ripple that is the button's pressed color.

---

## 4. Framework integration

[Web Awesome](https://webawesome.com/docs/frameworks/) has one short page per framework: install, a working example, events, then that framework's quirks. Copy that shape. Two of its choices match this plan: raw elements for React 19, with wrappers only for 18 and below, and server rendering labeled experimental.

| | Recommended | Dedicated wrapper? |
| --- | --- | --- |
| HTML | Elements from the CDN bundle | No |
| React | `small-replies/react` | Already there, and native. Do not generate another |
| Express | CSS classes and `data-reply` | No |
| Svelte | Raw elements, or `create*()` with `{@attach}` | No, only types |

All examples show the same `<reply-button ripple>`.

### Generic HTML

**Install:** nothing. Replace `x.y.z` with the first release that has the token fallback; 0.7.0 also needs the stylesheet.

```html
<!doctype html>
<html lang="en">
  <script type="module" src="https://cdn.jsdelivr.net/npm/small-replies@x.y.z/dist/small-replies-elements.min.js"></script>

  <reply-button ripple>Save</reply-button>
  <output>0</output>

  <script type="module">
    let saves = 0;
    document.querySelector('reply-button').addEventListener('reply-press', () => {
      document.querySelector('output').value = ++saves;
    });
  </script>
</html>
```

With a bundler: `npm install small-replies lit`, then import `small-replies/styles.css` and `small-replies/elements/button.js`.

**Pitfalls**

- Before the script runs, the tag is unstyled text. Reserve its height: `reply-button:not(:defined) { display: inline-flex; min-height: 44px; }`.
- Boolean attributes are on when present. `ripple="false"` turns the ripple **on**.
- The files in `dist/elements/` import `lit` by name, so a browser cannot load them without an import map or bundler.
- Pin the version, and add `integrity` on production pages.

### React

**Install:** `npm install small-replies`

**Recommended:** the native components, in React 18 and 19.

```jsx
import 'small-replies/styles.css';
import { Button } from 'small-replies/react';

<Button onClick={save}>Save</Button>
```

They beat a generated wrapper on each count: no Lit (Button is 0.64 kB, against about 10 kB for the element with Lit), complete HTML from the server, ordinary refs and `onClick`, and all interactions instead of 13. Add a `ripple` prop to `<Button>` with `useEnhancer(createRipple)`.

**Raw elements, React 19:** for apps that share elements with other frameworks. Also run `npm install lit`.

```jsx
import { useState } from 'react';
import 'small-replies/styles.css';
import 'small-replies/elements/button.js';

export function SaveButton() {
  const [saves, setSaves] = useState(0);
  return (
    <reply-button ripple disabled={saves >= 3} onreply-press={() => setSaves((n) => n + 1)}>
      Saved {saves} times
    </reply-button>
  );
}
```

React 19 sets a property when the element has one, and `on` plus the exact event name adds a listener. A ref is the element itself.

**Types** (tested with TypeScript 7 and `@types/react` 19; generate this for every element from the manifest):

```tsx
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { ReplyButton, ReplyPressEvent } from 'small-replies/elements/button.js';

type Props<E extends HTMLElement> = Partial<Omit<E, keyof HTMLElement | 'updateComplete'>>
  & DetailedHTMLProps<HTMLAttributes<E>, E>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'reply-button': Props<ReplyButton> & { 'onreply-press'?: (event: ReplyPressEvent) => void };
    }
  }
}
```

**Pitfalls**

- **React 18 ignores `onreply-press` on a raw element,** with no error. Tested. Use `small-replies/react` there.
- Use `setSaves((n) => n + 1)`, not `saves + 1`. React may render after a custom event later than after a click, so two fast presses can read the same value. This failed in one of the test runs.
- In Next.js, import element files from a client component.

### Express and server-rendered HTML

**Install:** `npm install express small-replies`

**Recommended:** CSS classes as the base, enhanced by `data-reply`. Load elements only on pages that have them.

```js
// server.mjs
import { fileURLToPath } from 'node:url';
import express from 'express';

const app = express();
const files = fileURLToPath(new URL('./dist', import.meta.resolve('small-replies/package.json')));
app.use('/lib', express.static(files, { maxAge: '1h' }));

const page = (body) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Express</title>
<link rel="stylesheet" href="/lib/small-replies.min.css">
${body}
<script type="module">
  import { init } from '/lib/small-replies.min.js';
  init();
  if (document.querySelector('reply-button')) import('/lib/small-replies-elements.min.js');
</script>
</html>`;

app.get('/', (req, res) => res.send(page(`
  <form method="post" action="/save">
    <button class="reply-button reply-ripple" data-reply="ripple">Save</button>
  </form>
  <form method="post" action="/save">
    <reply-button type="submit" ripple>Save</reply-button>
  </form>`)));
app.post('/save', (req, res) => res.send(page('<p>Saved</p>')));
app.listen(3000);
```

Tested: both forms submit. With JavaScript off, the first still does and the second cannot. **So use native markup for anything that must work without JavaScript.**

**Rendering shadow DOM on the server** is possible with `@lit-labs/ssr`, still a Labs package:

```js
import { html } from 'lit';
import { render } from '@lit-labs/ssr';
import { RenderResultReadable } from '@lit-labs/ssr/lib/render-result-readable.js';
import 'small-replies/elements/button.js';

app.get('/ssr', (req, res) => {
  res.type('html').write('<!doctype html><link rel="stylesheet" href="/lib/small-replies.min.css">');
  const stream = new RenderResultReadable(render(html`<reply-button ripple>Save</reply-button>`));
  stream.pipe(res, { end: false });
  stream.on('end', () => res.end('<script type="module" src="/client.js"></script>'));
});
```

`/client.js` is a bundle you build and serve yourself:

```js
import '@lit-labs/ssr-client/lit-element-hydrate-support.js'; // before anything that imports Lit
import 'small-replies/elements/button.js';
```

**Pitfalls**

- **Without the hydration import, each button appears twice.** Tested: loading the CDN bundle on such a page gave 2 native buttons in one element. Consider a second CDN file with hydration support if people use this.
- `reply-tabs`, `reply-segmented-control` and `reply-dialog` threw on the server, because they read their children while rendering. Fixed with `Children` in `elements/children.ts`. A check for `isServer` alone is not enough: the first render in the browser has to match the server's.
- Every instance repeats its styles: 20 buttons are 111 kB of HTML, though 2.7 kB gzipped.
- Escape anything a user typed. These templates are plain strings.

### Svelte

**Install:** `npm install small-replies lit`

```svelte
<script>
  import 'small-replies/styles.css';
  import 'small-replies/elements/button.js';

  let saves = $state(0);
</script>

<reply-button ripple disabled={saves >= 3} onreply-press={() => { saves += 1; }}>
  Saved {saves} times
</reply-button>
```

Svelte 5 sets a property when the element has one, otherwise an attribute. Events are `on` plus the exact name; in Svelte 4 it is `on:reply-press`.

**Without Lit:** `<button class="reply-button" {@attach (el) => createRipple(el).destroy}>`, for Svelte 5.29 or newer.

**Pitfalls**

- **On the server, `ripple={false}` becomes `ripple="false"`, which means on.** Tested. Write `ripple={value || undefined}` for any boolean that is not a standard HTML one.
- `bind:value` does not work on custom elements. Pass the property and listen to the event.
- SvelteKit: importing element files on the server is safe. The tags are unstyled text until the client loads them.
- Types go in `SvelteHTMLElements` from `svelte/elements`, generated like the React ones (*untested*).

---

## 5. Packaging and distribution

### Recommendation: one package now, a monorepo when it pays

You asked for a monorepo. I recommend having its layout ready but not publishing separate packages yet:

- **Users already get the separation.** `lit`, `react` and `react-dom` are optional peers, and every path is its own import.
- **Separate packages can break shared state.** `shared/setup.js` remembers which elements are set up. Two versions of a `-js` package would mean two memories, and doubled listeners.
- **It costs upkeep.** One maintainer would publish five packages, with five changelogs and trusted-publisher setups, and existing users would have to change their imports.

**Split when one of these is true:** a second publishable thing needs its own release rhythm (such as a CLI or a Figma plugin), an adapter needs a hard dependency, or another maintainer owns a layer.

### Repository structure: now

```
small-replies/
├── tokens/tokens.css            source: timing, color, motion switches
├── themes/                      NEW  shadcn.css, bootstrap.css, webawesome.css
├── shared/                      source: motion, setup, a11y
├── interactions/
│   └── ripple/                  NEW
│       ├── ripple.css           ← the only styles
│       ├── ripple.js            ← the only behavior
│       └── README.md            generated from catalog.js
├── elements/
│   ├── button.ts                markup, attributes, events
│   ├── page-styles.ts, cdn.ts   NEW  fallback for the CDN bundle
│   └── index.ts
├── react/                       index.js, useEnhancer.js
├── types/                       index.d.ts, react.d.ts
├── examples/                    NEW  each installs the packed .tgz, run in CI
│   ├── html/  ├── react-19/  ├── express/  └── svelte/
├── docs/frameworks/             NEW  html.md, react.md, express.md, svelte.md
├── scripts/  test/  demo/  landing/
├── catalog.js                   list of record
└── package.json                 one version
```

Examples install the packed file, as `CONTRIBUTING.md` already advises. That tests the real exports map and avoids a second copy of React.

### Repository structure: if you split

npm workspaces, not pnpm: you already use npm, and five packages do not need more.

```
packages/
├── css/        @small-replies/css        tokens, themes, interactions/*.css
├── js/         @small-replies/js         create*(), init()          depends on nothing
├── elements/   @small-replies/elements   Lit elements               js as peer, lit as peer
├── react/      @small-replies/react      components                 js as peer, react as peer
└── small-replies/                        re-exports all, so today's imports keep working
examples/  site/
```

`js` must be a **peer** dependency, so an app has only one copy. Version all of them together (Changesets, `fixed` group).

### Exports map

Additions to the current map. Everything else stays.

```json
{
  "customElements": "./dist/custom-elements.json",
  "exports": {
    "./custom-elements.json": "./dist/custom-elements.json",
    "./elements/react-jsx": { "types": "./dist/elements/react-jsx.d.ts" },
    "./elements/svelte": { "types": "./dist/elements/svelte.d.ts" },
    "./themes/*.css": { "types": "./types/styles.d.ts", "default": "./themes/*.css" }
  }
}
```

Also add `themes` to `files`.

### Build outputs

| Output | For | Status |
| --- | --- | --- |
| ESM, one file per interaction and element | Bundlers | Exists |
| `small-replies.min.css`, `.min.js` | CDN, CSS and JS | Exists |
| `small-replies-elements.min.js`, Lit inside | CDN, elements | Exists, add the token fallback |
| `custom-elements.json` | Editors, types, docs | Add |
| `dist/cdn/elements/*.js` with shared chunks | CDN, single elements | Later. Everything is 26 kB gzipped, and Lit alone is 7 |
| CommonJS | – | **No.** `require('small-replies')` already works in current Node (tested in 22). A CJS copy would duplicate the shared state |

**The manifest** comes from `@custom-elements-manifest/analyzer`. It read your JSDoc correctly, but found no tag names, because `define()` hides them. Adding `@tag reply-button` to each class comment fixes that; tested.

### Versions and changelog

- **One version for everything.** Keep the policy in `RELEASING.md`. It is more precise than what Changesets would give you.
- **Add to its table:** renaming a part, event, tag or slot is major. A new part or attribute is minor.
- **Write changelog entries per format:** "Web components: …", "React: …". People then find what affects them, which is the real benefit of separate packages.
- **Reach 1.0 before promoting widely.** Before that, every minor may break.

---

## 6. Roadmap

Ordered by reach for the effort. S is a few files, M is a pull request with design decisions, L is several.

| | Work | Effort | Why now |
| --- | --- | --- | --- |
| **1** | Merge `more-components`, release 0.8.0 | S | 2 to 13 interactions in every framework |
| | Token fallback in the CDN bundle | S | One script tag works |
| | Fix the three elements that throw on a server | S | Blocks SvelteKit, Next.js and Lit SSR users who render them |
| **2** | `@tag` comments, manifest, React and Svelte types from it | M | Autocomplete everywhere, from one source |
| | Four framework pages, with `examples/` run in CI | M | People look for their framework's name first |
| **3** | Ripple as CSS, JS and element. `ripple` on React's `<Button>` | S | Closes the gap; already prototyped |
| | `--reply-radius-control`, `--reply-space`, three theme files | M | Fits a host without custom CSS |
| | Several names in `data-reply` | S | Tooltip and ripple on one button |
| **4** | Toast, skeleton and status elements | L | The useful remaining ones |
| | Version warning in `define()` | S | Before two versions are common |
| **5** | 1.0 | – | Two minors without breaking changes, as your policy says |

**Not planned:** `@lit/react` wrappers, Svelte or Express packages, a CommonJS build, a configurable prefix, an autoloader. Reconsider the autoloader if the element bundle passes about 50 kB.

---

## 7. Risks and trade-offs

| Risk | Impact | Recommendation |
| --- | --- | --- |
| **Shadow DOM hides markup** from page CSS and from ID references such as `aria-describedby` | Users cannot restyle freely. A tooltip cannot describe `<reply-button>` | Keep shadow DOM for elements, with tokens and parts. The CSS format *is* the light DOM option, so do not build a second kind of element |
| **Forms** | `<reply-button type="submit">` sends no name and value, and Enter does not reach it in forms with several fields | Keep inputs native. Keep this in the README |
| **Lit's size** | About 7 kB gzipped for the first element | Fine for elements. CSS, JS and React users never pay it |
| **Server rendering** | Labs package, needs a hydration import | Support plain HTML fully. Label shadow DOM rendering experimental |
| **No JavaScript** | Elements are plain text | Recommend CSS classes for critical actions |
| **Two copies on a page** | The older version may win silently | Version warning. Keep `lit` a peer |
| **Four formats, one maintainer** | They drift apart | The rule in section 2, the catalog, and examples in CI |
| **Browser floor** (Chrome 125, Safari 17.5, Firefox 125) | Excludes some enterprise users | Keep it. `light-dark()` and popovers save much code |
| **`@layer reply`** | Unlayered resets win over the library | Right trade-off. Give Tailwind and Bootstrap layer orders in the framework pages |
| **Public motion API** | Retuning a token changes every app | Your 20% rule covers it |
