// Types for the React components. `npm run check:types` compares the names with the code and catalog.js.
import type {
  ComponentPropsWithoutRef, ElementType, ForwardRefExoticComponent, ReactElement, ReactNode, Ref, RefAttributes, RefObject,
} from 'react';
import type {
  AccordionOptions, AnimatedNumberOptions, CharacterCounterOptions, CheckboxGroupOptions, CopyButtonOptions, DialogOptions, LikeButtonOptions,
  LoadingButtonOptions, MenuOptions, ProgressBarOptions, PullToRefreshOptions, RemoveOptions, SkeletonOptions, TabsOptions,
  Toast, ToasterOptions, ToastHandle, ToastOptions, ToggleOptions, TooltipOptions, ValidatedFormOptions,
} from './index.js';

/** Our own props, then everything the element accepts. */
type Props<El extends ElementType, Own> = Own & Omit<ComponentPropsWithoutRef<El>, keyof Own>;
/** The same, for components that fill the element themselves. */
type Filled<El extends ElementType, Own> = Own & Omit<ComponentPropsWithoutRef<El>, keyof Own | 'children' | 'dangerouslySetInnerHTML'>;
type Component<P, El> = ForwardRefExoticComponent<P & RefAttributes<El>>;

export type ButtonProps = Props<'button', { /** The secondary style. */ quiet?: boolean }>;
export const Button: Component<ButtonProps, HTMLButtonElement>;

export type LoadingButtonProps = Props<'button', LoadingButtonOptions & { children?: ReactNode }>;
/** In a `ValidatedForm`, use `type="submit"` and no `action`. */
export const LoadingButton: Component<LoadingButtonProps, HTMLButtonElement>;

export type CopyButtonProps = Filled<'button', CopyButtonOptions & { label?: ReactNode; copiedLabel?: ReactNode }>;
export const CopyButton: Component<CopyButtonProps, HTMLButtonElement>;

export type LikeButtonProps = Filled<'button', LikeButtonOptions & {
  /** Includes the person's own like. */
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

export type CharacterCounterProps = Filled<'textarea', CharacterCounterOptions & { label: ReactNode; rows?: number }>;
/** The `ref` and other props go to the textarea. */
export const CharacterCounter: Component<CharacterCounterProps, HTMLTextAreaElement>;

export interface ToastProviderProps extends Omit<ToasterOptions, 'container'> { children?: ReactNode }
/** Wrap the app once, then call `useToast()` anywhere inside it. */
export function ToastProvider(props: ToastProviderProps): ReactElement;
/** The methods return nothing until the provider has mounted. */
export function useToast(): {
  show(toast: Toast): ToastHandle | undefined;
  success(message: string, options?: Omit<ToastOptions, 'type'>): ToastHandle | undefined;
  error(message: string, options?: Omit<ToastOptions, 'type'>): ToastHandle | undefined;
};

export type ProgressBarProps = Filled<'div', Omit<ProgressBarOptions, 'value'> & {
  /** 0 to 100, or `null` when unknown. */
  value: number | null;
  /** Names the bar for screen readers. */
  label: string;
}>;
export const ProgressBar: Component<ProgressBarProps, HTMLDivElement>;

export type SkeletonProps = Props<'div', Omit<SkeletonOptions, 'loading'> & {
  loading: boolean;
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

export interface TabItem { id: string; label: ReactNode; content: ReactNode }
export type TabsProps = Filled<'div', TabsOptions & {
  items: readonly TabItem[];
  /** Names the tab list for screen readers. */
  label?: string;
}>;
export const Tabs: Component<TabsProps, HTMLDivElement>;

export interface AccordionItem { id: string; title: ReactNode; content: ReactNode }
export type AccordionProps = Filled<'div', AccordionOptions & {
  items: readonly AccordionItem[];
  /** The `id` of the item that starts open. */
  defaultOpen?: string;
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

export type AnimatedNumberProps = Filled<'span', Omit<AnimatedNumberOptions, 'value'> & { value: number }>;
export const AnimatedNumber: Component<AnimatedNumberProps, HTMLSpanElement>;
