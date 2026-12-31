const configured = {}; // interaction name -> texts
const given = (texts) => Object.fromEntries(Object.entries(texts ?? {}).filter(([, text]) => text !== undefined));

/**
 * Sets texts for every interaction, such as a translation. Call it once, before you
 * set anything up. The `messages` option of a single interaction still wins.
 * @param {{ messages?: Record<string, Record<string, string | Function>> }} options by interaction, such as { toggle: { error: '…' } }
 */
export function configure({ messages = {} } = {}) {
  for (const [name, texts] of Object.entries(messages)) configured[name] = { ...configured[name], ...texts };
}

/** The texts one interaction uses: its option, then configure(), then the defaults. */
export const messagesFor = (name, defaults, own) => ({ ...defaults, ...given(configured[name]), ...given(own) });
