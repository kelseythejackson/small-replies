// Types for index.js. `npm run check:types` compares the names with the code and catalog.js.

/** Every create*() function returns at least this. */
export interface Instance {
  /** Removes the listeners and anything it added. */
  destroy(): void;
}

/** May return a promise. If it rejects, the interaction shows that it failed. */
type Work<Args extends unknown[]> = (...args: Args) => unknown;

interface ErrorOptions {
  /** Runs when the work fails, for your own logging. Logs to the console by default. */
  onError?: (error: unknown) => void;
  messages?: ErrorMessages;
}

export interface ErrorMessages {
  /** Shown and announced when the work fails. */
  error?: string;
}

/** The texts of every interaction. A single one takes its own in its `messages` option. */
export interface Messages {
  loadingButton?: LoadingButtonMessages;
  copyButton?: CopyButtonMessages;
  likeButton?: ErrorMessages;
  toggle?: ErrorMessages;
  validatedForm?: ErrorMessages;
  characterCounter?: CharacterCounterMessages;
  toast?: ToasterMessages;
  progressBar?: ProgressBarMessages;
  skeleton?: SkeletonMessages;
  pullToRefresh?: PullToRefreshMessages;
  animatedList?: AnimatedListMessages;
}
/**
 * Sets texts for the whole app, such as a translation. Call it once, before you set
 * anything up. Set a text to `undefined` to bring back the default.
 */
export function configure(options: { messages?: Messages }): void;

/**
 * Sets up every `[data-reply]` element inside `root` that is not set up yet.
 * Returns a function that removes everything it added.
 */
export function init(root?: ParentNode): () => void;

/* ---- Actions ---- */

export interface LoadingButtonMessages {
  loading?: string;
  success?: string;
  /** Also shown after the button. */
  error?: string;
}
export interface LoadingButtonOptions {
  /** Leave it out on the submit button of a validated form, where `onSubmit` does this. */
  action?: Work<[event?: Event]>;
  /** Runs when the action rejects, for your own logging. Logs to the console by default. */
  onError?: (error: unknown) => void;
  /** Set one to `''` to skip it. */
  messages?: LoadingButtonMessages;
  /** How long the label stays before the spinner appears, in ms. Default 150. */
  delay?: number;
  /** Shortest time the spinner shows once it has appeared, in ms. Default 400. */
  minDuration?: number;
  /** How long the result stays, in ms. Default 1600. */
  resetAfter?: number;
}
export interface LoadingButtonInstance extends Instance {
  /** Starts the action, as a click does. */
  run(event?: Event): Promise<void>;
  /** Shows loading until the promise settles. Resolve to `{ state, message }` to choose the result. */
  track(promise: Promise<unknown>): Promise<void>;
}
export function createLoadingButton(button: HTMLButtonElement, options?: LoadingButtonOptions): LoadingButtonInstance;

export interface CopyButtonMessages extends ErrorMessages {
  /** Announced. Set to `''` to skip it. */
  copied?: string;
}
export interface CopyButtonOptions {
  /** Defaults to `data-reply-copy`. */
  text?: string;
  /** How long "Copied" stays, in ms. Default 2000. */
  resetAfter?: number;
  messages?: CopyButtonMessages;
}
export interface CopyButtonInstance extends Instance {
  copy(): Promise<void>;
}
export function createCopyButton(button: HTMLButtonElement, options?: CopyButtonOptions): CopyButtonInstance;

export interface LikeButtonOptions extends ErrorOptions {
  /** Save here. If it rejects, the like rolls back. */
  onChange?: Work<[liked: boolean]>;
}
export function createLikeButton(button: HTMLButtonElement, options?: LikeButtonOptions): Instance;

export interface MenuOptions {
  onSelect?: (value: string, item: HTMLElement) => void;
  /** Which edge of the button the list lines up with. Default `start`. */
  align?: 'start' | 'end';
}
export interface MenuInstance extends Instance {
  /** `index` is the item that gets focus. Default 0. */
  open(index?: number): void;
  close(options?: { returnFocus?: boolean }): void;
}
export function createMenu(root: HTMLElement, options?: MenuOptions): MenuInstance;

/* ---- Inputs ---- */

export interface ToggleOptions extends ErrorOptions {
  /** Save here. If it rejects, the switch rolls back. */
  onChange?: Work<[checked: boolean]>;
}
export function createToggle(input: HTMLInputElement, options?: ToggleOptions): Instance;

export interface CheckboxGroupOptions {
  /** Receives the checked values. */
  onChange?: (values: string[]) => void;
}
export interface CheckboxGroupInstance extends Instance {
  /** Call it after you change the boxes from code. */
  sync(): void;
}
export function createCheckboxGroup(root: HTMLElement, options?: CheckboxGroupOptions): CheckboxGroupInstance;

/** Return a message when the value is invalid, or nothing when it is fine. */
export type Validator = (value: string, form: HTMLFormElement) => string | null | undefined | void;

/** What `onSubmit` may return or resolve to, to show the server's answer. */
export interface SubmitResult {
  /** Messages by input name. One that matches no field shows after the submit button. */
  errors?: Record<string, string | null | undefined>;
}
export interface ValidatedFormOptions extends ErrorOptions {
  /** Your own rules, by input name. They run after the browser's own rules pass. */
  validators?: Record<string, Validator>;
  /**
   * Runs instead of the normal submit when every field is valid. Return a promise to
   * show progress, and resolve to a `SubmitResult` to show server errors by their fields.
   */
  onSubmit?: Work<[data: FormData, form: HTMLFormElement]>;
}
export interface ValidatedFormInstance extends Instance {
  /** Checks every field and returns `true` when all are valid. */
  validate(): boolean;
}
export function createValidatedForm(form: HTMLFormElement, options?: ValidatedFormOptions): ValidatedFormInstance;

export interface CharacterCounterMessages {
  /** Describes the field to screen readers. */
  limit?: (max: number) => string;
  /** Shown. */
  left?: (count: number) => string;
  over?: (count: number) => string;
  /** Announced near the limit, so spell out what is counted. */
  spokenLeft?: (count: number) => string;
  spokenOver?: (count: number) => string;
}
export interface CharacterCounterOptions {
  /** Defaults to `data-reply-max`, then 140. */
  max?: number;
  /** Characters left when it starts to warn. Default 20. */
  warnAt?: number;
  messages?: CharacterCounterMessages;
}
export interface CharacterCounterInstance extends Instance {
  /** Call it after you change the text from code. */
  update(): void;
}
export function createCharacterCounter(root: HTMLElement, options?: CharacterCounterOptions): CharacterCounterInstance;

/* ---- Status ---- */

export interface ToastOptions {
  type?: 'info' | 'success' | 'error';
  /** In ms; 0 stays until dismissed. Errors and toasts with an action default to 0. */
  duration?: number;
  action?: { label: string; onClick: () => void };
  /**
   * Runs once, however the toast ends: its action, a dismissal, the timer, making room for
   * another toast, `destroy()`, or leaving the page. Save a change here that people can undo.
   */
  onEnd?: (result: { actionUsed: boolean }) => void;
}
export interface Toast extends ToastOptions {
  message: string;
}
export interface ToastHandle {
  dismiss(): void;
}
export interface ToasterMessages {
  /** Names the region for screen readers. Default "Notifications". */
  label?: string;
  /** Names the close button. */
  dismiss?: string;
}
export interface ToasterOptions {
  /** Default `document.body`. */
  container?: HTMLElement;
  /** The most toasts shown at once. Default 4. */
  max?: number;
  messages?: ToasterMessages;
}
export interface Toaster extends Instance {
  show(toast: Toast): ToastHandle;
  success(message: string, options?: Omit<ToastOptions, 'type'>): ToastHandle;
  error(message: string, options?: Omit<ToastOptions, 'type'>): ToastHandle;
}
export function createToaster(options?: ToasterOptions): Toaster;

export interface ProgressBarMessages {
  /** Announced at 100. Set to `''` to skip it. */
  complete?: string;
}
export interface ProgressBarOptions {
  /** 0 to 100, or `null` when unknown. */
  value?: number | null;
  messages?: ProgressBarMessages;
}
export interface ProgressBarInstance extends Instance {
  /** 0 to 100, or `null` when unknown. */
  set(value: number | null): void;
}
export function createProgressBar(root: HTMLElement, options?: ProgressBarOptions): ProgressBarInstance;

export interface SkeletonMessages {
  /** Announced when the content appears. Set to `''` to skip it. */
  loaded?: string;
}
export interface SkeletonOptions {
  /** Default true. */
  loading?: boolean;
  messages?: SkeletonMessages;
  /** How long to wait before the shapes appear, in ms. Default 200. */
  delay?: number;
  /** Shortest time the shapes show once they have appeared, in ms. Default 400. */
  minDuration?: number;
}
export interface SkeletonInstance extends Instance {
  /** Shows the content (`false`) or the placeholder (`true`). */
  setLoading(isLoading: boolean): void;
}
export function createSkeleton(root: HTMLElement, options?: SkeletonOptions): SkeletonInstance;

export interface PullToRefreshMessages {
  loading?: string;
  /** Also shown above the list for a second. */
  done?: string;
  /** Also shown after the list. */
  error?: string;
}
export interface PullToRefreshOptions {
  /** Resolve to `{ message }`, such as `3 new`, to show that instead of `messages.done`. */
  onRefresh?: Work<[]>;
  /** Runs when refreshing fails, for your own logging. Logs to the console by default. */
  onError?: (error: unknown) => void;
  /** How far the list must move, in px. Default 64; it never moves more than 120. */
  threshold?: number;
  /** Also lets people drag with a mouse. Default false. */
  mouse?: boolean;
  messages?: PullToRefreshMessages;
}
export interface PullToRefreshInstance extends Instance {
  /** Call it from a visible refresh button: the gesture alone is not accessible. */
  refresh(): Promise<void>;
}
export function createPullToRefresh(scroller: HTMLElement, options?: PullToRefreshOptions): PullToRefreshInstance;

/* ---- Reveal ---- */

export interface TabsOptions {
  /** `value` is the tab's `data-value`, or its text. In React, it is the item's `id`. */
  onChange?: (value: string, index: number) => void;
}
export interface TabsInstance extends Instance {
  /** Takes a value or a position. */
  select(tab: string | number, options?: { focus?: boolean }): void;
}
export function createTabs(root: HTMLElement, options?: TabsOptions): TabsInstance;

export interface AccordionOptions {
  /** Keeps at most one panel open. Defaults to `data-reply-single`. */
  single?: boolean;
  /** `value` is the trigger's `data-value`, or its text. In React, it is the item's `id`. */
  onChange?: (value: string, open: boolean, index: number) => void;
}
export interface AccordionInstance extends Instance {
  /** Takes a value or a position. Leave out `open` to switch the panel. */
  toggle(section: string | number, open?: boolean): void;
}
export function createAccordion(root: HTMLElement, options?: AccordionOptions): AccordionInstance;

export interface TooltipOptions {
  /** Defaults to `data-reply-text`. */
  text?: string;
  /** Default "top". */
  placement?: 'top' | 'bottom';
  /** Wait before showing on hover, in ms. Default 400. */
  delay?: number;
}
export interface TooltipInstance extends Instance {
  show(): void;
  hide(): void;
}
export function createTooltip(trigger: HTMLElement, options?: TooltipOptions): TooltipInstance;

export interface DialogOptions {
  /** Runs once it is gone. `value` is the value of the button that closed it, or `''`. */
  onClose?: (value: string) => void;
  /** Default true. Set it to false when people could lose what they typed. */
  closeOnBackdrop?: boolean;
}
export interface DialogInstance extends Instance {
  open(): void;
  /** Resolves when the dialog is gone and focus is back. */
  close(value?: string): Promise<void>;
}
export function createDialog(dialog: HTMLDialogElement, options?: DialogOptions): DialogInstance;

/* ---- Content changes ---- */

export interface AnimatedListMessages {
  /** Announced, unless `remove()` gets its own `message`. */
  removed?: string;
}
export interface RemoveOptions {
  /** Removes the item from the page. May return a promise. */
  mutate?: () => unknown;
  /** Announced. "Item removed" by default; set to `''` to skip it. */
  message?: string;
}
export interface AnimatedListInstance extends Instance {
  /** Runs `change`, which edits the list, and animates the difference. Waits if it returns a promise. */
  update(change: () => unknown): Promise<void> | void;
  /** Fades an item out while the gap closes, then removes it. */
  remove(item: HTMLElement, options?: RemoveOptions): Promise<void>;
}
export function createAnimatedList(list: HTMLElement): AnimatedListInstance;

export interface AnimatedNumberOptions {
  /** Defaults to `data-reply-value`, then 0. */
  value?: number;
  format?: (value: number) => string;
}
export interface AnimatedNumberInstance extends Instance {
  set(value: number): void;
}
export function createAnimatedNumber(root: HTMLElement, options?: AnimatedNumberOptions): AnimatedNumberInstance;

/* ---- Helpers ---- */

export type DurationName = 'instant' | 'fast' | 'base' | 'slow' | 'slower' | 'loop';
export type EasingName = 'out' | 'in' | 'in-out' | 'spring';

/** Tells screen readers something. */
export function announce(message: string, options?: { assertive?: boolean }): void;
/** True when the system, or `<html data-reply-motion>`, asks for reduced motion. */
export function prefersReducedMotion(): boolean;
/** A duration token in ms. Pass an element to read the tokens that apply there. */
export function duration(name: DurationName, element?: Element): number;
/** An easing token as a CSS string. Pass an element to read the tokens that apply there. */
export function easing(name: EasingName, element?: Element): string;
/** Animates with the tokens. With reduced motion, only opacity plays. */
export function animate(
  el: Element,
  keyframes: Keyframe[],
  options?: { duration?: DurationName; easing?: EasingName; fill?: FillMode; id?: string },
): Promise<void>;
