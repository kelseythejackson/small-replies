import { css, html, nothing, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import type { CopyButtonInstance, CopyButtonMessages } from 'small-replies';
import { createCopyButton } from 'small-replies/interactions/copy-button/copy-button.js';
import baseCss from '../shared/base.css';
import buttonCss from '../interactions/button/button.css';
import copyCss from '../interactions/copy-button/copy-button.css';
import { ButtonElement } from './button-element.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/**
 * @slot - The label. "Copy" by default.
 * @slot copied - What it says once copied. "Copied" by default.
 * @csspart button - The native button
 */
export class ReplyCopyButton extends ButtonElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(buttonCss),
    unsafeCSS(copyCss),
    css`
      :host { display: inline-block; }
      :host([hidden]) { display: none; }
    `,
  ];

  /** What to copy. */
  @property() text?: string;
  /** Or a selector for the element in the page whose text to copy. */
  @property() from?: string;
  /** How long "Copied" stays, in ms. */
  @property({ type: Number, attribute: 'reset-after' }) resetAfter?: number;
  @property({ attribute: false }) messages?: CopyButtonMessages;

  private enhancer = new Enhancer<CopyButtonInstance>(this, () => createCopyButton(this.button!, {
    text: this.text ?? undefined, // null once the attribute is removed
    resetAfter: this.resetAfter ?? undefined,
    messages: this.messages,
  }), () => [this.text, this.resetAfter, this.messages]);

  async copy() {
    await this.updateComplete;
    await this.enhancer.api?.copy();
  }

  protected override render() {
    return html`
      <button
        type="button"
        part="button"
        class="reply-button reply-button--quiet reply-copy-button"
        data-reply-copy-from=${this.from || nothing}
      >
        <span class="reply-copy-button__icon" aria-hidden="true"></span>
        <span class="reply-copy-button__labels">
          <span class="reply-copy-button__idle"><slot>Copy</slot></span>
          <span class="reply-copy-button__done"><slot name="copied">Copied</slot></span>
        </span>
      </button>
    `;
  }
}

define('reply-copy-button', ReplyCopyButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-copy-button': ReplyCopyButton }
}
