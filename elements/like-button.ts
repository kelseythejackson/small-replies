import { css, html, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import type { ErrorMessages, LikeButtonInstance } from 'small-replies';
import { createLikeButton } from 'small-replies/interactions/like-button/like-button.js';
import baseCss from '../shared/base.css';
import likeCss from '../interactions/like-button/like-button.css';
import { ButtonElement } from './button-element.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';
import { askForWork, reportError, type WorkDetail } from './events.js';

/** Pass your save to `waitUntil`. If it rejects, the like rolls back. */
export type ReplyLikeChangeEvent = CustomEvent<WorkDetail & { liked: boolean }>;
export type { ReplyErrorEvent } from './events.js';

/**
 * @slot - The label. "Like" by default. It stays the same when liked.
 * @csspart button - The native button
 * @fires {ReplyLikeChangeEvent} reply-change - The person liked or unliked it
 * @fires {ReplyErrorEvent} reply-error - Saving failed. Cancel it to keep the error out of the console.
 */
export class ReplyLikeButton extends ButtonElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(likeCss),
    css`
      :host { display: inline-block; }
      :host([hidden]) { display: none; }
    `,
  ];

  /** Includes the person's own like. */
  @property({ type: Number }) count = 0;
  @property({ attribute: false }) messages?: ErrorMessages;

  private initial = false;
  private enhancer = new Enhancer<LikeButtonInstance>(this, () => createLikeButton(this.button!, {
    messages: this.messages,
    onChange: (liked) => askForWork(this, 'reply-change', { liked }),
    onError: (error) => reportError(this, error),
  }), () => [this.messages]);

  /** Goes back by itself when saving fails. Setting it sends no event. */
  @property({ type: Boolean })
  get liked(): boolean { // not stored here: the enhancer can roll it back, so the button is the one to ask
    return this.button ? this.button.getAttribute('aria-pressed') === 'true' : this.initial;
  }
  set liked(liked: boolean) {
    this.initial = liked;
    if (this.enhancer.api) this.enhancer.api.set({ liked });
    else this.button?.setAttribute('aria-pressed', String(liked)); // while it is off the page
  }

  protected override render() {
    return html`
      <button type="button" part="button" class="reply-like-button" aria-pressed=${String(this.liked)} data-reply-count=${this.count}>
        <span class="reply-like-button__heart" aria-hidden="true">
          <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z" /></svg>
        </span>
        <slot>Like</slot> <span class="reply-like-button__count"></span>
      </button>
    `;
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has('count')) this.enhancer.api?.set({ count: this.count });
  }
}

define('reply-like-button', ReplyLikeButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-like-button': ReplyLikeButton }
}
