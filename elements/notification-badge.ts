import { LitElement, css, html, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { NotificationBadgeInstance, NotificationBadgeMessages } from 'small-replies';
import { createNotificationBadge } from 'small-replies/interactions/notification-badge/notification-badge.js';
import baseCss from '../shared/base.css';
import badgeCss from '../interactions/notification-badge/notification-badge.css';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/**
 * Put it inside a button or link, so its text becomes part of that name.
 * At 0 it has `data-state="empty"` and takes no room.
 * @csspart badge - The badge
 */
export class ReplyNotificationBadge extends LitElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(badgeCss),
    // Not display: contents, which some tools take for hidden, and then leave out of the button's name.
    css`
      :host { display: inline-flex; }
      :host(:is([hidden], [data-state='empty'])) { display: none; }
    `,
  ];

  /** At 0 the badge hides. */
  @property({ type: Number }) count = 0;
  /** Shows `99+` above this. */
  @property({ type: Number }) max?: number;
  @property({ attribute: false }) messages?: NotificationBadgeMessages;

  @query('span') private badge!: HTMLElement;
  private enhancer = new Enhancer<NotificationBadgeInstance>(this, () => createNotificationBadge(this.badge, {
    count: this.count ?? 0,
    max: this.max ?? undefined, // null once the attribute is removed
    messages: { label: this.messages?.label && ((count) => this.messages!.label!(count)) },
  }), () => [this.max, this.messages]);

  protected override render() {
    return html`<span part="badge" class="reply-notification-badge" hidden></span>`;
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has('count')) void this.show(this.count ?? 0);
  }

  private async show(count: number) {
    const leaving = this.enhancer.api?.set(count);
    this.collapse();
    await leaving; // the badge hides once it has faded out
    this.collapse();
  }
  private collapse() {
    if (this.badge.hidden) this.dataset.state = 'empty';
    else delete this.dataset.state;
  }
}

define('reply-notification-badge', ReplyNotificationBadge);

declare global {
  interface HTMLElementTagNameMap { 'reply-notification-badge': ReplyNotificationBadge }
}
