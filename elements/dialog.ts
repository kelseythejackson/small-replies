import { LitElement, css, html, nothing, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { DialogInstance } from 'small-replies';
import { createDialog } from 'small-replies/interactions/dialog/dialog.js';
import baseCss from '../shared/base.css';
import dialogCss from '../interactions/dialog/dialog.css';
import { Children } from './children.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';
import { send } from './events.js';

/**
 * @slot heading - The title, usually an h2. It names the dialog.
 * @slot - The text
 * @slot footer - The buttons. Close it from them with requestClose(), or put them in a <form method="dialog">.
 * @csspart dialog - The native dialog
 * @csspart footer - The row of buttons
 * @fires {ReplyCloseEvent} reply-close - A person closed it. It is gone, and focus is back where it was.
 */
export class ReplyDialog extends LitElement {
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(dialogCss),
    css`
      :host { display: contents; }
      :host([hidden]), .reply-dialog__actions[hidden] { display: none; }
      ::slotted([slot='heading']) { margin: 0; font-size: inherit; line-height: inherit; }
      ::slotted(form[slot='footer']) { display: contents; }
    `,
  ];

  /** Setting it opens or closes the dialog, without an event. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Names a dialog without a heading. */
  @property() label = '';
  /** Whether a press outside closes it. Without it: yes, unless the dialog contains fields. */
  @property({ attribute: 'close-on-backdrop', converter: (value) => (value === null ? undefined : value !== 'false') })
  closeOnBackdrop?: boolean;

  @query('dialog') private dialog!: HTMLDialogElement;
  private inside = new Children(this);
  private quiet = false; // closed from code
  private enhancer = new Enhancer<DialogInstance>(this, () => createDialog(this.dialog, {
    closeOnBackdrop: this.closeOnBackdrop,
    onClose: (value) => {
      this.open = false;
      if (!this.quiet) send(this, 'reply-close', { open: false, value });
      this.quiet = false;
    },
  }), () => [this.closeOnBackdrop]);

  async show() {
    this.quiet = false;
    this.open = true;
    await this.updateComplete;
    this.enhancer.api?.open(); // also when it was on its way out
  }
  /** Closes it without an event. Resolves when it is gone and focus is back. */
  async hide() {
    if (!this.open) return;
    this.quiet = true;
    await this.enhancer.api?.close();
  }
  /** Closes it as if a person did. `value` goes to reply-close. */
  async requestClose(value?: string) { await this.enhancer.api?.close(value); }

  override disconnectedCallback() {
    super.disconnectedCallback(); // stops listening first, so there is no event
    this.dialog?.close();
    this.open = false;
  }

  protected override render() {
    const noFooter = this.inside.known && !this.inside.all.some((el) => el.slot === 'footer');
    return html`
      <dialog part="dialog" class="reply-dialog" aria-label=${this.label || nothing} aria-labelledby=${this.label ? nothing : 'heading'}>
        <div id="heading" class="reply-dialog__title"><slot name="heading"></slot></div>
        <slot></slot>
        <div part="footer" class="reply-dialog__actions" ?hidden=${noFooter}>
          <slot name="footer" @slotchange=${() => this.requestUpdate()}></slot>
        </div>
      </dialog>
    `;
  }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (!changed.has('open') || !this.enhancer.api) return;
    if (this.open && !this.dialog.open) {
      this.enhancer.api.open();
      this.focusFirst();
    } else if (!this.open && this.dialog.open) {
      this.quiet = true;
      void this.enhancer.api.close();
    }
  }

  /** Browsers look for the first control inside the dialog, and may not see what is in a slot. */
  private focusFirst() {
    const active = () => (this.getRootNode() as Document | ShadowRoot).activeElement;
    const inside = () => active() !== this && this.contains(active());
    const wanted = this.querySelector<HTMLElement>('[autofocus]');
    if (wanted) wanted.focus();
    if (inside()) return;
    for (const el of this.querySelectorAll<HTMLElement>('*')) {
      el.focus?.();
      if (inside()) return;
    }
  }
}

define('reply-dialog', ReplyDialog);

declare global {
  interface HTMLElementTagNameMap { 'reply-dialog': ReplyDialog }
}
