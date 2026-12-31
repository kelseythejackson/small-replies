import { LitElement, css, html, nothing, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { ProgressBarInstance, ProgressBarMessages } from 'small-replies';
import { createProgressBar } from 'small-replies/interactions/progress-bar/progress-bar.js';
import baseCss from '../shared/base.css';
import progressCss from '../interactions/progress-bar/progress-bar.css';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/** @csspart bar - The whole bar */
export class ReplyProgressBar extends LitElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(progressCss),
    css`
      :host { display: block; }
      :host([hidden]) { display: none; }
    `,
  ];

  /** 0 to 100. Without a value the length is unknown, as with the native progress element. */
  @property({ type: Number }) value: number | null = null;
  /** Its name for screen readers. Required: a label in the page cannot reach into the element. */
  @property() label = '';
  @property({ attribute: false }) messages?: ProgressBarMessages;

  @query('[role]') private bar!: HTMLElement;
  private enhancer = new Enhancer<ProgressBarInstance>(this, () => createProgressBar(this.bar, {
    value: this.value ?? null,
    messages: this.messages,
  }), () => [this.messages]);

  protected override render() {
    return html`
      <div role="progressbar" part="bar" class="reply-progress-bar" aria-label=${this.label || nothing}>
        <span class="reply-progress-bar__fill"></span>
      </div>
    `;
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has('value')) this.enhancer.api?.set(this.value ?? null);
  }
}

define('reply-progress-bar', ReplyProgressBar);

declare global {
  interface HTMLElementTagNameMap { 'reply-progress-bar': ReplyProgressBar }
}
