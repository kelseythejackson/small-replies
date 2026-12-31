import { LitElement, css, html, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { AnimatedNumberInstance } from 'small-replies';
import { createAnimatedNumber } from 'small-replies/interactions/animated-number/animated-number.js';
import baseCss from '../shared/base.css';
import numberCss from '../interactions/animated-number/animated-number.css';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/** @csspart number - The number */
export class ReplyAnimatedNumber extends LitElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(numberCss),
    css`
      :host([hidden]) { display: none; }
    `,
  ];

  @property({ type: Number }) value = 0;
  /** Turns the number into text. By default it follows the language of the page. */
  @property({ attribute: false }) format?: (value: number) => string;

  @query('span') private number!: HTMLElement;
  private enhancer = new Enhancer<AnimatedNumberInstance>(this, () => createAnimatedNumber(this.number, {
    value: this.value ?? 0,
    format: this.format && ((value) => this.format!(value)),
  }), () => [this.format]);

  protected override render() {
    return html`<span part="number" class="reply-animated-number"></span>`;
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has('value')) this.enhancer.api?.set(this.value ?? 0);
  }
}

define('reply-animated-number', ReplyAnimatedNumber);

declare global {
  interface HTMLElementTagNameMap { 'reply-animated-number': ReplyAnimatedNumber }
}
