import { LitElement, html } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import { styles } from './switch.styles.js';

/**
 * Turns something on or off. While it is pressed, the thumb stretches toward where it is about to go.
 * Works in a `<form>`, which sends it only when it is on.
 * @slot - The label. It names the switch for screen readers too, so it always needs one.
 * @csspart label - The label
 * @csspart track - What the thumb slides in
 * @csspart thumb - The part that slides
 * @cssprop [--reply-size=52px] - The width of the track, which the rest follows
 * @cssprop [--reply-accent] - The track when it is on
 * @cssprop [--reply-focus] - The line around it with keyboard focus
 * @fires {Event} input - A person flipped it. `checked` already has the new value.
 * @fires {Event} change - The same, right after `input`
 */
export class ReplySwitch extends LitElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static override styles = styles;

  /** It is on. Set the attribute to start on. When people flip it, only the property changes. */
  @property({ type: Boolean }) checked = false;
  /** Its name in the form. */
  @property({ reflect: true }) name = '';
  /** People cannot use it. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private off = false; // by a <fieldset disabled>
  @state() private held = false; // with Space, which browsers do not all show as :active
  private internals = this.attachInternals();
  @query('input') private input!: HTMLInputElement;

  protected override render() {
    return html`
      <label class=${classMap({ held: this.held })}>
        <span class="label" part="label"><slot></slot></span>
        <span class="track" part="track">
          <input
            type="checkbox"
            role="switch"
            .checked=${live(this.checked)}
            ?disabled=${this.disabled || this.off}
            @input=${this.flip}
            @change=${this.tell}
            @keydown=${this.hold}
            @keyup=${this.release}
            @blur=${this.release}
          >
          <span class="thumb" part="thumb"></span>
        </span>
      </label>
    `;
  }

  protected override updated() { this.internals.setFormValue(this.checked ? 'on' : null); }

  /** Flips it, as a press does. */
  override click() { this.input.click(); }

  /** Before the page hears the same event, so `checked` is right there. */
  private flip() {
    this.checked = this.input.checked;
    this.internals.setFormValue(this.checked ? 'on' : null); // now, for a page that reads the form in its listener
  }
  /** Unlike `input`, this event stays inside the element. */
  private tell() { this.dispatchEvent(new Event('change', { bubbles: true })); }

  private hold(event: KeyboardEvent) { if (event.key === ' ') this.held = true; }
  private release() { this.held = false; }

  /** For the form. @internal */
  formResetCallback() { this.checked = this.hasAttribute('checked'); }
  /** For the form. @internal */
  formDisabledCallback(disabled: boolean) { this.off = disabled; }
}

// Unless another copy of the library on the page already did.
if (!customElements.get('reply-switch')) customElements.define('reply-switch', ReplySwitch);

declare global {
  interface HTMLElementTagNameMap { 'reply-switch': ReplySwitch }
}
