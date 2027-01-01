// Shared by the build and the browser.
export const escape = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

/** Code as HTML, with its tags and texts colored. */
export const color = (code) => escape(code).replace(/("[^"\n]*"|'[^'\n]*')|(&lt;\/?)([a-z][\w-]*)/g, (_, text, open, tag) => (text ? `<span class="tok-text">${text}</span>` : `${open}<span class="tok-tag">${tag}</span>`));
