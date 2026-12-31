/* Enough color to read the examples by. Not a parser: anything it does not know stays plain. */

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const parts = [
  ['note', /<!--[\s\S]*?-->|\/\/ [^\n]*/],
  ['string', /"[^"\n]*"|'[^'\n]*'|`[^`]*`/],
  // Some keywords are also plain words in the examples' text, so they need the code around them.
  ['tag', /<\/?[A-Za-z][\w.-]*|\/?>|\b(?:import|export|function|const|let|return|await|async)\b|\bfrom(?= ['"])|\bnew(?= [A-Z]\w*\()|\bif(?= \()|\belse(?= \{)/],
  ['name', /[\w@:-]+(?==["'{])/],
];
const any = new RegExp(parts.map(([, pattern]) => `(${pattern.source})`).join('|'), 'g');

/** The code as HTML, with a span around each comment, string, tag or keyword, and attribute name. */
export function paint(code) {
  let html = '';
  let at = 0;
  for (const match of code.matchAll(any)) {
    const kind = parts[match.slice(1).findIndex(Boolean)][0];
    html += `${escape(code.slice(at, match.index))}<span class="code__${kind}">${escape(match[0])}</span>`;
    at = match.index + match[0].length;
  }
  return html + escape(code.slice(at));
}
