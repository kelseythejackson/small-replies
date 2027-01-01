import { LitElement, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { groupStyles, panelStyles, tabStyles } from './tab-group.styles.js';

let count = 0;

/**
 * A tab in `<reply-tab-group>`.
 * @slot - Its text. An icon or a count can go beside it.
 * @csspart text - What is around the text
 */
export class ReplyTab extends LitElement {
  static override styles = tabStyles;

  /** The `name` of the panel it shows. */
  @property({ reflect: true }) panel = '';
  /** People cannot choose it. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  protected override render() { return html`<span class="text" part="text"><slot></slot></span>`; }
}

/**
 * What a tab in `<reply-tab-group>` shows.
 * @slot - The content
 */
export class ReplyTabPanel extends LitElement {
  static override styles = panelStyles;

  /** The tab with this name in `panel` shows it. */
  @property({ reflect: true }) name = '';
  /** Whether it shows. Set it on the one to start with, or later to change to it. Without it, the first tab starts. */
  @property({ type: Boolean, reflect: true }) active = false;

  protected override render() { return html`<slot></slot>`; }
}

/**
 * Tabs with a line that stretches as it slides to the chosen one.
 * @slot - A `<reply-tab>` for each tab, and a `<reply-tab-panel>` for what it shows
 * @csspart list - The row of tabs
 * @csspart line - The line under the chosen tab
 * @cssprop [--reply-accent] - The line
 * @cssprop [--reply-focus] - The line around a tab with keyboard focus
 */
export class ReplyTabGroup extends LitElement {
  static override styles = groupStyles;

  /** Names the row of tabs for screen readers. */
  @property() label = '';

  @state() private chosen?: ReplyTab;
  /** Where the line went last, or nothing when it has to jump. */
  @state() private to?: 'left' | 'right';
  private tabs: ReplyTab[] = [];
  private panels: ReplyTabPanel[] = [];
  private sizes?: ResizeObserver;
  @query('.list') private list!: HTMLElement;
  @query('.line') private line!: HTMLElement;

  /** Tabs and panels can come, go and change. The chosen tab stays if it can. */
  private read = () => {
    const before = this.tabs;
    // By tag and not by class, because another copy of the library may have defined them.
    const all = <T extends Element>(tag: string) => [...this.children].filter((el) => el.localName === tag) as T[];
    this.tabs = all<ReplyTab>('reply-tab');
    this.panels = all<ReplyTabPanel>('reply-tab-panel');
    for (const tab of this.tabs) tab.slot = 'tabs';

    if (this.tabs.length !== before.length || this.tabs.some((tab, i) => tab !== before[i])) {
      // Fonts, the page and other text change the width of tabs. Then the line jumps along.
      this.sizes?.disconnect();
      for (const el of [this.list, ...this.tabs]) this.sizes?.observe(el);
    }

    const free = (tab?: ReplyTab) => tab !== undefined && !tab.disabled && this.tabs.includes(tab);
    const asked = this.panels.filter((panel) => panel.active && panel.name !== this.chosen?.panel).at(-1);
    const wanted = asked && this.tabs.find((tab) => tab.panel === asked.name);
    const near = this.tabs.slice(this.chosen ? Math.max(0, before.indexOf(this.chosen)) : 0);
    this.choose([wanted, this.chosen, ...near, ...[...this.tabs].reverse()].find(free), this.chosen !== undefined && free(wanted));
  };

  private choose(tab: ReplyTab | undefined, slide: boolean) {
    const changed = tab !== this.chosen;
    if (changed) {
      const forward = !!tab && !!this.chosen && tab.getBoundingClientRect().left > this.chosen.getBoundingClientRect().left;
      this.to = slide ? (forward ? 'right' : 'left') : undefined;
      this.chosen = tab;
    }
    for (const panel of this.panels) panel.active = !!tab && panel.name === tab.panel;
    this.describe();
    if (changed && this.to && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.panels.find((panel) => panel.active)?.animate(
        [{ opacity: 0, translate: `${this.to === 'right' ? 14 : -14}px 0` }, { opacity: 1, translate: '0 0' }],
        { duration: 400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
    }
  }

  /** What screen readers and the keyboard need. */
  private describe() {
    for (const panel of this.panels) {
      const tab = this.tabs.find((one) => one.panel === panel.name);
      panel.id ||= `reply-tab-panel-${++count}`;
      panel.role = 'tabpanel';
      panel.tabIndex = 0;
      if (tab) panel.setAttribute('aria-labelledby', tab.id ||= `reply-tab-${++count}`);
    }
    for (const tab of this.tabs) {
      const panel = this.panels.find((one) => one.name === tab.panel);
      tab.role = 'tab';
      tab.tabIndex = tab === this.chosen ? 0 : -1;
      tab.setAttribute('aria-selected', String(tab === this.chosen));
      if (tab.disabled) tab.setAttribute('aria-disabled', 'true'); else tab.removeAttribute('aria-disabled');
      if (panel) tab.setAttribute('aria-controls', panel.id); else tab.removeAttribute('aria-controls');
    }
  }

  protected override render() {
    return html`
      <div class="scroll">
        <div class="list" part="list" role="tablist" aria-label=${this.label || nothing} @click=${this.pick} @keydown=${this.press}>
          <slot name="tabs" @slotchange=${this.read}></slot>
          <div class="line" part="line" role="presentation" data-to=${this.to ?? nothing} ?hidden=${!this.chosen}></div>
        </div>
      </div>
      <slot @slotchange=${this.read}></slot>
    `;
  }

  protected override firstUpdated() {
    this.sizes = new ResizeObserver(() => { this.to = undefined; this.place(); });
    this.read();
    new MutationObserver(this.read).observe(this, { subtree: true, attributeFilter: ['panel', 'name', 'active', 'disabled'] });
  }

  protected override updated() { this.place(); }

  /** Puts the line right under the text of the chosen tab. */
  private place() {
    if (!this.chosen) return;
    const text = (this.chosen.shadowRoot?.querySelector('.text') ?? this.chosen).getBoundingClientRect();
    const list = this.list.getBoundingClientRect();
    this.line.style.setProperty('--left', `${text.left - list.left}px`);
    this.line.style.setProperty('--right', `${list.right - text.right}px`);
  }

  /** The tab an event is on, if it is one of this group. */
  private tabOf(event: Event) {
    return this.tabs.find((tab) => event.composedPath().includes(tab));
  }

  private pick(event: Event) {
    const tab = this.tabOf(event);
    if (!tab || tab.disabled) return;
    this.choose(tab, true);
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  private press(event: KeyboardEvent) {
    const tab = this.tabOf(event);
    if (!tab || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const tabs = this.tabs.filter((one) => !one.disabled);
    const at = tabs.indexOf(tab);
    const forward = getComputedStyle(this).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    const next = {
      [forward]: tabs[at + 1] ?? tabs[0], [back]: tabs.at(at - 1), Home: tabs[0], End: tabs.at(-1), Enter: tab, ' ': tab,
    }[event.key];
    if (!next || next.disabled) return;
    event.preventDefault(); // or the page would scroll
    this.choose(next, true);
    next.focus();
  }
}

// Unless another copy of the library on the page already did. The group comes last, because it reads the others.
if (!customElements.get('reply-tab')) customElements.define('reply-tab', ReplyTab);
if (!customElements.get('reply-tab-panel')) customElements.define('reply-tab-panel', ReplyTabPanel);
if (!customElements.get('reply-tab-group')) customElements.define('reply-tab-group', ReplyTabGroup);

declare global {
  interface HTMLElementTagNameMap {
    'reply-tab': ReplyTab;
    'reply-tab-panel': ReplyTabPanel;
    'reply-tab-group': ReplyTabGroup;
  }
}
