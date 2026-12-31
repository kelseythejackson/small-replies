import { LitElement, css, html } from 'lit';
import { property } from 'lit/decorators.js';
import type { TooltipInstance } from 'small-replies';
import { createTooltip } from 'small-replies/interactions/tooltip/tooltip.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/**
 * Goes around a native button or link that already has a name. The text describes it further.
 * @slot - The button or link
 */
export class ReplyTooltip extends LitElement {
  static override styles = css`
    :host { display: contents; }
    :host([hidden]) { display: none; }
  `;

  @property() text = '';
  @property() placement?: 'top' | 'bottom';
  /** Wait before showing on hover, in ms. */
  @property({ type: Number }) delay?: number;

  private trigger: HTMLElement | null = null;
  private version = 0;
  private enhancer = new Enhancer<TooltipInstance>(this, () => (this.trigger ? createTooltip(this.trigger, {
    text: this.text ?? '', // null once an attribute is removed
    placement: this.placement ?? undefined,
    delay: this.delay ?? undefined,
  }) : undefined), () => [this.version, this.text, this.placement, this.delay]);

  async show() { await this.updateComplete; this.enhancer.api?.show(); }
  async hide() { await this.updateComplete; this.enhancer.api?.hide(); }

  protected override willUpdate() {
    if (this.trigger === this.firstElementChild) return;
    this.trigger = this.firstElementChild as HTMLElement | null;
    this.version += 1;
  }
  protected override render() { return html`<slot @slotchange=${() => this.requestUpdate()}></slot>`; }
}

define('reply-tooltip', ReplyTooltip);

declare global {
  interface HTMLElementTagNameMap { 'reply-tooltip': ReplyTooltip }
}
