import { LitElement, css, html, nothing, unsafeCSS } from 'lit';
import { property, state } from 'lit/decorators.js';
import type { SegmentedControlInstance } from 'small-replies';
import { createSegmentedControl } from 'small-replies/interactions/segmented-control/segmented-control.js';
import baseCss from '../shared/base.css';
import segmentedCss from '../interactions/segmented-control/segmented-control.css';
import { Children } from './children.js';
import { define } from './define.js';
import { Enhancer } from './enhancer.js';

/**
 * One option in a <reply-segmented-control>, which draws the native radio for it.
 * @slot - The text, which names it
 */
export class ReplySegment extends LitElement {
  /** What the form sends. Its text by default. */
  @property() value?: string;
  /** Setting it chooses the option, without an event. */
  @property({ type: Boolean, reflect: true })
  get checked(): boolean { return this.isChecked; }
  set checked(checked: boolean) {
    this.isChecked = checked;
    if (checked) this.control?.pick(this);
  }
  private isChecked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  protected override render() { return html`<slot></slot>`; }
  private get control() { return this.parentElement instanceof ReplySegmentedControl ? this.parentElement : null; }

  override connectedCallback() {
    super.connectedCallback();
    if (this.checked) this.control?.pick(this);
  }
  protected override updated() { this.control?.requestUpdate(); }
}

/**
 * @slot - The <reply-segment> elements
 * @csspart list - The row of options
 * @csspart option - Each option
 * @csspart indicator - The highlight
 * @fires {Event} input - A person chose another option
 * @fires {Event} change - Right after input. Read `value`.
 */
export class ReplySegmentedControl extends LitElement {
  static formAssociated = true;

  static override styles = [
    unsafeCSS(baseCss),
    unsafeCSS(segmentedCss),
    css`
      :host { display: block; }
      :host([hidden]) { display: none; }
      /* From a server, before the script: as wide and high as the options will be */
      .reply-segmented-control__list > slot { display: flex; align-items: center; gap: 32px; min-height: 38px; padding: 0 16px; color: var(--reply-color-muted); font-weight: 500; }
    `,
  ];

  /** Shown above the options. It names the group. */
  @property() label = '';
  /** What the form calls it. */
  @property({ reflect: true }) name?: string;
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private fieldsetDisabled = false;
  private inside = new Children(this);
  private segments: ReplySegment[] = [];
  private atFirst?: string;
  private version = 0;
  private internals = this.attachInternals();
  private observer?: MutationObserver;
  private enhancer = new Enhancer<SegmentedControlInstance>(this, () => (
    this.segments.length ? createSegmentedControl(this.renderRoot.querySelector('fieldset')!) : undefined
  ), () => [this.version]);

  private get options() { return [...this.children].filter((el) => el instanceof ReplySegment); }
  private get radios() { return [...this.renderRoot.querySelectorAll('input')]; }
  private valueFor(segment?: ReplySegment) { return segment ? segment.value ?? segment.textContent!.trim() : ''; }

  get form(): HTMLFormElement | null { return this.internals.form; }
  /** The chosen value, or ''. Setting it sends no event. */
  get value(): string { return this.valueFor(this.options.find((one) => one.checked)); }
  set value(value: string) {
    this.options.forEach((one) => { one.checked = this.valueFor(one) === value; });
    this.requestUpdate();
  }

  /** For its options: only one is chosen. @internal */
  pick(segment: ReplySegment) { this.options.forEach((one) => { if (one !== segment) one.checked = false; }); }

  override focus(options?: FocusOptions) {
    const radios = this.radios.filter((radio) => !radio.disabled);
    (radios.find((radio) => radio.checked) ?? radios[0])?.focus(options);
  }

  override connectedCallback() {
    super.connectedCallback();
    this.observer = new MutationObserver(() => this.requestUpdate());
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.requestUpdate();
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    this.observer?.disconnect();
  }
  formDisabledCallback(disabled: boolean) { this.fieldsetDisabled = disabled; }
  formResetCallback() { this.value = this.atFirst ?? ''; }
  formStateRestoreCallback(value: string) { this.value = value; }

  protected override willUpdate() {
    const now = this.inside.known ? this.options : [];
    if (now.length === this.segments.length && now.every((one, i) => one === this.segments[i])) return;
    this.segments = now;
    const last = now.filter((one) => one.checked).at(-1);
    if (last) this.pick(last);
    now.forEach((one, i) => { one.slot = `segment-${i}`; }); // its place inside the label of its radio
    this.version += 1;
  }

  protected override render() {
    return html`
      <fieldset class="reply-segmented-control" ?disabled=${this.disabled || this.fieldsetDisabled} @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeyDown}>
        ${this.label ? html`<legend class="reply-label">${this.label}</legend>` : nothing}
        <div part="list" class="reply-segmented-control__list">
          ${this.segments.map((one, i) => html`
            <label part="option" class="reply-segmented-control__option">
              <input type="radio" name="segment" .value=${this.valueFor(one)} ?disabled=${one.disabled}>
              <span><slot name=${`segment-${i}`}></slot></span>
            </label>`)}
          ${this.inside.known ? nothing : html`<slot></slot>`}
          <span part="indicator" class="reply-segmented-control__indicator" aria-hidden="true"></span>
        </div>
      </fieldset>
    `;
  }

  protected override updated() {
    this.radios.forEach((radio, i) => { radio.checked = this.segments[i]!.checked; });
    if (!this.segments.length) return;
    const { value } = this;
    this.atFirst ??= value;
    this.internals.setFormValue(value || null);
    this.enhancer.api?.set(value); // moves the highlight
  }

  /** The native input event goes on to the page, so `value` has to be right by then. */
  private onInput() {
    this.radios.forEach((radio, i) => { this.segments[i]!.checked = radio.checked; });
    this.internals.setFormValue(this.value);
  }
  /** The native change event stays in the shadow DOM. */
  private onChange() { this.dispatchEvent(new Event('change', { bubbles: true })); }

  /** Enter in a native radio submits the form, through its submit button if it has one. */
  private onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || !this.form) return;
    const submit = [...this.form.elements].find((el) => (el as HTMLButtonElement).type === 'submit') as HTMLButtonElement | undefined;
    if (submit) submit.click();
    else this.form.requestSubmit();
  }
}

define('reply-segment', ReplySegment);
define('reply-segmented-control', ReplySegmentedControl);

declare global {
  interface HTMLElementTagNameMap {
    'reply-segmented-control': ReplySegmentedControl;
    'reply-segment': ReplySegment;
  }
}
