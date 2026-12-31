// Types for the React components. `npm run check:types` compares the names with the code and catalog.js.
import type {
  ComponentPropsWithoutRef, ElementType, ForwardRefExoticComponent, ReactElement, ReactNode, Ref, RefAttributes, RefObject,
} from 'react';
import type {
  AccordionOptions, AnimatedNumberOptions, AutosaveStatusOptions, CharacterCounterOptions, CheckboxGroupOptions, ConnectionStatusOptions, CopyButtonOptions, DialogOptions, FileUploadOptions, LikeButtonOptions,
  LoadingButtonOptions, MenuOptions, NotificationBadgeOptions, PasswordFieldOptions, ProgressBarOptions, PullToRefreshOptions, RemoveOptions, ReorderableListMessages, SegmentedControlOptions, SkeletonOptions, TabsOptions,
  Toast, ToasterOptions, ToastHandle, ToastOptions, ToastPromiseOptions, ToggleOptions, TooltipOptions, ValidatedFormOptions,
} from './index.js';

/** Our own props, then everything the element accepts. */
type Props<El extends ElementType, Own> = Own & Omit<ComponentPropsWithoutRef<El>, keyof Own>;
/** The same, for components that fill the element themselves. */
type Filled<El extends ElementType, Own> = Own & Omit<ComponentPropsWithoutRef<El>, keyof Own | 'children' | 'dangerouslySetInnerHTML'>;
type Component<P, El> = ForwardRefExoticComponent<P & RefAttributes<El>>;

export type ButtonProps = Props<'button', {
  /** The secondary style. */
  quiet?: boolean;
  /** For actions that delete or cannot be undone. Works with `quiet` too. */
  danger?: boolean;
}>;
export const Button: Component<ButtonProps, HTMLButtonElement>;

export type LoadingButtonProps = Props<'button', LoadingButtonOptions & { children?: ReactNode }>;
/** In a `ValidatedForm`, use `type="submit"` and no `action`. */
export const LoadingButton: Component<LoadingButtonProps, HTMLButtonElement>;

export type CopyButtonProps = Filled<'button', CopyButtonOptions & { label?: ReactNode; copiedLabel?: ReactNode }>;
export const CopyButton: Component<CopyButtonProps, HTMLButtonElement>;

export type LikeButtonProps = Filled<'button', LikeButtonOptions & {
  /** Includes the person's own like. The button follows when it changes. */
  count?: number;
  defaultLiked?: boolean;
  label?: ReactNode;
}>;
/** Keeps its own state, so it can roll back when saving fails. */
export const LikeButton: Component<LikeButtonProps, HTMLButtonElement>;

export interface MenuItem { value: string; label: ReactNode; disabled?: boolean }
export type MenuProps = Filled<'div', MenuOptions & { label: ReactNode; items: readonly MenuItem[] }>;
export const Menu: Component<MenuProps, HTMLDivElement>;

export type ToggleProps = Omit<Props<'input', ToggleOptions & { children?: ReactNode; defaultChecked?: boolean }>, 'checked' | 'type'>;
/** Keeps its own state, so it can roll back when saving fails. */
export const Toggle: Component<ToggleProps, HTMLInputElement>;

export type CheckboxProps = Omit<Props<'input', { children?: ReactNode }>, 'type'>;
export const Checkbox: Component<CheckboxProps, HTMLInputElement>;

export interface CheckboxOption { value: string; label: ReactNode }
export interface CheckboxGroupProps extends CheckboxGroupOptions {
  legend: ReactNode;
  options: readonly CheckboxOption[];
  name?: string;
  /** The label of the "select all" box. */
  allLabel?: ReactNode;
  defaultValue?: readonly string[];
}
export const CheckboxGroup: Component<CheckboxGroupProps, HTMLFieldSetElement>;

export type FileUploadProps<Result = any> = Filled<'div', FileUploadOptions<Result> & {
  /** As on a file input. */
  accept?: string;
  /** Default true. With `false`, a new file replaces the old one. */
  multiple?: boolean;
  disabled?: boolean;
  /** A line below the text, such as the types and size you accept. */
  hint?: ReactNode;
  /** The text of the drop area. */
  children: ReactNode;
}>;
export const FileUpload: Component<FileUploadProps, HTMLDivElement>;

export interface RadioOption { value: string; label: ReactNode; disabled?: boolean }
export type RadioGroupProps = Filled<'fieldset', {
  legend: ReactNode;
  options: readonly RadioOption[];
  /** Form field name. */
  name?: string;
  defaultValue?: string;
  /** Receives the chosen value. */
  onChange?: (value: string) => void;
}>;
export const RadioGroup: Component<RadioGroupProps, HTMLFieldSetElement>;

export type SegmentedControlProps = Filled<'fieldset', SegmentedControlOptions & {
  legend: ReactNode;
  options: readonly RadioOption[];
  /** Form field name. */
  name?: string;
  /** Default: the first option. */
  defaultValue?: string;
}>;
export const SegmentedControl: Component<SegmentedControlProps, HTMLFieldSetElement>;

export type NotificationBadgeProps = Filled<'span', NotificationBadgeOptions & { count: number }>;
/** Put it inside a button or link, so its text becomes part of that name. */
export const NotificationBadge: Component<NotificationBadgeProps, HTMLSpanElement>;

export type ConnectionStatusProps = Filled<'div', ConnectionStatusOptions>;
/** Follows the browser by itself. Pass `online` when your own requests know better. */
export const ConnectionStatus: Component<ConnectionStatusProps, HTMLDivElement>;

export type FieldProps = Filled<'input', {
  label: ReactNode;
  /** Shown when a browser rule fails, instead of the browser's own message. */
  error?: string;
}>;
export const Field: Component<FieldProps, HTMLInputElement>;

export type ValidatedFormProps = Props<'form', ValidatedFormOptions & {
  /** Change it when fields are added or removed, so they are picked up. */
  fieldsKey?: unknown;
  children?: ReactNode;
}>;
export const ValidatedForm: Component<ValidatedFormProps, HTMLFormElement>;

export type CharacterCounterProps = Filled<'textarea', CharacterCounterOptions & {
  label: ReactNode;
  rows?: number;
  /** Also shows the length as a ring that fills. Default false. */
  ring?: boolean;
}>;
/** The `ref` and other props go to the textarea. */
export const CharacterCounter: Component<CharacterCounterProps, HTMLTextAreaElement>;

export interface PasswordRule {
  label: ReactNode;
  /** A regular expression, as text, that has to match somewhere in the password. */
  pattern: string;
}
export type PasswordFieldProps = Omit<Filled<'input', PasswordFieldOptions & {
  label: ReactNode;
  rules?: readonly PasswordRule[];
  /** Shown in a `ValidatedForm`, instead of the default message. */
  error?: string;
  /** The Show button. Default true. */
  reveal?: boolean;
}>, 'type'>;
/** The `ref` and other props go to the input. */
export const PasswordField: Component<PasswordFieldProps, HTMLInputElement>;

export interface ToastProviderProps extends Omit<ToasterOptions, 'container'> { children?: ReactNode }
/** Wrap the app once, then call `useToast()` anywhere inside it. */
export function ToastProvider(props: ToastProviderProps): ReactElement;
/** The methods return nothing until the provider has mounted. */
export function useToast(): {
  show(toast: Toast): ToastHandle | undefined;
  success(message: string, options?: Omit<ToastOptions, 'type'>): ToastHandle | undefined;
  error(message: string, options?: Omit<ToastOptions, 'type'>): ToastHandle | undefined;
  promise<Result>(work: Promise<Result>, options: ToastPromiseOptions<Result>): ToastHandle | undefined;
};

export type ProgressBarProps = Filled<'div', Omit<ProgressBarOptions, 'value'> & {
  /** 0 to 100, or `null` when unknown. */
  value: number | null;
  /** Names the bar for screen readers. */
  label: string;
}>;
export const ProgressBar: Component<ProgressBarProps, HTMLDivElement>;

export type SkeletonProps = Props<'div', Omit<SkeletonOptions, 'loading'> & {
  loading?: boolean;
  /** Shown in the state `empty`. */
  empty?: ReactNode;
  /** Shown in the state `error`, such as a message and a button to try again. */
  error?: ReactNode;
  /** How many placeholder lines. Default 3. */
  lines?: number;
  children?: ReactNode;
}>;
export const Skeleton: Component<SkeletonProps, HTMLDivElement>;

export interface PullToRefreshControls { refresh(): Promise<void> | undefined }
export type PullToRefreshProps = Props<'div', PullToRefreshOptions & {
  /** Names the region for screen readers. */
  label: string;
  /** Call `controls.current.refresh()` from a visible button: the gesture alone is not accessible. */
  controls?: Ref<PullToRefreshControls>;
  children?: ReactNode;
}>;
export const PullToRefresh: Component<PullToRefreshProps, HTMLDivElement>;

export interface AutosaveControls { flush(): Promise<boolean> | undefined }
export type AutosaveStatusProps<Value = any> = Filled<'div', AutosaveStatusOptions<Value> & {
  /** Saved whenever it changes. A new object counts as a change, so keep it in state. */
  value: Value;
  /** Call `controls.current.flush()` to save at once, such as on Ctrl+S. */
  controls?: Ref<AutosaveControls>;
}>;
export const AutosaveStatus: {
  <Value>(props: AutosaveStatusProps<Value> & RefAttributes<HTMLDivElement>): ReactElement | null;
};

export interface TabItem { id: string; label: ReactNode; content: ReactNode }
export type TabsProps = Filled<'div', TabsOptions & {
  items: readonly TabItem[];
  /** Names the tab list for screen readers. */
  label?: string;
  /** The `id` of the tab that starts selected. Default: the first. */
  defaultTab?: string;
}>;
export const Tabs: Component<TabsProps, HTMLDivElement>;

export interface AccordionItem { id: string; title: ReactNode; content: ReactNode }
export type AccordionProps = Filled<'div', AccordionOptions & {
  items: readonly AccordionItem[];
  /** The `id` of the item that starts open, or a list of them. */
  defaultOpen?: string | readonly string[];
  /** Match the page outline. Default 3. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}>;
export const Accordion: Component<AccordionProps, HTMLDivElement>;

export interface TooltipProps extends TooltipOptions {
  text: string;
  /** One focusable element that accepts a `ref`. */
  children: ReactElement;
}
export function Tooltip(props: TooltipProps): ReactElement;

export type DialogProps = Props<'dialog', DialogOptions & {
  /** Your app owns this: set it to false in `onClose`. */
  open?: boolean;
  /** The heading, which also names the dialog. Without it, pass `aria-label`. */
  title?: ReactNode;
  children?: ReactNode;
}>;
export const Dialog: Component<DialogProps, HTMLDialogElement>;

/** Name the element, as in `useAnimatedList<HTMLUListElement>()`, for a typed `ref.current`. */
export function useAnimatedList<El extends HTMLElement = any>(): {
  ref: RefObject<El>;
  /** Runs `setState` and animates the difference. Items need stable keys. */
  update(setState: () => void): void;
  /** Fades the element out, then runs `setState` to remove it. */
  remove(element: HTMLElement, setState: () => void, options?: Omit<RemoveOptions, 'mutate'>): Promise<void> | undefined;
};

/** `onMove` has to change the order in your state. Items need stable keys. */
export function useReorderableList<El extends HTMLElement = any>(
  onMove: (from: number, to: number) => void,
  options?: { messages?: ReorderableListMessages },
): {
  ref: RefObject<El>;
  /** Moves an item from code. Positions count from 0. */
  move(from: number, to: number): Promise<void> | undefined;
};

export type AnimatedNumberProps = Filled<'span', Omit<AnimatedNumberOptions, 'value'> & { value: number }>;
export const AnimatedNumber: Component<AnimatedNumberProps, HTMLSpanElement>;
