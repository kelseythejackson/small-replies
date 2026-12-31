import { css, html, nothing, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import type { MenuInstance } from 'small-replies';
import { createMenu } from 'small-replies/interactions/menu/menu.js';
import baseCss from '../shared/base.css';
import buttonCss from '../interactions/button/button.css';
import menuCss from '../interactions/menu/menu.css';
import { ButtonElement } from './button-element.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';
import { send } from './events.js';
import type { ReplyMenuItem } from './menu-item.js';

export { ReplyMenuItem } from './menu-item.js'; // an export, so bundlers keep it

/** `value` is the item's value, or its text. */
export type ReplyMenuSelectEvent = CustomEvent<{ value: string; item: ReplyMenuItem }>;

/**
 * A button that opens a menu of actions.
 * @slot button - The button's text, or an icon together with `label`
 * @slot - The menu: <reply-menu-item> elements, and <hr> between groups
 * @csspart button - The native button
 * @csspart menu - The list
 * @fires {ReplyMenuSelectEvent} reply-select - A person chose an item. The menu is closed, and the button has focus.
 */
export class ReplyMenuButton extends ButtonElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(buttonCss),
    unsafeCSS(menuCss),
    css`
      :host { display: inline-block; position: relative; }
      :host([hidden]) { display: none; }
      :host([size='s']) .reply-button { min-height: 32px; padding: 0 14px; font-size: 0.875em; }
      .reply-button.icon { width: 44px; padding: 0; }
      :host([size='s']) .reply-button.icon { width: 32px; padding: 0; }
      ::slotted(hr) { margin: 4px 0; border: 0; border-block-start: 1px solid var(--reply-color-border); }
    `,
  ];

  @property({ type: Boolean, reflect: true }) quiet = false;
  @property({ type: Boolean, reflect: true }) danger = false;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Names a button that shows only an icon. */
  @property() label = '';
  /** `s` is 32px high, `m` 44px. The items stay the same. */
  @property({ reflect: true, useDefault: true }) size: 's' | 'm' = 'm';
  /** Which side of the button the menu lines up with. */
  @property() align?: 'start' | 'end';

  private chosen?: MouseEvent;
  private enhancer = new Enhancer<MenuInstance>(this, () => createMenu(this, {
    align: this.align ?? undefined, // null once the attribute is removed
    onSelect: (text, element) => {
      if (this.chosen?.defaultPrevented) return;
      const item = element as ReplyMenuItem;
      send(this, 'reply-select', { value: item.value ?? text, item });
    },
  }), () => [this.align]);

  get open(): boolean { return this.hasAttribute('data-open'); }
  /** Opens it with focus on the first item. */
  async show() {
    await this.updateComplete;
    if (!this.disabled && !this.open) this.enhancer.api?.open();
  }
  async hide() { await this.updateComplete; this.enhancer.api?.close(); }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.closeFirst, { capture: true });
  }
  /** Before the item's own listeners, so one that opens a dialog gets focus back on the button later. */
  private closeFirst = (event: MouseEvent) => {
    const item = (event.target as Element).closest<ReplyMenuItem>('reply-menu-item');
    if (!item || item.disabled) return;
    this.chosen = event;
    this.enhancer.api?.close();
  };

  protected override render() {
    const classes = `${this.quiet ? ' reply-button--quiet' : ''}${this.danger ? ' reply-button--danger' : ''}${this.label ? ' icon' : ''}`;
    return html`
      <button
        type="button"
        part="button"
        class="reply-button reply-menu__trigger${classes}"
        aria-label=${this.label || nothing}
        ?disabled=${this.disabled}
      ><slot name="button"></slot></button>
      <div part="menu" class="reply-menu__list"><slot></slot></div>
    `;
  }

  protected override updated() {
    if (this.disabled) this.enhancer.api?.close({ returnFocus: false });
  }
}

define('reply-menu-button', ReplyMenuButton);

declare global {
  interface HTMLElementTagNameMap { 'reply-menu-button': ReplyMenuButton }
}
