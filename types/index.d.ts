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
  passwordField?: PasswordFieldMessages;
  toast?: ToasterMessages;
  progressBar?: ProgressBarMessages;
  skeleton?: SkeletonMessages;
  pullToRefresh?: PullToRefreshMessages;
  animatedList?: AnimatedListMessages;
  autosaveStatus?: AutosaveStatusMessages;
  reorderableList?: ReorderableListMessages;
  fileUpload?: FileUploadMessages;
  notificationBadge?: NotificationBadgeMessages;
  connectionStatus?: ConnectionStatusMessages;
}
/**
 * Sets texts for the whole app, such as a translation. Call it once, before you set
 * anything up. Set a text to `undefined` to bring back the default.
 */
export function configure(options: { messages?: Messages }): void;

/**
 * Sets up every `[data-reply]` element inside `root` that is not set up yet.
 * Warns in the console about elements it cannot set up. Returns a function that removes
 * everything it added.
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
export interface LikeButtonInstance extends Instance {
  /** For a change from elsewhere. Does not call `onChange`. `count` includes the person's own like. */
  set(state: { liked?: boolean; count?: number }): void;
}
export function createLikeButton(button: HTMLButtonElement, options?: LikeButtonOptions): LikeButtonInstance;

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
export interface ToggleInstance extends Instance {
  /** For a change from elsewhere. Does not call `onChange`. */
  set(checked: boolean): void;
}
export function createToggle(input: HTMLInputElement, options?: ToggleOptions): ToggleInstance;

export interface CheckboxGroupOptions {
  /** Receives the checked values. */
  onChange?: (values: string[]) => void;
}
export interface CheckboxGroupInstance extends Instance {
  /** Call it after you change the boxes from code. */
  sync(): void;
}
export function createCheckboxGroup(root: HTMLElement, options?: CheckboxGroupOptions): CheckboxGroupInstance;

export interface SegmentedControlOptions {
  /** Receives the value of the chosen radio. */
  onChange?: (value: string) => void;
}
export interface SegmentedControlInstance extends Instance {
  /** For a change from code. Does not call `onChange`. */
  set(value: string): void;
}
export function createSegmentedControl(root: HTMLElement, options?: SegmentedControlOptions): SegmentedControlInstance;

export interface FileUploadMessages {
  /** Announced. */
  added?: (count: number) => string;
  /** Announced once, when nothing is uploading any more. */
  finished?: (count: number) => string;
  waiting?: string;
  done?: string;
  error?: string;
  wrongType?: string;
  /** `limit` is `maxSize` in words, such as `5 MB`. */
  tooLarge?: (limit: string) => string;
  cancel?: string;
  retry?: string;
  remove?: string;
}
export interface FileUploadTools {
  /** Aborts when people cancel. */
  signal: AbortSignal;
  /** 0 to 100. Until the first call, the bar shows that the progress is unknown. */
  onProgress(percent: number): void;
}
export interface UploadedFile<Result = any> {
  file: File;
  /** What `upload` resolved to. */
  result: Result;
}
export interface FileUploadOptions<Result = any> {
  /** Uploads one file. Reject when it fails. */
  upload: (file: File, tools: FileUploadTools) => Promise<Result>;
  /** Receives every file that is uploaded and still in the list. */
  onChange?: (files: UploadedFile<Result>[]) => void;
  /** Runs when an upload fails, for your own logging. Logs to the console by default. */
  onError?: (error: unknown, file: File) => void;
  /** In bytes. No limit by default. */
  maxSize?: number;
  /** How many upload at the same time. Default 3. */
  parallel?: number;
  messages?: FileUploadMessages;
}
export interface FileUploadInstance extends Instance {
  /** Adds files from elsewhere, such as a paste. */
  add(files: Iterable<File>): void;
  /** Also stops what is still uploading. */
  destroy(): void;
}
export function createFileUpload<Result = any>(root: HTMLElement, options: FileUploadOptions<Result>): FileUploadInstance;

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
  /** Characters left when the count starts to show. Default: a tenth of `max`, at least 5. */
  warnAt?: number;
  messages?: CharacterCounterMessages;
}
export interface CharacterCounterInstance extends Instance {
  /** Call it after you change the text from code. */
  update(): void;
}
export function createCharacterCounter(root: HTMLElement, options?: CharacterCounterOptions): CharacterCounterInstance;

export interface PasswordFieldMessages {
  /** The text of the button, and its longer name for screen readers. Start the name with the text. */
  show?: string;
  hide?: string;
  showLabel?: string;
  hideLabel?: string;
  /** Announced when the password is shown or hidden. */
  shown?: string;
  hidden?: string;
  /** Read after each requirement. */
  met?: string;
  unmet?: string;
  /** Announced after a pause in typing. */
  progress?: (met: number, total: number) => string;
  /** The message when people leave the field too early. */
  error?: string;
}
export interface PasswordFieldOptions {
  messages?: PasswordFieldMessages;
}
export interface PasswordFieldInstance extends Instance {
  /** Call it after you change the value from code. */
  update(): void;
}
export function createPasswordField(root: HTMLElement, options?: PasswordFieldOptions): PasswordFieldInstance;

/* ---- Status ---- */

export interface ToastOptions {
  /** `loading` shows a spinner. */
  type?: 'info' | 'success' | 'error' | 'loading';
  /** In ms; 0 stays until dismissed. Errors, loading and toasts with an action default to 0. */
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
  /** Changes the toast in place. Set `action: undefined` to take its button away. */
  update(changes: Partial<Omit<Toast, 'onEnd'>>): void;
}
export interface ToastPromiseOptions<Result = unknown> extends Pick<ToastOptions, 'action' | 'onEnd'> {
  loading: string;
  success: string | ((result: Result) => string);
  error: string | ((reason: any) => string);
  /** Runs when the promise rejects, for your own logging. Logs to the console by default. */
  onError?: (error: unknown) => void;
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
  /** One toast for a task: loading, then its result. A failure shows even if it was closed. */
  promise<Result>(work: Promise<Result>, options: ToastPromiseOptions<Result>): ToastHandle;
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

export interface NotificationBadgeMessages {
  /** Read as part of the button or link it is in. Default "3 new". */
  label?: (count: number) => string;
}
export interface NotificationBadgeOptions {
  /** Defaults to `data-reply-count`, then 0. At 0 the badge hides. */
  count?: number;
  /** Shows `99+` above this. Default 99. */
  max?: number;
  messages?: NotificationBadgeMessages;
}
export interface NotificationBadgeInstance extends Instance {
  set(count: number): void;
}
export function createNotificationBadge(root: HTMLElement, options?: NotificationBadgeOptions): NotificationBadgeInstance;

export interface ConnectionStatusMessages {
  offline?: string;
  online?: string;
}
export interface ConnectionStatusOptions {
  /** Defaults to what the browser says. */
  online?: boolean;
  /** How long it is offline before it says so, in ms. Default 1000. */
  delay?: number;
  /** How long the message stays once it is back, in ms. Default 2500. */
  backFor?: number;
  onChange?: (online: boolean) => void;
  messages?: ConnectionStatusMessages;
}
export interface ConnectionStatusInstance extends Instance {
  /** When your own requests know more than the browser. */
  set(online: boolean): void;
}
export function createConnectionStatus(root: HTMLElement, options?: ConnectionStatusOptions): ConnectionStatusInstance;

export interface AutosaveStatusMessages {
  saving?: string;
  saved?: string;
  /** Shown next to the retry button. */
  error?: string;
  /** The text of that button. */
  retry?: string;
}
export interface AutosaveStatusOptions<Value = any> {
  /** Gets the newest value. Return a promise that rejects when saving fails. */
  save: (value: Value) => unknown;
  /** Runs when saving fails, for your own logging. Logs to the console by default. */
  onError?: (error: unknown) => void;
  /** How long a pause in the changes has to be before it saves, in ms. Default 1000. */
  delay?: number;
  /** Let the browser ask before people leave with unsaved work. Default true. */
  warnOnLeave?: boolean;
  messages?: AutosaveStatusMessages;
}
export interface AutosaveStatusInstance<Value = any> extends Instance {
  /** Call it on every change, with everything that `save` needs. */
  change(value: Value): void;
  /** Saves now, without waiting for a pause. Resolves to whether everything is saved. */
  flush(): Promise<boolean>;
  /** Also saves a change that was still waiting. */
  destroy(): void;
}
export function createAutosaveStatus<Value = any>(root: HTMLElement, options: AutosaveStatusOptions<Value>): AutosaveStatusInstance<Value>;

export interface SkeletonMessages {
  /** Announced when the content appears. Set to `''` to skip it. */
  loaded?: string;
  /** Announced for these states. By default, the words on the page are. */
  empty?: string;
  error?: string;
}
export type SkeletonState = 'loading' | 'ready' | 'empty' | 'error';
export interface SkeletonOptions {
  /** Default true. */
  loading?: boolean;
  /** Instead of `loading`, when it can also be empty or fail. */
  state?: SkeletonState;
  messages?: SkeletonMessages;
  /** How long to wait before the shapes appear, in ms. Default 200. */
  delay?: number;
  /** Shortest time the shapes show once they have appeared, in ms. Default 400. */
  minDuration?: number;
}
export interface SkeletonInstance extends Instance {
  /** `empty` and `error` need their own part in the markup. */
  set(state: SkeletonState): void;
  /** Shows the content (`false`) or the placeholder (`true`). */
  setLoading(isLoading: boolean): void;
}
export function createSkeleton(root: HTMLElement, options?: SkeletonOptions): SkeletonInstance;

export interface PullToRefreshMessages {
  loading?: string;
  /** Also shown above the list for a moment. */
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
  /** Wait before showing on hover, in ms. Default 400. Right after another tooltip there is no wait. */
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
  /** Whether a press outside closes it. By default it does, unless the dialog contains fields. */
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

export interface ReorderableListMessages {
  /** Announced. `position` counts from 1. */
  moved?: (position: number, total: number) => string;
}
export interface ReorderableListOptions {
  /** Runs after a move. Positions count from 0. */
  onMove?: (from: number, to: number) => void;
  /** Changes the order on the page. By default it moves the element. May return a promise. */
  mutate?: (from: number, to: number, item: HTMLElement) => unknown;
  messages?: ReorderableListMessages;
}
export interface ReorderableListInstance extends Instance {
  /** Moves an item from code, and runs `onMove`. Positions count from 0. */
  move(from: number, to: number): Promise<void>;
}
export function createReorderableList(list: HTMLElement, options?: ReorderableListOptions): ReorderableListInstance;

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
