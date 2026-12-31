import { LitElement, css, html, nothing, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import type { TabsInstance } from 'small-replies';
import { createTabs } from 'small-replies/interactions/tabs/tabs.js';
import tabsCss from '../interactions/tabs/tabs.css';
import { Children } from './children.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';
import { send } from './events.js';

/** `value` is the tab's text, or its data-value. */
export type ReplyTabSelectEvent = CustomEvent<{ tab: ReplyTab; index: number; value: string }>;

/**
 * A tab in <reply-tabs>. Give it slot="tab".
 * @slot - The text, which names it
 * @slot start - An icon before the text. Give it aria-hidden="true".
 * @slot end - Something after the text, such as a count
 */
export class ReplyTab extends LitElement {
  static override styles = [
    unsafeCSS(tabsCss),
    css`
      :host { display: inline-flex; align-items: center; gap: 8px; box-sizing: border-box; white-space: nowrap; }
      :host([hidden]) { display: none; }
    `,
  ];

  /** Setting it chooses the tab, without an event. */
  @property({ type: Boolean, reflect: true })
  get selected(): boolean { return this.isSelected; }
  set selected(selected: boolean) {
    this.isSelected = selected;
    if (selected && this.parentElement instanceof ReplyTabs) this.parentElement.pick(this);
  }
  private isSelected = false;
  /** Names a tab that shows only an icon. */
  @property() label = '';

  protected override render() { return html`<slot name="start"></slot><span><slot></slot></span><slot name="end"></slot>`; }

  protected override updated(changed: Map<PropertyKey, unknown>) {
    if (changed.has('label') && (this.label || changed.get('label'))) {
      if (this.label) this.setAttribute('aria-label', this.label);
      else this.removeAttribute('aria-label');
    }
  }
}

/** What a tab shows. The first panel belongs to the first tab, and so on. */
export class ReplyTabPanel extends LitElement {
  static override styles = [
    unsafeCSS(tabsCss),
    css`
      :host { display: block; }
      :host([hidden]) { display: none; }
      :host(:focus-visible) { outline: 2px solid var(--reply-color-focus); outline-offset: 2px; }
    `,
  ];
  protected override render() { return html`<slot></slot>`; }
}

/**
 * @slot tab - The <reply-tab> elements
 * @slot - A <reply-tab-panel> for each, in the same order
 * @csspart list - The row of tabs
 * @csspart indicator - The line under the chosen one
 * @fires {ReplyTabSelectEvent} reply-select - A person chose another tab
 */
export class ReplyTabs extends LitElement {
  static override styles = [
    unsafeCSS(tabsCss),
    css`
      :host { display: block; }
      :host([hidden]) { display: none; }
    `,
  ];

  /** Names the row of tabs for screen readers. */
  @property() label = '';

  private tabs: ReplyTab[] = [];
  private parts: Element[] = [];
  private version = 0;
  private inside = new Children(this);
  private enhancer = new Enhancer<TabsInstance>(this, () => this.start(), () => [this.version]);

  /** Position of the chosen tab, or -1. */
  get selectedIndex(): number { return this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'); }

  /** Chooses a tab without an event. For the tabs themselves: set `selected` on one. @internal */
  pick(tab: ReplyTab) {
    if (tab.getAttribute('aria-selected') === 'true') return;
    const index = this.tabs.indexOf(tab);
    if (this.enhancer.api && index >= 0) {
      this.enhancer.api.select(index); // tells onChange, which sees it is chosen already
      this.mark();
    } else { // start() reads `selected`
      this.tabs.forEach((one) => { if (one !== tab) one.selected = false; });
    }
  }
  private mark() {
    const index = this.selectedIndex;
    this.tabs.forEach((tab, i) => { tab.selected = i === index; });
  }

  private start() {
    const problem = (createTabs as unknown as { problem(root: Element): string | undefined }).problem(this);
    if (problem) {
      // While the page or a framework is still adding them, that is fine.
      if (this.parts.length && document.readyState !== 'loading') console.warn(problem);
      return undefined;
    }
    const last = this.tabs.filter((tab) => tab.selected).at(-1);
    this.tabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab === last)));
    const api = createTabs(this, {
      onChange: (value, index) => {
        const tab = this.tabs[index]!;
        if (tab.selected) return; // from code
        this.mark();
        send(this, 'reply-select', { tab, index, value });
      },
    });
    this.mark();
    return api;
  }

  /** Tabs and panels may come and go. The chosen one stays. */
  protected override willUpdate() {
    const parts = this.inside.all.filter((el) => el instanceof ReplyTab || el instanceof ReplyTabPanel);
    if (parts.length === this.parts.length && parts.every((part, i) => part === this.parts[i])) return;
    this.parts = parts;
    this.tabs = parts.filter((part) => part instanceof ReplyTab);
    this.version += 1;
  }
  private changed = () => this.requestUpdate();

  protected override render() {
    return html`
      <div part="list" class="reply-tabs__list" aria-label=${this.label || nothing}>
        <slot name="tab" @slotchange=${this.changed}></slot>
        <span part="indicator" class="reply-tabs__indicator" aria-hidden="true"></span>
      </div>
      <slot @slotchange=${this.changed}></slot>
    `;
  }
}

define('reply-tab', ReplyTab);
define('reply-tab-panel', ReplyTabPanel);
define('reply-tabs', ReplyTabs);

declare global {
  interface HTMLElementTagNameMap {
    'reply-tabs': ReplyTabs;
    'reply-tab': ReplyTab;
    'reply-tab-panel': ReplyTabPanel;
  }
}
