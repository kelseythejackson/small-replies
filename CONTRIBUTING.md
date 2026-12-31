# Contributing to Small Replies

How to run, change and test the library. To use it in an app, see the [README](README.md). To publish a version, see [Releasing](RELEASING.md).

For a bug or an idea, [open an issue](https://github.com/kelseythejackson/small-replies/issues).

## Set up

```bash
git clone https://github.com/kelseythejackson/small-replies.git
cd small-replies
npm install
npm run demo
```

Then open http://localhost:5199/ for the landing page, or http://localhost:5199/demo/ for every interaction with its code. The demo needs Python 3. It is not in the npm package.

To try a change you made to the library in an app, run `npm pack` in this folder and install the `.tgz` file it makes. Do not install the folder itself in a React app: npm links it instead of copying it, so the app can load a second copy of React, and hooks stop working.

## Test

```bash
npm test
```

`npm test` checks the types against the code. Then it runs every test, plays every interaction with reduced motion, tests the web components, and opens the landing and demo pages, in Chrome, WebKit (Safari's engine) and Firefox. React 18 runs in Chrome only, React 19 in all three. Browsers you do not have are skipped, except Chrome. To add them: `npx playwright-core install webkit firefox`. On a Mac, Chrome sometimes freezes as it starts, so its checks run in Playwright’s Chromium if you have it: `npx playwright-core install chromium`. To run one, use `BROWSER=webkit npm test`. Set `CHROME` to the path of another Chromium browser to use that instead, such as Chrome itself on a Mac. GitHub runs the same checks in all three on every pull request.

## Change the docs

- The interaction READMEs, the same text on the demo page ([demo/reference.js](demo/reference.js)), and the interaction tables and `init()` list in the [README](README.md), are generated from [catalog.js](catalog.js). Edit the catalog and run `npm run docs`. CI fails if they do not match. The demo runs the same examples.
- The framework guides in [docs/frameworks/](docs/frameworks) are written by hand, except the code between `<!-- file: … -->` lines. That comes from [examples/](examples), so change it there and run `npm run docs`.
- Everything else in `README.md`, and the other files, is written by hand.

## Change an interaction

- Categories live only in the catalog, so regrouping never changes a path.
- A new interaction needs a place in `situations`, near the top of the catalog. The demo's search uses it, and `npm run docs` stops without one.
- A new interaction needs a scenario in [test/reduced-motion.js](test/reduced-motion.js). The tests fail without one.
- Types in `types/` are written by hand. The check fails when an option, prop, method or export is missing from them.

## Change a web component

- They are in `elements/`, in TypeScript. They reuse the CSS and the `create*()` functions, so fix a behavior there and not in the element. `Enhancer` in [elements/enhancer.ts](elements/enhancer.ts) connects the two.
- One with several parts is a parent with a child element for each, as `<reply-tabs>` is. The children may come and go, because a framework may be in charge of them, so never add, move or remove any.
- One that renders something else depending on its children asks `Children` in [elements/children.ts](elements/children.ts) for them. A server does not know them, and the first render in the browser has to match the server's.
- What one adds to the page itself, outside its shadow DOM, needs its CSS in [elements/page-styles.ts](elements/page-styles.ts), for pages that load only the CDN file.
- The manifest and the types for React and Svelte are made from the source by [scripts/build-manifest.mjs](scripts/build-manifest.mjs), so there is nothing to add by hand. Write what people should know in the comments, and the type of each event, as in `@fires {ReplyPressEvent} reply-press`. Export that type from `elements/index.ts`. `@internal` leaves a public method out.
- The demo runs them from `dist/`, so run `npm run build` after a change to see it there.
- A new one needs a line in [scripts/build.mjs](scripts/build.mjs), `elements/index.ts` and [scripts/check-size.mjs](scripts/check-size.mjs), tests in [test/elements.js](test/elements.js), and a place in [test/server-markup.js](test/server-markup.js). For the demo, give its interaction in [catalog.js](catalog.js) an `element`.

## Other commands

- `npm run test:examples` installs the packed library in a copy of each app in [examples/](examples), builds it and tries it in Chrome. Run `npm run build` first. It needs the internet.
- `npm run screenshots` draws the most changed interactions as they were on `main` and as they are now, and shows what looks different in `test/screenshots/index.html`. There are no stored images to update. The moments it compares are in [test/screenshots.js](test/screenshots.js).
- `npm run build` compiles the React components and the web components to `dist/`, and bundles the CSS and the plain JavaScript into one file each for CDNs: `small-replies.min.css` and `small-replies.min.js`. The web components get one too: `small-replies-elements.min.js`. It also runs by itself on `npm install` and `npm pack` in this folder.
- The share image and icons in `landing/share/` are drawn by `npm run share` while `npm run demo` is running. It needs Chrome and ffmpeg.
