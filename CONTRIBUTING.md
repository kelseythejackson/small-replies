# Contributing to Small Replies

```bash
npm install
npm run demo
```

Then open the address it shows. The landing page is [index.html](index.html) with [landing/](landing/), and the docs are made by the build from [docs/content.js](docs/content.js). Both run the components from `dist/`, so run `npm run build` after a change, and reload. The docs page of the button also has a **Create GIF** button, which is not on the public page. It records the look you chose and writes a GIF to `share/`. It needs ffmpeg.

To make everything for a launch on social media, run `npm run clips` after a build. For every component it writes videos, GIFs, a cover, a picture of the states and slides to `share/clips/`, which is not in git. `npm run clips -- otp-input` makes only those that start with that name. What happens in each clip, and the words on the slides, are in `TAKES` in [scripts/create-clips.mjs](scripts/create-clips.mjs). A new component needs an entry there. The script stops when a loop does not end on the picture it starts with.

Links to the site show `landing/share/share.gif` or `share.png`, and the button's docs page has `share/link-preview.png`. To make them again after a change to the top of the landing page, run `node scripts/create-preview.mjs`, and raise `?v=` after their names in `index.html` and `scripts/build-docs.mjs`, or apps keep showing the old ones.

- **The components:** the button is [src/complete-button.ts](src/complete-button.ts). Its styles are in [src/complete-button.styles.ts](src/complete-button.styles.ts). The tabs are in [src/tab-group.ts](src/tab-group.ts) and [src/tab-group.styles.ts](src/tab-group.styles.ts), the OTP input in [src/otp-input.ts](src/otp-input.ts) and [src/otp-input.styles.ts](src/otp-input.styles.ts), the reorder list in [src/reorder-list.ts](src/reorder-list.ts) and [src/reorder-list.styles.ts](src/reorder-list.styles.ts), the drop zone in [src/dropzone.ts](src/dropzone.ts) and [src/dropzone.styles.ts](src/dropzone.styles.ts), the switch in [src/switch.ts](src/switch.ts) and [src/switch.styles.ts](src/switch.styles.ts), the text swap in [src/text-swap.ts](src/text-swap.ts) and [src/text-swap.styles.ts](src/text-swap.styles.ts), and [src/index.ts](src/index.ts) lists them all. A new component also goes in `entryPoints` in [scripts/build.mjs](scripts/build.mjs) and in `exports` in `package.json`. Write what people should know in the comments. The manifest and the types for React and Svelte are made from them.
- **Tests:** `npm test` builds it, checks the types, and runs [test/test.js](test/test.js) in Chrome, WebKit (Safari's engine) and Firefox, with and without reduced motion. It also tries the landing page and every page of the docs. Browsers you do not have are skipped, except Chrome. To add them: `npx playwright-core install webkit firefox`. To run one: `BROWSER=webkit npm test`.
- **The docs:** a component needs an entry in [docs/content.js](docs/content.js), with its examples and what people can change in its playground. The tables under "API" come from the comments in `src/`. [scripts/build-docs.mjs](scripts/build-docs.mjs) makes the pages, which are not in git.
- **Size:** `npm run check:size`.
- **By hand:** the event and the properties for styling are also described in [README.md](README.md).

To publish a version, see [Releasing](RELEASING.md).
