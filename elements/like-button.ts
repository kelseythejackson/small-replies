import { LitElement, css, html, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { ErrorMessages, LikeButtonInstance } from 'small-replies';
import { createLikeButton } from 'small-replies/interactions/like-button/like-button.js';
import baseCss from '../shared/base.css';
import likeCss from '../interactions/like-button/like-button.css';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/** Pass your save to `waitUntil` while the event is handled. If it rejects, the like rolls back. */
export type ReplyLikeChangeEvent = CustomEvent<{ liked: boolean; waitUntil(work: Promise<unknown>): void }>;
export type ReplyErrorEvent = CustomEvent<{ error: unknown }>;

/**
 * @slot - The label. "Like" by default. It stays the same when liked.
 * @csspart button - The native button
 * @fires reply-change - The person liked or unliked it
 * @fires reply-error - Saving failed. Cancel it to keep the error out of the console.
 */
export class ReplyLikeButton extends LitElement {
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
  /** Read when the element is set up, not afterwards. */
  @property({ attribute: false }) messages?: ErrorMessages;

  @query('button') private button!: HTMLButtonElement | null;
  private initial = false;
  private enhancer = new Enhancer<LikeButtonInstance>(this, () => createLikeButton(this.button!, {
    messages: this.messages,
    onChange: (liked) => {
      const work: Promise<unknown>[] = [];
      this.dispatchEvent(new CustomEvent('reply-change', {
        detail: { liked, waitUntil: (promise: Promise<unknown>) => { work.push(promise); } },
        bubbles: true, composed: true,
      }));
      return Promise.all(work);
    },
    onError: (error) => {
      const event = new CustomEvent('reply-error', { detail: { error }, bubbles: true, composed: true, cancelable: true });
      if (this.dispatchEvent(event)) console.error(error);
    },
  }));

  /** Not stored here: the enhancer can roll it back, so the button is the one to ask. */
  @property({ type: Boolean })
  get liked() { return this.button ? this.button.getAttribute('aria-pressed') === 'true' : this.initial; }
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
