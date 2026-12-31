import { LitElement, css, html, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import menuCss from '../interactions/menu/menu.css';
import { define } from './define.js';

/**
 * One action in a <reply-menu-button>.
 * @slot - The text, which names it
 * @slot start - An icon before the text. Give it aria-hidden="true".
 * @fires {MouseEvent} click - Chosen, by pointer or keyboard. The menu is closed by then. Cancel it to stop reply-select.
 */
export class ReplyMenuItem extends LitElement {
  static override styles = [
    unsafeCSS(menuCss),
    css`
      :host { display: flex; align-items: center; gap: 8px; box-sizing: border-box; }
      :host([hidden]) { display: none; }
      :host([disabled]) { opacity: 0.5; cursor: not-allowed; }
    `,
  ];

  /** Says which one it is in reply-select. Its text by default. */
  @property() value?: string;
  /** The arrow keys still reach it, so people know it exists. It cannot be chosen. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'menuitem');
    this.tabIndex = -1;
    this.addEventListener('keydown', this.press);
    this.addEventListener('click', this.guard, { capture: true }); // before any other listener
  }

  private press = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault(); // or Space scrolls, and Enter also presses the button that gets focus
    if (!event.repeat) this.click();
  };
  private guard = (event: MouseEvent) => { if (this.disabled) event.stopImmediatePropagation(); };

  protected override render() { return html`<slot name="start"></slot><span><slot></slot></span>`; }

  protected override updated() {
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
  }
}

define('reply-menu-item', ReplyMenuItem);

declare global {
  interface HTMLElementTagNameMap { 'reply-menu-item': ReplyMenuItem }
}
