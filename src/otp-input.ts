import { LitElement, type PropertyValues, html, isServer, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import type { ReplyActionEvent } from './complete-button.js';
import { styles } from './otp-input.styles.js';

/** The digits ripple at least this long, in ms, so a quick answer does not flicker. */
const SHORTEST = 600;

/**
 * A field for a code from a text message or an app. The cells move together into one bar when the code is right.
 * Works in a `<form>`, which cannot be sent before the code is complete.
 * @csspart label - The label
 * @csspart cell - Each cell
 * @csspart frame - The line around the next cell
 * @csspart error - The message when the code was wrong
 * @cssprop [--reply-size=52px] - The height of the cells, which the rest follows
 * @cssprop [--reply-accent] - The line around the next cell
 * @cssprop [--reply-success] - The bar when the code is right
 * @cssprop [--reply-on-success] - The digits on that bar
 * @cssprop [--reply-danger] - The cells and the message when it was wrong
 * @fires {ReplyActionEvent} reply-action - A person completed the code, which is in `value`
 */
export class ReplyOtpInput extends LitElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static override styles = styles;

  /** What people see above it. */
  @property() label = 'Verification code';
  /** Its name in the form. */
  @property({ reflect: true }) name = '';
  /** How many digits the code has. */
  @property({ type: Number }) length = 6;
  /** People cannot use it. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** The digits so far. */
  @property() value = '';

  @state() private phase: 'idle' | 'checking' | 'success' | 'error' = 'idle';
  /** Where the next digit goes. */
  @state() private at = 0;
  @state() private off = false; // by a <fieldset disabled>
  private wrong = ''; // the digits that drop out
  private run = 0;
  private internals = this.attachInternals();
  @query('input') private input!: HTMLInputElement;

  private get count() { return Math.min(12, Math.max(1, Math.floor(this.length) || 6)); }
  private clean(text: string) { return text.replace(/\D/g, '').slice(0, this.count); }

  protected override willUpdate(changed: PropertyValues) {
    if (!changed.has('value') && !changed.has('length')) return;
    this.value = this.clean(this.value ?? '');
    if (!changed.has('phase')) { // typed, or set by the page
      this.phase = 'idle';
      this.run += 1;
    }
    if (isServer || this.input?.value !== this.value) this.at = this.value.length; // not typed
  }

  protected override render() {
    const { count, phase, value, wrong } = this;
    const full = value.length === count;
    return html`
      <label part="label" for="input">${this.label}</label>
      <div class="row" dir="ltr" data-state=${phase} style="--count: ${count}; --at: ${Math.min(this.at, count - 1)}">
        ${Array.from({ length: count }, (_, i) => {
          const gone = phase === 'error' && !value;
          const digit = gone ? wrong[i] : value[i];
          return html`<span class=${classMap({ cell: true, last: i === count - 1 })} part="cell" aria-hidden="true" style="--i: ${i}">${
            digit ? html`<span class=${gone ? 'gone' : 'digit'}>${digit}</span>` : nothing}</span>`;
        })}
        <span class=${classMap({ frame: true, all: full && this.at >= count })} part="frame"></span>
        <input
          id="input"
          inputmode="numeric"
          autocomplete="one-time-code"
          autocorrect="off"
          spellcheck="false"
          .value=${value}
          ?disabled=${this.disabled || this.off}
          ?readonly=${phase === 'checking' || phase === 'success'}
          aria-invalid=${phase === 'error' ? 'true' : nothing}
          aria-describedby="error"
          @input=${this.type}
          @click=${this.toEnd}
          @focus=${this.toEnd}
          @keyup=${this.follow}
          @keydown=${this.press}
        >
      </div>
      <p class="error" id="error" part="error" role="alert">${phase === 'error' ? 'That code didn’t work. Try again.' : nothing}</p>
      <span class="status" role="status">${phase === 'checking' ? 'Checking' : phase === 'success' ? 'Code accepted' : nothing}</span>
    `;
  }

  protected override updated() {
    const { count, value } = this;
    this.internals.setFormValue(value);
    if (value.length === count) this.internals.setValidity({});
    else this.internals.setValidity({ [value ? 'tooShort' : 'valueMissing']: true }, `Enter all ${count} digits.`, this.input);
  }

  private type() {
    const before = this.value;
    const value = this.clean(this.input.value);
    const at = this.clean(this.input.value.slice(0, this.input.selectionStart ?? undefined)).length;
    this.input.value = value; // without what is not a digit
    this.input.setSelectionRange(at, at);
    this.at = at;
    this.value = value;
    if (value.length === this.count && value !== before) void this.check();
  }

  private async check() {
    const work: Promise<unknown>[] = [];
    const event: ReplyActionEvent = new CustomEvent('reply-action', {
      detail: { waitUntil: (promise) => { work.push(promise); } }, bubbles: true, composed: true,
    });
    this.dispatchEvent(event);
    if (!work.length) return; // nobody checks it, such as in a form that sends it later

    await this.updateComplete;
    const run = this.run;
    this.phase = 'checking';
    let failed: { error: unknown } | undefined;
    await Promise.all([...work, new Promise((resolve) => { setTimeout(resolve, SHORTEST); })]).catch((error: unknown) => { failed = { error }; });
    if (run !== this.run) return; // emptied in the meantime
    if (failed) {
      console.warn(failed.error);
      this.wrong = this.value;
      this.value = '';
      this.at = 0;
    }
    this.phase = failed ? 'error' : 'success';
  }

  /** People type at the end, wherever they click. */
  private toEnd() {
    const end = this.input.value.length;
    this.input.setSelectionRange(end, end);
    this.at = end;
  }
  private follow() { this.at = this.input.selectionStart ?? this.at; }

  private press(event: KeyboardEvent) {
    if (event.key === 'Enter') this.internals.form?.requestSubmit(); // as other fields do
    if (event.key === 'Backspace' && this.input.readOnly) event.preventDefault(); // or WebKit goes back a page
  }

  /** For the form. @internal */
  formResetCallback() { this.value = this.getAttribute('value') ?? ''; this.phase = 'idle'; this.run += 1; }
  /** For the form. @internal */
  formDisabledCallback(disabled: boolean) { this.off = disabled; }
}

// Unless another copy of the library on the page already did.
if (!customElements.get('reply-otp-input')) customElements.define('reply-otp-input', ReplyOtpInput);

declare global {
  interface HTMLElementTagNameMap { 'reply-otp-input': ReplyOtpInput }
}
