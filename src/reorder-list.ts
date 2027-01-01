import { LitElement, html, nothing, svg } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { itemStyles, listStyles } from './reorder-list.styles.js';

/** A person moved an item. `preventDefault()` leaves the elements where they are, for a framework that moves them itself. */
export type ReplyReorderEvent = CustomEvent<{
  item: ReplyReorderItem;
  /** Its place before, from 0. */
  from: number;
  /** Its place now, from 0. */
  to: number;
}>;

/**
 * An item in `<reply-reorder-list>`.
 * @slot - The content
 * @csspart row - The row
 * @csspart handle - What people drag
 */
export class ReplyReorderItem extends LitElement {
  static override styles = itemStyles;

  /** Shows the buttons to move it without dragging. @internal */
  @state() open = false;
  /** @internal */
  @state() first = false;
  /** @internal */
  @state() last = false;
  /** Its text, for screen readers. @internal */
  @state() text = '';
  /** What moves. The item itself keeps its place. @internal */
  @query('.row') row!: HTMLElement;

  protected override render() {
    const step = (by: number, name: string, path: string, off: boolean) => html`
      <button type="button" data-by=${by} aria-label="Move ${this.text} ${name}" aria-disabled=${off ? 'true' : nothing} @mousedown=${this.keepFocus}>
        <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path} />`}</svg>
      </button>`;
    return html`
      <div class="row" part="row">
        <button type="button" class="handle" part="handle" aria-label="Move ${this.text}" aria-expanded=${this.open} aria-describedby="hint">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5h12M6 14.5h12" /></svg>
        </button>
        <div class="content"><slot @slotchange=${this.read}></slot></div>
        <div class="steps" ?hidden=${!this.open}>
          ${step(-1, 'up', 'm7 14 5-5 5 5', this.first)}${step(1, 'down', 'm7 10 5 5 5-5', this.last)}
        </div>
      </div>
      <span class="hint" id="hint">Drag it, use the arrow keys, or press for buttons.</span>
    `;
  }

  protected override firstUpdated() {
    this.read(); // a page from a server has its content already
    new MutationObserver(this.read).observe(this, { subtree: true, childList: true, characterData: true });
  }

  /** @internal */
  read = () => { this.text = this.textContent?.replace(/\s+/g, ' ').trim() ?? ''; };
  /** Safari takes focus away when a button is clicked, which would hide the buttons. */
  private keepFocus(event: Event) { event.preventDefault(); }
}

/** The middle of an element from the top, which tilting does not change. */
const middle = (el: Element) => { const { top, bottom } = el.getBoundingClientRect(); return (top + bottom) / 2; };

interface Drag {
  item: ReplyReorderItem;
  pointer: number;
  /** Where the pointer and the list were at first, and where the pointer is. */
  startY: number;
  listY: number;
  y: number;
  /** Has it moved enough to be a drag and not a click? */
  moving: boolean;
  from: number;
  to: number;
  tops: number[];
  bottoms: number[];
}

/**
 * A list that people put in order by dragging, with the arrow keys, or with buttons.
 * @slot - A `<reply-reorder-item>` for each item
 * @csspart slot - Where the row will land
 * @cssprop [--reply-accent] - Where the row will land
 * @cssprop [--reply-surface] - The row people drag
 * @cssprop [--reply-focus] - The line around a button with keyboard focus
 * @fires {ReplyReorderEvent} reply-reorder - A person moved an item
 */
export class ReplyReorderList extends LitElement {
  static override styles = listStyles;

  /** Names the list for screen readers. */
  @property() label = '';

  @state() private said = '';
  private items: ReplyReorderItem[] = [];
  private drag?: Drag;
  private dragged = false; // so that letting go is not a click too
  private arrived?: () => void; // when a framework has moved the items
  @query('.slot') private slotted!: HTMLElement;

  protected override render() {
    return html`
      <div class="slot" part="slot" hidden></div>
      <div
        class="list"
        role="list"
        aria-label=${this.label || nothing}
        @pointerdown=${this.down}
        @pointermove=${this.move}
        @pointerup=${this.up}
        @pointercancel=${this.cancel}
        @click=${this.press}
        @keydown=${this.key}
        @focusout=${this.leave}
      ><slot @slotchange=${this.read}></slot></div>
      <span class="status" role="status">${this.said}</span>
    `;
  }

  protected override firstUpdated() { this.read(); } // a page from a server has its items already

  override disconnectedCallback() {
    super.disconnectedCallback();
    if (this.drag) this.stop();
  }

  private read = () => {
    // By tag and not by class, because another copy of the library may have defined them.
    this.items = [...this.children].filter((el) => el.localName === 'reply-reorder-item') as ReplyReorderItem[];
    this.items.forEach((item, i) => {
      item.role = 'listitem';
      item.first = i === 0;
      item.last = i === this.items.length - 1;
    });
    if (this.arrived) this.arrived();
    else if (this.drag?.moving) this.cancel(); // the page changed the list under the pointer
  };

  /** The item an event is on, and which of its buttons. */
  private at(event: Event) {
    const path = event.composedPath();
    const item = this.items.find((one) => path.includes(one));
    const button = path.find((one) => one instanceof HTMLButtonElement && one.getRootNode() === item?.shadowRoot);
    return { item, button: button as HTMLButtonElement | undefined, handle: button !== undefined && !(button as HTMLElement).dataset.by };
  }

  private down(event: PointerEvent) {
    const { item, button, handle } = this.at(event);
    if (!item || !button || !handle || event.button !== 0 || this.drag || this.arrived) return;
    button.setPointerCapture(event.pointerId);
    this.drag = { item, pointer: event.pointerId, startY: event.clientY, y: event.clientY, listY: 0, moving: false, from: 0, to: 0, tops: [], bottoms: [] };
  }

  private move(event: PointerEvent) {
    const { drag } = this;
    if (event.pointerId !== drag?.pointer) return;
    drag.y = event.clientY;
    if (!drag.moving && Math.abs(drag.y - drag.startY) > 4) this.lift(drag);
    if (drag.moving) this.follow(drag);
  }

  private lift(drag: Drag) {
    const { top } = this.getBoundingClientRect();
    const places = this.items.map((item) => item.getBoundingClientRect());
    drag.moving = true;
    drag.listY = top;
    drag.tops = places.map((place) => place.top - top);
    drag.bottoms = places.map((place) => place.bottom - top);
    drag.from = drag.to = this.items.indexOf(drag.item);
    for (const item of this.items) {
      item.open = false;
      item.row.dataset.state = item === drag.item ? 'lifted' : 'away';
    }
    this.slotted.style.setProperty('--height', `${drag.bottoms[drag.from] - drag.tops[drag.from]}px`);
    this.slotted.style.setProperty('--top', `${drag.tops[drag.from]}px`);
    this.slotted.hidden = false;
    window.addEventListener('keydown', this.escape, true);
    const scroll = () => {
      if (this.drag !== drag) return;
      this.scrollNear(drag);
      requestAnimationFrame(scroll);
    };
    scroll();
  }

  /** The row is under the pointer, and the others make room. */
  private follow(drag: Drag) {
    const { from, tops, bottoms, item } = drag;
    const wanted = drag.y - drag.startY - (this.getBoundingClientRect().top - drag.listY); // the list moves when the page scrolls
    const by = Math.min(bottoms.at(-1)! - bottoms[from], Math.max(tops[0] - tops[from], wanted));
    const passed = (i: number) => {
      const half = (tops[i] + bottoms[i]) / 2;
      return i < from ? tops[from] + by < half : i > from && bottoms[from] + by > half;
    };
    const others = this.items.map((_, i) => passed(i));
    drag.to = from + others.filter((is, i) => is && i > from).length - others.filter((is, i) => is && i < from).length;
    const up = from < tops.length - 1 ? tops[from] - tops[from + 1] : 0;
    const down = from > 0 ? bottoms[from] - bottoms[from - 1] : 0;
    this.items.forEach((other, i) => {
      other.row.style.translate = `0 ${other === item ? by : !others[i] ? 0 : i > from ? up : down}px`;
    });
    this.slotted.style.setProperty('--top', `${drag.to > from ? bottoms[drag.to] - bottoms[from] + tops[from] : tops[drag.to]}px`);
  }

  /** Near the top and bottom, what is around the list scrolls. */
  private scrollNear(drag: Drag) {
    let box: Element | null = this.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    const page = document.scrollingElement!;
    box ??= page;
    const { top, bottom } = box === page || box === document.body ? { top: 0, bottom: innerHeight } : box.getBoundingClientRect();
    const past = Math.min(0, drag.y - Math.max(0, top) - 48) + Math.max(0, drag.y - Math.min(innerHeight, bottom) + 48);
    if (!past) return;
    const before = box.scrollTop;
    box.scrollTop += Math.sign(past) * Math.min(14, Math.ceil(Math.abs(past) / 4));
    if (box.scrollTop !== before) this.follow(drag);
  }

  private up(event: PointerEvent) {
    const { drag } = this;
    if (event.pointerId !== drag?.pointer) return;
    if (!drag.moving) { this.drag = undefined; return; }
    this.stop();
    this.put(drag.item, drag.to);
  }

  private cancel = () => {
    if (!this.drag) return;
    const { moving } = this.drag;
    this.stop();
    if (moving) this.settle(this.places());
  };

  private stop() {
    if (this.drag?.moving) {
      this.dragged = true;
      setTimeout(() => { this.dragged = false; });
    }
    this.drag = undefined;
    this.slotted.hidden = true;
    window.removeEventListener('keydown', this.escape, true);
  }

  private escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation(); // or a dialog around the list would close
    this.cancel();
  };

  private press(event: Event) {
    const { item, button, handle } = this.at(event);
    if (!item || !button || this.dragged) return;
    if (!handle) {
      this.put(item, this.items.indexOf(item) + Number(button.dataset.by));
      return;
    }
    item.open = !item.open;
    button.focus(); // Safari does not do that itself
  }

  private key(event: KeyboardEvent) {
    const { item, button, handle } = this.at(event);
    if (!item || !button || this.drag?.moving || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape' && item.open) {
      item.open = false;
      item.shadowRoot!.querySelector<HTMLElement>('.handle')!.focus();
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const now = this.items.indexOf(item);
    const to = { ArrowUp: now - 1, ArrowDown: now + 1, Home: 0, End: this.items.length - 1 }[event.key];
    if (to === undefined || !handle) return;
    event.preventDefault(); // or the page would scroll
    this.put(item, to);
  }

  private leave(event: FocusEvent) {
    const { item } = this.at(event);
    if (item && !this.arrived) item.open = false;
  }

  /** Where each row is on the screen. */
  private places() { return new Map(this.items.map((item) => [item, middle(item.row)])); }

  private put(item: ReplyReorderItem, to: number) {
    const from = this.items.indexOf(item);
    if (this.arrived) return;
    const places = this.places();
    if (to === from || to < 0 || to >= this.items.length) { this.settle(places, item); return; }

    const { open } = item;
    const focused = item.shadowRoot!.activeElement as HTMLElement | null;
    const count = this.items.length;
    const event: ReplyReorderEvent = new CustomEvent('reply-reorder', { detail: { item, from, to }, bubbles: true, composed: true, cancelable: true });
    if (this.dispatchEvent(event)) {
      // The others move around it, because an element that moves loses focus.
      const between = this.items.slice(Math.min(from, to), Math.max(from, to) + 1).filter((one) => one !== item);
      if (to > from) item.before(...between); else item.after(...between);
      this.read();
      this.settle(places, item);
      this.say(item, to, count);
      return;
    }
    const wait = setTimeout(() => this.arrived?.(), 500); // the page did not move it after all
    this.arrived = () => {
      clearTimeout(wait);
      this.arrived = undefined;
      this.settle(places, item);
      const now = this.items.indexOf(item);
      if (now < 0) return;
      item.open = open;
      focused?.focus();
      if (now !== from) this.say(item, now, this.items.length);
    };
  }

  private say(item: ReplyReorderItem, to: number, count: number) {
    item.read();
    this.said = `${item.text}, ${to + 1} of ${count}`;
  }

  /** Every row slides from where it was to its place. */
  private settle(places: Map<ReplyReorderItem, number>, moved?: ReplyReorderItem) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const item of this.items) {
      const { row } = item;
      if (!row) continue; // new, and not there yet
      const lifted = item === moved || row.dataset.state === 'lifted';
      row.getAnimations().filter((one) => one.id === 'settle').forEach((one) => one.cancel());
      delete row.dataset.state;
      row.style.translate = '';
      const by = (places.get(item) ?? 0) - middle(item);
      if (still || !places.has(item) || Math.abs(by) < 0.5) continue;
      if (lifted) row.dataset.state = 'landing';
      row.animate([{ translate: `0 ${by}px` }, { translate: '0 0' }], { id: 'settle', duration: 320, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)' })
        .onfinish = () => { if (row.dataset.state === 'landing') delete row.dataset.state; };
    }
  }
}

// Unless another copy of the library on the page already did. The list comes last, because it reads the others.
if (!customElements.get('reply-reorder-item')) customElements.define('reply-reorder-item', ReplyReorderItem);
if (!customElements.get('reply-reorder-list')) customElements.define('reply-reorder-list', ReplyReorderList);

declare global {
  interface HTMLElementTagNameMap {
    'reply-reorder-item': ReplyReorderItem;
    'reply-reorder-list': ReplyReorderList;
  }
  interface HTMLElementEventMap { 'reply-reorder': ReplyReorderEvent }
}
