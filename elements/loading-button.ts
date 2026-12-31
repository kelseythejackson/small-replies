import { css, html, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import type { LoadingButtonInstance, LoadingButtonMessages } from 'small-replies';
import { createLoadingButton } from 'small-replies/interactions/loading-button/loading-button.js';
import baseCss from '../shared/base.css';
import buttonCss from '../interactions/button/button.css';
import loadingCss from '../interactions/loading-button/loading-button.css';
import { ButtonElement } from './button-element.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';
import { askForWork, reportError, type WorkDetail } from './events.js';

export type ReplyActionEvent = CustomEvent<WorkDetail>;

/**
 * @slot - The label
 * @csspart button - The native button
 * @fires {ReplyActionEvent} reply-action - Pressed. Pass your work to `event.detail.waitUntil()`.
 * @fires {ReplyErrorEvent} reply-error - The work failed. Cancel it to keep the error out of the console.
 */
export class ReplyLoadingButton extends ButtonElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(buttonCss),
    unsafeCSS(loadingCss),
    css`
      :host { display: inline-block; }
      :host([hidden]) { display: none; }
    `,
  ];

  @property({ type: Boolean, reflect: true }) quiet = false;
  @property({ type: Boolean, reflect: true }) danger = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** How long the label stays before the spinner appears, in ms. */
  @property({ type: Number }) delay?: number;
  /** Shortest time the spinner shows once it has appeared, in ms. */
  @property({ type: Number, attribute: 'min-duration' }) minDuration?: number;
  /** How long the result stays, in ms. */
  @property({ type: Number, attribute: 'reset-after' }) resetAfter?: number;
  @property({ attribute: false }) messages?: LoadingButtonMessages;

  private enhancer = new Enhancer<LoadingButtonInstance>(this, () => createLoadingButton(this.button!, {
    delay: this.delay ?? undefined, // null once the attribute is removed
    minDuration: this.minDuration ?? undefined,
    resetAfter: this.resetAfter ?? undefined,
    messages: this.messages,
    action: () => askForWork(this, 'reply-action'),
    onError: (error) => reportError(this, error),
  }), () => [this.delay, this.minDuration, this.resetAfter, this.messages]);

  /** Shows loading until the promise settles. Resolve to `{ state, message }` to choose the result. */
  async track(promise: Promise<unknown>) {
    await this.updateComplete;
    await this.enhancer.api?.track(promise);
  }

  protected override render() {
    const variant = `${this.quiet ? ' reply-button--quiet' : ''}${this.danger ? ' reply-button--danger' : ''}`;
    return html`
      <button type="button" part="button" class="reply-button reply-loading-button${variant}" ?disabled=${this.disabled}>
        <span class="reply-loading-button__label"><slot></slot></span>
        <span class="reply-loading-button__status" aria-hidden="true"></span>
      </button>
    `;
  }
}

define('reply-loading-button', ReplyLoadingButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-loading-button': ReplyLoadingButton }
  interface HTMLElementEventMap { 'reply-action': ReplyActionEvent }
}
