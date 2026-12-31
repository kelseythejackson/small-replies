import { LitElement, css, html, nothing, unsafeCSS } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { animate, prefersReducedMotion } from 'small-replies';
import baseCss from '../shared/base.css';
import buttonCss from '../interactions/button/button.css';
import { define } from './define.js';

export type ReplyPressEvent = CustomEvent<{ input: 'pointer' | 'keyboard' }>;

/**
 * @slot - The label
 * @csspart button - The native button
 * @cssprop [--reply-ripple-color=currentColor]
 * @fires reply-press - On activation. Cancel it to stop a submit or reset.
 */
export class ReplyButton extends LitElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(buttonCss),
    css`
      :host { display: inline-flex; }
      :host([hidden]) { display: none; }
      .reply-button { position: relative; flex: 1; overflow: clip; }
      .ripple {
        position: absolute;
        border-radius: 50%;
        background: var(--reply-ripple-color, currentColor);
        opacity: 0;
        pointer-events: none;
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) quiet = false;
  @property({ type: Boolean, reflect: true }) danger = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean }) ripple = false;
  @property() type: 'button' | 'submit' | 'reset' = 'button';
  /** Names an icon-only button. An aria-label on the host would not reach the native one. */
  @property() label = '';

  @state() private fieldsetDisabled = false;
  @query('button') private button!: HTMLButtonElement | null;
  private internals = this.attachInternals();

  formDisabledCallback(disabled: boolean) { this.fieldsetDisabled = disabled; }
  override click() { this.button?.click(); }

  protected override render() {
    const variant = `${this.quiet ? ' reply-button--quiet' : ''}${this.danger ? ' reply-button--danger' : ''}`;
    return html`
      <button
        part="button"
        type="button"
        class="reply-button${variant}"
        aria-label=${this.label || nothing}
        ?disabled=${this.disabled || this.fieldsetDisabled}
        @pointerdown=${this.onPointerDown}
        @keydown=${this.onKeyDown}
        @click=${this.onClick}
      ><slot></slot></button>
    `;
  }

  private onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    const box = this.button!.getBoundingClientRect();
    this.playRipple(event.clientX - box.left, event.clientY - box.top);
  }

  private onKeyDown(event: KeyboardEvent) {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    this.playRipple(); // from the middle
  }

  private onClick(event: MouseEvent) {
    const press: ReplyPressEvent = new CustomEvent('reply-press', {
      detail: { input: event.detail === 0 ? 'keyboard' : 'pointer' }, // assistive tech counts as keyboard
      bubbles: true, composed: true, cancelable: true,
    });
    if (!this.dispatchEvent(press)) return;
    if (this.type === 'submit') this.internals.form?.requestSubmit();
    if (this.type === 'reset') this.internals.form?.reset();
  }

  private async playRipple(x?: number, y?: number) {
    // With reduced motion, the color change in button.css is the feedback.
    if (!this.ripple || prefersReducedMotion()) return;
    const { clientWidth: w, clientHeight: h } = this.button!;
    const [cx, cy] = [x ?? w / 2, y ?? h / 2];
    const radius = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)); // reaches the far corner
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.cssText = `left:${cx - radius}px;top:${cy - radius}px;width:${radius * 2}px;height:${radius * 2}px`;
    this.button!.append(dot);
    await animate(dot, [{ scale: 0, opacity: 0.3 }, { scale: 1, opacity: 0 }], { duration: 'slower' });
    dot.remove();
  }
}

define('reply-button', ReplyButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-button': ReplyButton }
  interface HTMLElementEventMap { 'reply-press': ReplyPressEvent }
}
