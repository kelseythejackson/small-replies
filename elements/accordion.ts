import { LitElement, css, html, unsafeCSS } from 'lit';
import { property, query } from 'lit/decorators.js';
import type { AccordionInstance } from 'small-replies';
import { createAccordion } from 'small-replies/interactions/accordion/accordion.js';
import baseCss from '../shared/base.css';
import accordionCss from '../interactions/accordion/accordion.css';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';
import { send } from './events.js';

/**
 * One section. It also works without a <reply-accordion> around it.
 * @slot summary - The text of its button
 * @slot - What it shows
 * @csspart button - The native button
 * @csspart content - The part that opens
 * @fires {ReplyOpenEvent} reply-open - A person opened it
 * @fires {ReplyCloseEvent} reply-close - A person closed it. Not when it closes because another one opened.
 */
export class ReplyAccordionItem extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(accordionCss),
    css`
      :host { display: block; }
      :host([hidden]) { display: none; }
      .content { padding-block-end: 16px; }
      ::slotted(:nth-child(1 of :not([slot]))) { margin-block-start: 0; }
      ::slotted(:nth-last-child(1 of :not([slot]))) { margin-block-end: 0; }
    `,
  ];

  /** Setting it opens or closes the section, without an event. */
  @property({ type: Boolean, reflect: true })
  get open(): boolean { return this.isOpen; }
  set open(open: boolean) {
    this.isOpen = open;
    if (open) this.accordion?.closeOthers(this);
  }
  private isOpen = false;
  /** 1 to 6. By default the level of its accordion. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel?: number;

  @query('.reply-accordion__trigger') private button!: HTMLButtonElement;
  private openAtFirst?: boolean;
  private enhancer = new Enhancer<AccordionInstance>(this, () => createAccordion(this.renderRoot.querySelector<HTMLElement>('.root')!, {
    onChange: (_, open) => {
      if (open === this.open) return; // from code
      this.open = open;
      send(this, open ? 'reply-open' : 'reply-close', { open });
    },
  }));
  private get accordion() { return this.parentElement instanceof ReplyAccordion ? this.parentElement : null; }

  override connectedCallback() {
    super.connectedCallback();
    if (this.open) this.accordion?.closeOthers(this);
  }
  override click() { this.button?.click(); }

  protected override render() {
    // The enhancer looks after these two from here on, so they keep their first value.
    this.openAtFirst ??= this.open;
    const open = String(this.openAtFirst);
    return html`
      <div class="root">
        <div class="reply-accordion__item">
          <div class="reply-accordion__heading" role="heading" aria-level=${this.headingLevel ?? this.accordion?.headingLevel ?? 3}>
            <button type="button" part="button" class="reply-accordion__trigger" aria-expanded=${open}><span><slot name="summary"></slot></span></button>
          </div>
          <div class="reply-accordion__panel" data-open=${open}>
            <div part="content" class="reply-accordion__content"><div class="content"><slot></slot></div></div>
          </div>
        </div>
      </div>
    `;
  }

  protected override updated() {
    if (String(this.open) !== this.button.getAttribute('aria-expanded')) this.enhancer.api?.toggle(0, this.open);
  }
}

/** @slot - The <reply-accordion-item> elements */
export class ReplyAccordion extends LitElement {
  static override styles = css`
    :host { display: block; }
    :host([hidden]) { display: none; }
  `;

  /** Opening a section closes the others. */
  @property({ type: Boolean, reflect: true }) single = false;
  /** The heading level of its sections, 1 to 6. Pick what fits the headings around it. */
  @property({ type: Number, attribute: 'heading-level' }) headingLevel = 3;

  private get items() { return [...this.children].filter((el) => el instanceof ReplyAccordionItem); }

  /** For its items. @internal */
  closeOthers(opened: ReplyAccordionItem) {
    if (this.single) this.items.forEach((item) => { if (item !== opened) item.open = false; });
  }

  protected override render() { return html`<slot @slotchange=${this.refresh}></slot>`; }
  /** The items read the heading level from here. */
  private refresh = () => this.items.forEach((item) => item.requestUpdate());
  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has('headingLevel')) this.refresh();
    const open = this.items.find((item) => item.open);
    if (changed.has('single') && open) this.closeOthers(open);
  }
}

define('reply-accordion-item', ReplyAccordionItem);
define('reply-accordion', ReplyAccordion);

declare global {
  interface HTMLElementTagNameMap {
    'reply-accordion': ReplyAccordion;
    'reply-accordion-item': ReplyAccordionItem;
  }
}
