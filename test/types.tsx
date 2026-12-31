// Compiled by `npm run check:types`, never run. Each @ts-expect-error must be a real mistake.
import 'small-replies/styles.css';
import { createRef } from 'react';
import { animate, createAnimatedList, createDialog, createLoadingButton, createToaster, createTooltip, createValidatedForm, init } from 'small-replies';
import { configure } from 'small-replies';
import type { SubmitResult } from 'small-replies';
import { createToaster as fromFile, type Toaster } from 'small-replies/interactions/toast/toast.js';
import * as R from 'small-replies/react';
import type { ReplyLikeChangeEvent, ReplyMenuSelectEvent, ReplyTabSelectEvent } from 'small-replies/elements';
import { ReplyButton } from 'small-replies/elements/button.js';

declare const button: HTMLButtonElement;
declare const form: HTMLFormElement;
declare const list: HTMLUListElement;
declare function save(data: FormData): Promise<Response>;

const cleanUp: () => void = init();
cleanUp();
createLoadingButton(button, { action: () => fetch('/save'), messages: { success: 'Saved' } }).destroy();
createValidatedForm(form, {
  validators: { email: (value) => (value.endsWith('@example.com') ? 'No' : undefined) },
  onSubmit: async (data): Promise<SubmitResult | undefined> => ((await save(data)).ok ? undefined : { errors: { email: 'Taken' } }),
});
const toast = createToaster({ max: 2 });
const single: Toaster = fromFile({ messages: { dismiss: 'Close' } });
single.destroy();
configure({ messages: { toggle: { error: 'Not saved' }, characterCounter: { left: (n) => `${n} left` } } });
// @ts-expect-error: a text that does not exist
configure({ messages: { toggle: { oops: 'x' } } });
toast.error('Failed', { action: { label: 'Retry', onClick() {} } }).dismiss();
void createAnimatedList(list).remove(button, { message: '' });
void animate(button, [{ opacity: 0 }, { opacity: 1 }], { duration: 'fast' });

toast.show({ message: 'Deleted', duration: 10000, onEnd: async ({ actionUsed }) => { actionUsed.valueOf(); } });
declare const dialog: HTMLDialogElement;
void createDialog(dialog, { onClose: (value) => value.trim() }).close('ok').then(() => {});
// @ts-expect-error: a dialog, not a button
createDialog(button);

// @ts-expect-error: an option that does not exist
createLoadingButton(button, { onClick() {} });
// @ts-expect-error: a placement that does not exist
createTooltip(button, { placement: 'left' });
// @ts-expect-error: a form, not a button
createValidatedForm(button);
// @ts-expect-error: the message is required
toast.show({ type: 'error' });

function List() {
  const { ref, update, remove } = R.useAnimatedList();
  const typed = R.useAnimatedList<HTMLUListElement>();
  const messages = R.useToast();
  const { move } = R.useReorderableList((from, to) => [from.toFixed(), to.toFixed()]);
  move(0, 1)?.then(() => {});
  messages.promise(Promise.resolve(3), { loading: 'a', success: (count) => count.toFixed(), error: 'b' })?.update({ message: 'c', action: undefined });
  update(() => {});
  return (
    <>
      <ul ref={ref}><li onClick={(event) => remove(event.currentTarget, () => {}, { message: 'Gone' })} /></ul>
      <ul ref={typed.ref} onClick={() => messages.success('Saved')?.dismiss()} />
    </>
  );
}

const controls = createRef<R.PullToRefreshControls>();
export const app = (
  <R.ToastProvider max={3}>
    <List />
    <R.Button quiet danger ref={createRef<HTMLButtonElement>()} onClick={(event) => event.currentTarget.blur()} aria-label="x">Save</R.Button>
    <R.ValidatedForm onSubmit={(data) => save(data)} className="wide" fieldsKey={2}>
      <R.Field label="Email" name="email" type="email" required error="Enter an email" ref={createRef<HTMLInputElement>()} />
      <R.LoadingButton type="submit">Send</R.LoadingButton>
    </R.ValidatedForm>
    <R.LikeButton count={3} onChange={async (liked) => { liked.valueOf(); }} />
    <R.Toggle name="news" onChange={(checked) => { checked.valueOf(); }}>News</R.Toggle>
    <R.CheckboxGroup legend="Export" options={[{ value: 'a', label: 'A' }]} onChange={(values) => values.join()} />
    <R.Menu label="File" items={[{ value: 'a', label: 'A' }]} onSelect={(value) => value.trim()} />
    <R.PullToRefresh label="Inbox" controls={controls} onRefresh={() => fetch('/inbox')}><p>Mail</p></R.PullToRefresh>
    <button onClick={() => controls.current?.refresh()}>Refresh</button>
    <R.Skeleton loading lines={2}>Text</R.Skeleton>
    <R.Accordion items={[{ id: 'a', title: 'A', content: <p /> }]} headingLevel={2} defaultOpen={['a']} onChange={(id, open, index) => [id.trim(), open.valueOf(), index.toFixed()]} />
    <R.AutosaveStatus value={{ title: 'a' }} save={(draft) => fetch(`/drafts/${draft.title.trim()}`)} delay={500} warnOnLeave={false} controls={createRef<R.AutosaveControls>()} />
    <R.PasswordField label="Password" name="pw" autoComplete="new-password" rules={[{ label: '12 characters', pattern: '.{12,}' }]} messages={{ progress: (met, total) => `${met}/${total}` }} ref={createRef<HTMLInputElement>()} />
    <R.Tabs items={[{ id: 'a', label: 'A', content: 'a' }]} defaultTab="a" />
    <R.Tooltip text="Saves a draft"><button>Save</button></R.Tooltip>
    <R.Dialog open title={<em>Sure?</em>} closeOnBackdrop={false} onClose={(value) => value.trim()} ref={createRef<HTMLDialogElement>()}>Text</R.Dialog>
    <R.AnimatedNumber value={3} format={(value) => value.toFixed()} />
    <R.FileUpload upload={(file, { signal, onProgress }) => { onProgress(1); return fetch(`/${file.name}`, { signal }); }} maxSize={5} accept=".pdf" onChange={(files) => files.map(({ file }) => file.size)}>Drop</R.FileUpload>
    <R.RadioGroup legend="Plan" options={[{ value: 'a', label: 'A', disabled: true }]} defaultValue="a" onChange={(value) => value.trim()} />
    <R.SegmentedControl legend="View" options={[{ value: 'a', label: <em>A</em> }]} onChange={(value) => value.trim()} />
    <R.NotificationBadge count={3} messages={{ label: (count) => count.toFixed() }} />
    <R.ConnectionStatus online={false} onChange={(online) => online.valueOf()} />
    <R.Skeleton state="empty" empty={<p />} error={<p />}>Text</R.Skeleton>
    {/* @ts-expect-error: a state that does not exist */}
    <R.Skeleton state="broken" />
    {/* @ts-expect-error: the count is required */}
    <R.NotificationBadge />
    {/* @ts-expect-error: the label is required */}
    <R.ProgressBar value={3} />
    {/* @ts-expect-error: it keeps its own state */}
    <R.Toggle checked>News</R.Toggle>
    {/* @ts-expect-error: a prop that does not exist */}
    <R.Skeleton loading shimmer />
  </R.ToastProvider>
);

const replyButton: ReplyButton = document.createElement('reply-button');
replyButton.type = 'submit';
// @ts-expect-error: a type that does not exist
replyButton.type = 'link';
replyButton.addEventListener('reply-press', (event) => event.detail.input === 'keyboard');
document.createElement('reply-like-button').addEventListener('reply-change', (event) => {
  (event as ReplyLikeChangeEvent).detail.waitUntil(fetch('/like'));
});
const publish = document.createElement('reply-loading-button');
publish.messages = { success: 'Published' };
publish.addEventListener('reply-action', (event) => event.detail.waitUntil(fetch('/publish')));
publish.addEventListener('reply-error', (event) => console.log(event.detail.error));
void publish.track(fetch('/publish'));
void document.createElement('reply-copy-button').copy();
document.createElement('reply-progress-bar').value = null;
document.createElement('reply-notification-badge').messages = { label: (count) => `${count} new` };
document.createElement('reply-animated-number').format = (value) => `€${value}`;
document.createElement('reply-tabs').addEventListener('reply-select', (event) => (event as ReplyTabSelectEvent).detail.index.toFixed());
document.createElement('reply-tab').selected = true;
document.createElement('reply-accordion').headingLevel = 4;
document.createElement('reply-accordion-item').addEventListener('reply-open', (event) => event.detail.open === true);
document.createElement('reply-menu-button').addEventListener('reply-select', (event) => { (event as ReplyMenuSelectEvent).detail.item.disabled = true; });
void document.createElement('reply-menu-button').show();
document.createElement('reply-menu-item').value = 'rename';
document.createElement('reply-segmented-control').value = 'week';
document.createElement('reply-segment').checked = true;
const replyDialog = document.createElement('reply-dialog');
replyDialog.closeOnBackdrop = false;
replyDialog.addEventListener('reply-close', (event) => event.detail.value?.trim());
void replyDialog.show().then(() => replyDialog.requestClose('later'));
document.createElement('reply-tooltip').placement = 'bottom';
// @ts-expect-error: a text that does not exist
publish.messages = { oops: 'x' };
