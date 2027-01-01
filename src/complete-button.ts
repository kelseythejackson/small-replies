import { LitElement, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { styles } from './complete-button.styles.js';

/** Pass your promise to `waitUntil` while the event is handled. If it rejects, the button shows that it failed. */
export type ReplyActionEvent = CustomEvent<{
  waitUntil(work: Promise<unknown>): void;
  /** Only from the drop zone: aborts when a person stops the upload. Pass it to `fetch`. */
  signal?: AbortSignal;
}>;

const APPEARANCES = ['circle', 'checkbox', 'fill', 'underline', 'key'] as const;

/** The spinner shows at least this long, in ms, so the shape has changed before the check shows. */
const SHORTEST = 800;
/** How long the check stays, in ms. */
const CHECK_STAYS = 2600;

/**
 * A button that shows its work is running, then draws a check when it is done. It has five looks.
 * @slot - The label
 * @csspart button - The native button
 * @csspart pill - The shape people see, which changes
 * @csspart error - The message under the button when the work failed
 * @cssprop [--reply-size=52px] - The height, which the rest follows
 * @cssprop [--reply-surface] - The color of the button
 * @cssprop [--reply-text] - The color of the label and the spinner
 * @cssprop [--reply-success] - The color when it is done
 * @cssprop [--reply-on-success] - The check
 * @cssprop [--reply-danger] - The message when it failed
 * @cssprop [--reply-focus] - The line around it with keyboard focus
 * @fires {ReplyActionEvent} reply-action - A person pressed it
 */
export class ReplyCompleteButton extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = styles;

  /** How it looks and moves: `circle`, `checkbox`, `fill`, `underline` or `key`. */
  @property() appearance: 'circle' | 'checkbox' | 'fill' | 'underline' | 'key' = 'circle';

  @state() private phase: 'idle' | 'loading' | 'success' | 'error' = 'idle';
  @query('button') private button!: HTMLButtonElement | null;
  private timer?: ReturnType<typeof setTimeout>;

  override click() { this.button?.click(); }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
    if (this.phase === 'success') this.phase = 'idle';
  }

  protected override render() {
    const { phase } = this;
    const busy = phase === 'loading' || phase === 'success';
    return html`
      <button
        type="button"
        part="button"
        data-appearance=${APPEARANCES.includes(this.appearance) ? this.appearance : 'circle'}
        data-state=${phase}
        aria-disabled=${busy ? 'true' : nothing}
        aria-describedby="error"
        @click=${this.press}
      >
        <span class="pill" part="pill"></span>
        <span class="label"><slot></slot></span>
        <svg class="spinner" viewBox="0 0 20 20" aria-hidden="true">
          <circle class="track" cx="10" cy="10" r="8.8" /><path d="M10 1.2a8.8 8.8 0 0 1 8.8 8.8" />
        </svg>
        <svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      </button>
      <p class="error" id="error" part="error" role="alert">${phase === 'error' ? 'That didn’t work. Try again.' : nothing}</p>
      <span class="status" role="status">${phase === 'loading' ? 'Completing' : phase === 'success' ? 'Completed' : nothing}</span>
    `;
  }

  // aria-disabled and not disabled while it is busy, or the button would lose keyboard focus.
  private async press() {
    if (this.phase === 'loading' || this.phase === 'success') return;
    const work: Promise<unknown>[] = [];
    const event: ReplyActionEvent = new CustomEvent('reply-action', {
      detail: { waitUntil: (promise) => { work.push(promise); } }, bubbles: true, composed: true,
    });
    this.dispatchEvent(event);

    this.phase = 'loading';
    try {
      await Promise.all([...work, new Promise((resolve) => { setTimeout(resolve, SHORTEST); })]);
      this.phase = 'success';
      this.timer = setTimeout(() => { this.phase = 'idle'; }, CHECK_STAYS);
    } catch (error) {
      this.phase = 'error'; // until the next press
      console.error(error);
    }
  }
}

// Unless another copy of the library on the page already did.
if (!customElements.get('reply-complete-button')) customElements.define('reply-complete-button', ReplyCompleteButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-complete-button': ReplyCompleteButton }
  interface HTMLElementEventMap { 'reply-action': ReplyActionEvent }
}
