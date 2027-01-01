# Releasing Small Replies

How this library is versioned, checked and released. To run and change it, see [Contributing](CONTRIBUTING.md). It has one maintainer, so CI does the work of a second reviewer, and the promises are small enough to keep.

## Versioning

Semantic versioning. Motion and behavior are public API, just like code.

| Change                   | Major                                                                                                                                                 | Minor                                               | Patch                                                               |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------- |
| **Timing and easing**    | A shared token's default moves more than 20%, or its curve changes character                                                                          | Smaller token change, or one interaction is retuned | Restores the documented timing                                      |
| **Variants and options** | Removed, renamed, or a default changes                                                                                                                | New variant, option, token or interaction           | An existing option now works as documented                          |
| **Markup and CSS**       | Required markup, a `reply-*` class or a `data-reply` value changes, or a tag, attribute, event, slot or part of a web component is renamed or removed | New optional part                                   | Visual bug fix with no markup change                                |
| **Behavior**             | Trigger, keyboard, focus or callback timing changes                                                                                                   | New opt-in behavior                                 | Race condition or cleanup fix                                       |
| **Accessibility**        | The fix requires consumers to change code                                                                                                             | New opt-in support                                  | The fix needs no consumer changes, including removing unsafe motion |
| **Platform**             | Higher browser or React minimum                                                                                                                       | New framework or browser support                    | Compatibility fix                                                   |

- **Before 1.0:** anything in the "Major" column goes in a minor, such as `0.6.0`. `^0.5.0` only accepts `0.5.x`, so nobody gets it automatically. Patches must always be safe.
- **When unsure:** if someone could notice the change without reading the notes, choose the higher level.
- **1.0:** after two minors in a row without breaking changes, and once the safeguards below are in place.

## Branches

`main` is the last release. Every push to it updates the live site, so only releases and hotfixes go there. CI rejects pull requests into `main` from any other branch.

| Branch                                        | Starts from                           | Merges into                             | How          |
| --------------------------------------------- | ------------------------------------- | --------------------------------------- | ------------ |
| `feature/*`, `fix/*`, `chore/*`               | `develop`                             | `develop`                               | Squash       |
| `develop`                                     | `main`                                | `main`, as a release                    | Merge commit |
| `release/*`, only if `develop` has to move on | `develop`                             | `main`, then `develop` through `sync/*` | Merge commit |
| `hotfix/*`                                    | `main`                                | `main`, then `develop` through `sync/*` | Merge commit |
| `sync/*`                                      | `develop`, with `main` merged into it | `develop`                               | Merge commit |

After a hotfix, sync `develop` the same day, or the next release may conflict or lose the fix. A hotfix to only the website needs no new version or tag.

## When to release

- Release when something is ready. There is no schedule.
- Batch breaking changes: at most one breaking release a month.
- Patch whenever needed. Broken or inaccessible interactions come first.
- Look at a motion change again the next day before merging it.
- For a big change, write a few lines in a GitHub issue first: the problem, the new behavior, the reduced-motion version and the migration.

## Changelog

[CHANGELOG.md](CHANGELOG.md) uses the headings "Check before you upgrade", "Added", "Deprecated" and "Fixed". An entry that changes behavior says:

- which attributes, events and frameworks it affects
- what happened before and what happens now, with exact values
- how to migrate, or that nothing is needed
- the accessibility impact: keyboard, focus, announcements or reduced motion
- how to keep the old behavior, if that is possible

Each version starts with its date: "Released 2026-12-31." If nobody has to change anything, say that there too.

Breaking changes also get an "Upgrading from" section in [UPGRADING.md](UPGRADING.md).

## Checks

CI runs these on every pull request:

- types, and all tests in Chrome, WebKit (Safari's engine) and Firefox, with and without reduced motion
- rendering on a server first
- the landing page and every page of the docs
- the size of the button, and of the file for CDNs

Check these by hand after a change to the button:

- keyboard only
- reduced motion: whether what is left still feels clear, which CI cannot judge
- a real phone
- Safari on an iPhone, which WebKit on a computer cannot stand in for

### Size budgets

Minified and gzipped. CI checks both.

| File                             | Size    | Budget |
| -------------------------------- | ------- | ------ |
| The button, without Lit          | 3.5 kB  | 3.7 kB |
| The OTP input, without Lit       | 3.5 kB  | 3.6 kB |
| The drop zone, without Lit       | 4.3 kB  | 4.7 kB |
| The reorder list, without Lit    | 4.2 kB  | 4.5 kB |
| The tabs, without Lit            | 2.8 kB  | 3 kB   |
| `small-replies.min.js`, with Lit | 19.9 kB | 21 kB  |

## Trying a release first

Only for breaking changes and noticeable changes to motion. Everything else goes straight to a stable release.

Run `npm pack`, install the `.tgz` file in a real project, and use it for 2–3 days.

To let others try it, release a version such as `0.6.0-beta.1` in the usual way: merge it to `main`, then push the tag `v0.6.0-beta.1`. [publish.yml](.github/workflows/publish.yml) publishes any version with a hyphen under `beta`, so `latest` stays where it is. People install it with `npm install small-replies@beta`.

## Release checklist

- [ ] The version level matches the table above
- [ ] The changelog has the date, and says what changed, how to migrate and any accessibility impact
- [ ] The sizes under [Size budgets](#size-budgets) are up to date
- [ ] CI is green
- [ ] The button tried with the keyboard, reduced motion and a real phone
- [ ] Used in a real project for 2–3 days, if the change is breaking or alters motion
- [ ] CDN links in `README.md`, `index.html`, `landing/landing.js` and `docs/content.js` changed to the new version. `git grep small-replies@` finds them. Leave them as they are for a beta.
- [ ] Version changed with `npm version [version] --no-git-tag-version` and merged to `develop`
- [ ] `develop` merged to `main` with a merge commit, not a squash
- [ ] Tag, such as `v0.6.0`, pushed from `main` straight after, since the new CDN links on the site work only once npm has the version
- [ ] A clean install from npm works
- [ ] [GitHub Release](https://github.com/kelseythejackson/small-replies/releases/new) published for the tag, with its changelog entry as the text. For a beta, tick "Set as a pre-release".

## Rolling back

For a broken interaction, an accessibility regression or a crash in someone's app:

1. Point `latest` back to the last good version:

   ```bash
   npm dist-tag add small-replies@[good version] latest
   ```

2. Warn people who install the bad one:

   ```bash
   npm deprecate small-replies@[bad version] "[reason]. Use [good version]."
   ```

3. Revert the change on a `hotfix/*` branch, merge it to `main`, and release a new patch. Then sync `develop`. Moving the tag does not help lockfiles that already have the bad version.
4. Note it in the changelog, and add a test that would have caught it.

Do not unpublish. It can break installs, and a version number can never be used again.

Both commands need an npm login with 2FA. Keep the recovery codes somewhere safe: nobody else can do this.

## Deprecation and support

- **Before 1.0:** old names keep working for one more minor, and for at least 30 days.
- **After 1.0:** old names keep working until the next major, and for at least 3 months.
- During that time the old name maps to the new one. It does not silently do nothing.
- Announce it under "Deprecated" in the changelog, with `@deprecated` in the types, and with one console warning that names the replacement and the version that removes the old name.
- Harmful motion, such as flashing, and security problems can be removed at once in a patch.
- Only the latest release gets fixes.

## Distribution

- npm is the source of truth, as one package.
- jsDelivr and unpkg serve it from npm. Use exact versions in those URLs, never `@latest`. `dist/small-replies.min.js` holds the button and Lit.
- People who copy the source get no updates. They should note the version they copied and follow [UPGRADING.md](UPGRADING.md).

## Safeguards to add

In order of priority:

- [x] Protect `main`: require a pull request and passing tests, with zero required approvals
- [x] Make `publish.yml` reject tags that are not on `main`
- [x] Test reduced motion
- [x] Run the full test suite in WebKit and Firefox in CI
