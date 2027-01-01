import { LitElement, type PropertyValues, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import type { ReplyActionEvent } from './complete-button.js';
import { styles } from './dropzone.styles.js';

/** It shows that it runs at least this long, in ms, so a quick upload does not flicker. */
const SHORTEST = 600;

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false;

/**
 * A place to drop or choose a file. Its corners close around the file, and it fills up while the file uploads.
 * Works in a `<form>`, which then sends the file.
 * @slot - A hint, such as which files it takes
 * @csspart zone - All of it
 * @csspart frame - The corners, and the line around a file
 * @csspart problem - Why it did not take a file
 * @cssprop [--reply-accent] - The frame and the fill with a file over it, and while it uploads
 * @cssprop [--reply-success] - The frame and the fill when it is uploaded
 * @cssprop [--reply-danger] - The frame and the message when something went wrong
 * @cssprop [--reply-focus] - The line around a button with keyboard focus
 * @fires {ReplyActionEvent} reply-action - A person added a file, which is in `file`, or tries again
 */
export class ReplyDropzone extends LitElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static override styles = styles;

  /** What people see in it. */
  @property() label = 'Drop a file here, or choose one';
  /** Its name in the form. */
  @property({ reflect: true }) name = '';
  /** Which files it takes, as in `<input type="file">`: `image/*,.pdf`. */
  @property() accept = '';
  /** The biggest file it takes, in MB. */
  @property({ type: Number, attribute: 'max-size' }) maxSize?: number;
  /** People cannot use it. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** The file in it. Set it to `undefined` to empty it. */
  @property({ attribute: false }) file?: File;
  /** How much is uploaded, from 0 to 100. Without it, the zone pulses. */
  @property({ attribute: false }) progress?: number;

  @state() private phase: 'empty' | 'idle' | 'uploading' | 'success' | 'error' = 'empty';
  @state() private over = false;
  @state() private problem = '';
  @state() private off = false; // by a <fieldset disabled>
  private running?: AbortController;
  private internals = this.attachInternals();
  @query('.zone') private zone!: HTMLElement;
  @query('input') private input!: HTMLInputElement;

  protected override willUpdate(changed: PropertyValues) {
    if (!changed.has('file') || this.phase === (this.file ? 'idle' : 'empty') && !this.running) return;
    this.running?.abort();
    this.running = undefined;
    this.phase = this.file ? 'idle' : 'empty';
  }

  protected override render() {
    const { file, phase, problem, progress } = this;
    const done = phase === 'success' ? 1 : Math.min(100, Math.max(0, progress ?? 100)) / 100;
    return html`
      <div
        class="zone ${this.over ? 'over' : ''}"
        part="zone"
        data-state=${phase}
        style="--done: ${done}"
        @dragenter=${this.enter}
        @dragover=${this.enter}
        @dragleave=${this.leave}
        @drop=${this.drop}
      >
        <div class="fill ${progress === undefined ? 'unknown' : ''}"></div>
        <div class="frame" part="frame"></div>
        ${file ? this.about(file) : html`
          <button type="button" class="choose" aria-labelledby="label" aria-describedby="hint problem" ?disabled=${this.disabled || this.off} @click=${this.choose}></button>
          <div class="invite">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path class="arrow" d="M12 4v10m-4-4 4 4 4-4" /><path d="M5 19h14" /></svg>
            <span class="label" id="label">${this.label}</span>
            <span class="hint" id="hint" ?hidden=${problem !== ''}><slot></slot></span>
            <p class="problem" id="problem" part="problem" role="alert">${problem || nothing}</p>
          </div>`}
      </div>
      <input type="file" hidden accept=${this.accept || nothing} @change=${this.chosen}>
      <span class="status" role="status">${file && phase === 'uploading' ? `Uploading ${file.name}` : file && phase === 'success' ? `${file.name} is uploaded` : file ? `${file.name} is added` : nothing}</span>
    `;
  }

  private about(file: File) {
    const { phase, problem, progress } = this;
    const cut = Math.max(0, file.name.length - 8); // the end of the name stays, because it says what the file is
    const uploading = phase === 'uploading';
    const known = uploading && progress !== undefined;
    return html`<div class="file">
      ${phase === 'success'
        ? html`<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5" /></svg>`
        : html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5zv5h5" /></svg>`}
      <div class="about">
        <div class="name"><span class="start">${file.name.slice(0, cut)}</span><span>${file.name.slice(cut)}</span></div>
        <div
          class="detail"
          role=${uploading ? 'progressbar' : nothing}
          aria-label=${uploading ? `Uploading ${file.name}` : nothing}
          aria-valuenow=${known ? Math.round(progress) : nothing}
        >${size(file.size)}${known ? `, ${Math.round(progress)}%` : uploading ? ', uploading' : phase === 'success' ? ', uploaded' : ''}</div>
        <p class="problem" part="problem" role="alert">${problem || (phase === 'error' ? 'That didn’t upload.' : nothing)}</p>
      </div>
      ${phase === 'error' ? html`<button type="button" @click=${this.again}>Try again</button>` : nothing}
      <button type="button" class="empty" aria-label="${uploading ? 'Stop uploading' : 'Remove'} ${file.name}" ?hidden=${this.disabled || this.off} @click=${this.empty}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg>
      </button>
    </div>`;
  }

  protected override updated(changed: PropertyValues) {
    if (changed.has('file')) this.internals.setFormValue(this.file ?? null);
  }

  override connectedCallback() {
    super.connectedCallback();
    window.addEventListener('dragover', this.miss);
    window.addEventListener('drop', this.miss);
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('dragover', this.miss);
    window.removeEventListener('drop', this.miss);
  }

  /** A file dropped next to it would replace the page. */
  private miss = (event: DragEvent) => {
    const [target] = event.composedPath();
    if (event.defaultPrevented || !hasFiles(event) || (target instanceof HTMLInputElement && target.type === 'file')) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
  };

  private get busy() { return this.disabled || this.off || this.phase === 'uploading'; }

  private enter(event: DragEvent) {
    if (this.busy || !hasFiles(event)) return;
    event.preventDefault(); // or it could not be dropped
    event.dataTransfer!.dropEffect = 'copy';
    this.over = true;
  }

  private leave({ relatedTarget }: DragEvent) {
    if (!(relatedTarget instanceof Node && this.zone.contains(relatedTarget))) this.over = false; // and not from one part to another
  }

  private drop(event: DragEvent) {
    this.over = false;
    if (this.busy || !hasFiles(event)) return;
    event.preventDefault();
    this.take([...event.dataTransfer!.files]);
  }

  private choose() { this.input.click(); }
  private chosen() {
    const files = [...this.input.files ?? []];
    this.input.value = ''; // so the same file can be chosen again
    this.take(files);
  }

  private take(files: File[]) {
    const [file] = files;
    if (!file) return;
    const problem = files.length > 1 ? 'Add one file at a time.'
      : !this.takes(file) ? 'That type of file doesn’t work here.'
      : this.maxSize && file.size > this.maxSize * 1024 * 1024 ? `That file is too big. The limit is ${this.maxSize} MB.`
      : '';
    this.problem = problem;
    if (problem) return; // and the file that was there stays
    void this.swap(() => { this.file = file; }).then(() => { if (this.file === file) void this.upload(); });
  }

  /** Browsers check this only for files that people choose, and not always. */
  private takes({ name, type }: File) {
    const wanted = this.accept.toLowerCase().split(',').map((one) => one.trim()).filter(Boolean);
    return !wanted.length || wanted.some((one) => (one.startsWith('.') ? name.toLowerCase().endsWith(one)
      : one.endsWith('/*') ? type.startsWith(one.slice(0, -1)) : type === one));
  }

  private async upload() {
    const running = new AbortController();
    const work: Promise<unknown>[] = [];
    this.running = running;
    this.progress = undefined;
    const event: ReplyActionEvent = new CustomEvent('reply-action', {
      detail: { waitUntil: (promise) => { work.push(promise); }, signal: running.signal }, bubbles: true, composed: true,
    });
    this.dispatchEvent(event);
    if (!work.length) { this.running = undefined; return; } // a form sends it later

    this.phase = 'uploading';
    let failed: { error: unknown } | undefined;
    await Promise.all([...work, new Promise((resolve) => { setTimeout(resolve, SHORTEST); })]).catch((error: unknown) => { failed = { error }; });
    if (running.signal.aborted) return;
    this.running = undefined;
    if (failed) console.warn(failed.error);
    this.phase = failed ? 'error' : 'success';
  }

  private again() { this.problem = ''; void this.swap(() => this.upload()); }
  private empty() { this.problem = ''; void this.swap(() => { this.file = undefined; }); }

  /** The button people used can go away. Then focus goes to the one that is there. */
  private async swap(change: () => unknown) {
    const focused = this.shadowRoot!.activeElement;
    void change();
    await this.updateComplete;
    if (focused && !focused.isConnected) this.shadowRoot!.querySelector<HTMLElement>('.choose, .empty')?.focus();
  }

  /** For the form. @internal */
  formResetCallback() { this.file = undefined; this.problem = ''; }
  /** For the form. @internal */
  formDisabledCallback(disabled: boolean) { this.off = disabled; }
}

// Unless another copy of the library on the page already did.
if (!customElements.get('reply-dropzone')) customElements.define('reply-dropzone', ReplyDropzone);

declare global {
  interface HTMLElementTagNameMap { 'reply-dropzone': ReplyDropzone }
}
