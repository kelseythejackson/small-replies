/** Pass your promise to `waitUntil` while the event is handled. If it rejects, the element shows that it failed. */
export interface WorkDetail { waitUntil(work: Promise<unknown>): void }
export type ReplyErrorEvent = CustomEvent<{ error: unknown }>;

export type ReplyOpenEvent = CustomEvent<{ open: true }>;
/** From a dialog, `value` says which button closed it. It is '' when the dialog was dismissed. */
export type ReplyCloseEvent = CustomEvent<{ open: false; value?: string }>;

export function send(host: Element, type: string, detail: object) {
  host.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

/** Sends an event whose listeners can pass on work, and returns a promise for all of it. */
export function askForWork(host: Element, type: string, detail: object = {}) {
  const work: Promise<unknown>[] = [];
  host.dispatchEvent(new CustomEvent(type, {
    detail: { ...detail, waitUntil: (promise: Promise<unknown>) => { work.push(promise); } },
    bubbles: true, composed: true,
  }));
  return Promise.all(work);
}

/** Sends reply-error, and logs the error unless a listener cancels that. */
export function reportError(host: Element, error: unknown) {
  const event = new CustomEvent('reply-error', { detail: { error }, bubbles: true, composed: true, cancelable: true });
  if (host.dispatchEvent(event)) console.error(error);
}

declare global {
  interface HTMLElementEventMap {
    'reply-error': ReplyErrorEvent;
    'reply-open': ReplyOpenEvent;
    'reply-close': ReplyCloseEvent;
  }
}
