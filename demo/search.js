/* Finds interactions by name, or by what just happened to someone: "waiting", "they want it back". */

const filler = new Set('the a an they them are is was to it its for of my i we in on and or someone somebody something people user users when while might want wants went just need how what'.split(' '));
const split = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** The part of a word its forms share: "waiting", "waits" and "waited" all give "wait". */
function stem(word) {
  const short = word.replace(/(ing|ed|es|s|e)$/, '');
  return short.length > 2 ? short : word;
}
function alike(word, typed) {
  const a = stem(word);
  const b = stem(typed);
  return a.startsWith(b) || (a.length > 3 && b.startsWith(a));
}

/**
 * Groups of results, best first: names, then situations, then anything whose notes use the words.
 * Each interaction is in one group only. Returns null when nothing was typed.
 */
export function search(query, catalog, situations) {
  const typed = query.trim().toLowerCase();
  if (!typed) return null;
  const groups = [];
  const seen = new Set();
  const add = (title, items) => {
    const fresh = items.filter((c) => !seen.has(c.id));
    fresh.forEach((c) => seen.add(c.id));
    if (fresh.length) groups.push({ title, items: fresh });
  };
  const membersOf = (situation) => situation.interactions.map((id) => catalog.find((c) => c.id === id));

  // The links under "Helps when" search for a whole title, and mean only that one.
  const exact = situations.find((one) => one.title.toLowerCase() === typed);
  if (exact) return [{ title: exact.title, items: membersOf(exact) }];

  // One or two letters are the start of a word, or "to" would find "Button".
  add('By name', catalog.filter((c) => {
    const name = c.title.toLowerCase();
    return typed.length > 2 ? name.includes(typed) : split(name).some((word) => word.startsWith(typed));
  }));
  const words = split(typed).filter((word) => word.length > 2 && !filler.has(word));
  if (!words.length) return groups;
  for (const situation of situations) {
    if (words.some((word) => split(situation.words).some((one) => alike(one, word)))) add(situation.title, membersOf(situation));
  }
  add('Also mentioned in', catalog.filter((c) => {
    const text = split(`${c.title} ${c.purpose} ${c.use} ${c.trigger} ${c.element ? 'web component' : ''}`);
    return words.every((word) => text.some((one) => one.startsWith(stem(word))));
  }));
  return groups;
}
