import { LitElement, html } from 'lit';
import { query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { styles } from './text-swap.styles.js';

interface Letter { text: string; style: Record<string, string> }

/** What sets it off, when the text is in one. */
const CONTROLS = 'a, button, summary, [role="button"], [role="link"], reply-complete-button';
/** Scripts whose letters can stand alone. In others, such as Arabic, they join, so that text stays still. */
const APART = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Armenian}\p{Script=Georgian}\p{Script=Hebrew}\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Common}\p{Script=Inherited}]*$/u;
/** Between one letter and the next, in ms. */
const GAP = 34;
/** The last letter starts at most this late, in ms, however long the text is. */
const LATEST = 400;

/** Whole characters, also those made of several, such as many emoji. Firefox before 125 cannot tell. */
const split = (text: string) => ('Segmenter' in Intl ? Array.from(new Intl.Segmenter().segment(text), (one) => one.segment) : [...text]);

/**
 * Text whose letters roll up one after another, each followed by its copy, when people point at the link or button it is in.
 * It only moves. What a press does is up to that link or button.
 * @slot - The text, without other elements
 * @csspart next - The letters that roll in
 */
export class ReplyTextSwap extends LitElement {
  static override styles = styles;

  /** Only there while they are needed. They lie exactly over the text, which keeps its place and is what screen readers read. */
  @state() private letters: Letter[] = [];
  @state() private swapped = false;
  @query('.letters') private box!: HTMLElement;
  private control?: Element;
  private over = false;
  private focused = false;
  private changes?: MutationObserver;

  override connectedCallback() {
    super.connectedCallback();
    this.control = this.closest(CONTROLS) ?? this;
    this.control.addEventListener('pointerenter', this.enter);
    this.control.addEventListener('pointerleave', this.leave);
    this.control.addEventListener('focusin', this.focusIn);
    this.control.addEventListener('focusout', this.focusOut);
    window.addEventListener('resize', this.drop);
    this.changes = new MutationObserver(this.drop);
    this.changes.observe(this, { characterData: true, childList: true, subtree: true });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.control?.removeEventListener('pointerenter', this.enter);
    this.control?.removeEventListener('pointerleave', this.leave);
    this.control?.removeEventListener('focusin', this.focusIn);
    this.control?.removeEventListener('focusout', this.focusOut);
    window.removeEventListener('resize', this.drop);
    this.changes?.disconnect();
    this.over = this.focused = false;
    this.drop();
  }

  protected override render() {
    return html`<span class=${classMap({ letters: true, swapped: this.swapped })} aria-hidden="true">${this.letters.map(({ text, style }) => html`<span class="letter" style=${styleMap(style)}><span class="now">${text}</span><span class="next" part="next">${text}</span></span>`)}</span><slot class=${classMap({ covered: this.letters.length > 0 })}></slot>`;
  }

  // A finger does not hover: the letters would stay swapped after a tap.
  private enter = (event: Event) => { this.over = (event as PointerEvent).pointerType !== 'touch'; void this.swap(); };
  private leave = () => { this.over = false; void this.swap(); };
  private focusIn = () => {
    const control = this.control!;
    this.focused = (control.shadowRoot?.activeElement ?? control).matches(':focus-visible');
    void this.swap();
  };
  private focusOut = () => { this.focused = false; void this.swap(); };

  /** The text or its place has changed, so the letters no longer fit it. The text shows by itself until the next time. */
  private drop = () => { this.letters = []; this.swapped = false; };

  private async swap() {
    const wanted = () => this.over || this.focused;
    if (wanted() && !this.letters.length) {
      if (this.control!.matches(':disabled') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.letters = this.measure();
      await this.updateComplete;
      this.box.getBoundingClientRect(); // so the browser knows where they start
    }
    if (!this.letters.length) return;
    this.swapped = wanted();
    await this.updateComplete;
    if (this.swapped) return;
    await Promise.allSettled(this.box.getAnimations({ subtree: true }).map((one) => one.finished));
    if (!this.swapped && !wanted()) this.letters = [];
  }

  /** Each letter, and where it is in the text. */
  private measure(): Letter[] {
    if (!APART.test(this.textContent ?? '')) return [];
    const origin = this.box.getBoundingClientRect();
    const capitalize = getComputedStyle(this).textTransform === 'capitalize'; // it would make each letter a capital
    const range = document.createRange();
    const found: Letter[] = [];
    const walker = document.createTreeWalker(this, NodeFilter.SHOW_TEXT);
    let inWord = false;
    while (walker.nextNode()) {
      let at = 0;
      for (const text of split((walker.currentNode as Text).data)) {
        range.setStart(walker.currentNode, at);
        range.setEnd(walker.currentNode, at += text.length);
        const { left, top, width, height } = range.getBoundingClientRect();
        const blank = !text.trim();
        if (!blank && width) {
          found.push({ text, style: {
            left: `${left - origin.left}px`, top: `${top - origin.top}px`, height: `${height}px`, 'line-height': `${height}px`,
            ...(capitalize && inWord && { 'text-transform': 'none' }),
          } });
        }
        inWord = !blank;
      }
    }
    const gap = Math.min(GAP, LATEST / Math.max(1, found.length - 1));
    found.forEach(({ style }, i) => { style['--delay'] = `${Math.round(i * gap)}ms`; });
    return found;
  }
}

// Unless another copy of the library on the page already did.
if (!customElements.get('reply-text-swap')) customElements.define('reply-text-swap', ReplyTextSwap);

declare global {
  interface HTMLElementTagNameMap { 'reply-text-swap': ReplyTextSwap }
}
