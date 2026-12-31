import { StrictMode, createRef, useRef, useState, version } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import * as R from '../dist/react.js';

export { version };
const errors = [];
const original = console.error;

function App() {
  const [n, setN] = useState(100);
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([{ id: 1, name: 'One' }, { id: 2, name: 'Two' }]);
  const list = R.useAnimatedList();
  const toast = R.useToast();
  const ptr = useRef(null);
  const [log, setLog] = useState('');
  return (
    <>
      <output id="log">{log}</output>
      <button id="bump" onClick={() => { setN((v) => v + 50); setLoading(false); }}>bump</button>
      <R.Tooltip text="Tip"><R.Button id="r-tip" quiet>Hi</R.Button></R.Tooltip>
      <R.LoadingButton id="r-load" minDuration={0} action={async () => setLog(`n=${n}`)}>Go {n}</R.LoadingButton>
      <R.Skeleton id="r-skel" loading={loading}><p>Loaded</p></R.Skeleton>
      <button id="r-toast" onClick={() => toast.success('From React')}>toast</button>
      <R.CopyButton text="x" />
      <R.Tabs id="r-tabs" label="T" items={[{ id: 'a', label: 'A', content: `A${n}` }, { id: 'b', label: 'B', content: `B${n}` }]} onChange={(id, i) => setLog(`tab ${id} ${i} ${n}`)} />
      <R.Accordion id="r-acc" defaultOpen="a" items={[{ id: 'a', title: 'A', content: 'a' }, { id: 'b', title: 'B', content: 'b' }]} onChange={(id, open) => setLog(`section ${id} ${open}`)} />
      <R.Menu id="r-menu" label="M" items={[{ value: 'x', label: 'X' }]} onSelect={(v) => setLog(`menu ${v}`)} />
      <R.PullToRefresh label="F" controls={ptr} onRefresh={async () => setLog('refreshed')}><p>feed</p></R.PullToRefresh>
      <button id="r-ptr" onClick={() => ptr.current.refresh()}>refresh</button>
      <R.Toggle id="r-toggle" onChange={async () => { throw new Error('demo'); }} onError={() => setLog('toggle failed')}>T</R.Toggle>
      <R.CheckboxGroup legend="L" name="c" options={[{ value: '1', label: '1' }, { value: '2', label: '2' }]} defaultValue={['1']} onChange={(v) => setLog(v.join())} />
      <R.ValidatedForm id="r-form" onSubmit={(d) => setLog(`sent ${d.get('email')}`)}><R.Field label="E" name="email" type="email" required error="Bad" /><button>go</button></R.ValidatedForm>
      <R.CharacterCounter label="C" max={30} defaultValue="abc" />
      <R.LikeButton id="r-like" count={5} onChange={(l) => setLog(`liked ${l}`)} />
      <R.ProgressBar id="r-prog" label="P" value={n / 2} />
      <ul id="r-list" ref={list.ref}>{items.map((i) => <li key={i.id}>{i.name}<button onClick={(e) => list.remove(e.currentTarget.closest('li'), () => setItems((all) => all.filter((x) => x.id !== i.id)))}>x</button></li>)}</ul>
      <button id="r-add" onClick={() => list.update(() => setItems((all) => [{ id: 3, name: 'Three' }, ...all]))}>add</button>
      <R.AnimatedNumber id="r-num" value={n} />
    </>
  );
}

export async function runReactTests({ test, eq, ok, sleep, root }) {
  console.error = (...args) => { errors.push(args.join(' ')); original(...args); };
  const app = createRoot(root);
  const $ = (s) => root.querySelector(s);
  const log = () => $('#log').textContent;
  flushSync(() => app.render(<StrictMode><R.ToastProvider messages={{ dismiss: 'Close it' }}><App /></R.ToastProvider></StrictMode>));
  await sleep(100);

  await test('React: mounts once in StrictMode', () => {
    eq(document.querySelectorAll('.reply-tooltip').length, document.querySelectorAll('[aria-describedby*=reply-tooltip]').length, 'no duplicate tooltips');
    eq(document.querySelectorAll('.reply-toaster').length, 1, 'one toaster');
    eq($('#r-num').children.length, 2, 'number markup');
  });
  await test('React: behavior survives re-renders, callbacks see new state', async () => {
    $('#r-tabs [role=tab]:nth-child(2)').click(); await sleep(30); eq(log(), 'tab b 1 100', 'log');
    $('#bump').click(); await sleep(800);
    ok(!$('#r-tabs [role=tabpanel]:last-child').hidden, 'tab kept'); eq($('#r-tabs [role=tabpanel]:last-child').textContent, 'B150', 'content updated');
    eq($('#r-num [aria-hidden]').textContent, '150', 'number'); eq($('#r-prog').getAttribute('aria-valuenow'), '75', 'progress'); ok(!$('#r-skel .reply-skeleton__content').hidden, 'skeleton');
    $('#r-acc .reply-accordion__item:last-child button').click(); await sleep(20); eq(log(), 'section b true', 'accordion');
    $('#r-load').click(); await sleep(50); eq(log(), 'n=150', 'fresh callback');
  });
  await test('React: menu, toggle rollback, like, form, refresh, toast', async () => {
    $('#r-menu .reply-menu__trigger').click(); $('#r-menu [role=menuitem]').click(); await sleep(20); eq(log(), 'menu x', 'menu');
    $('#r-toggle').click(); await sleep(30); eq(log(), 'toggle failed', 'toggle'); ok(!$('#r-toggle').checked, 'rolled back'); ok($('.reply-error')?.previousElementSibling?.contains($('#r-toggle')), 'visible message');
    $('#r-like').click(); await sleep(30); eq($('#r-like .reply-like-button__count').textContent, '6', 'like'); eq($('#r-like').getAttribute('aria-pressed'), 'true', 'pressed after re-render');
    $('#r-form').requestSubmit(); eq($('#r-form .reply-field').dataset.state, 'invalid', 'invalid'); $('#r-form input').value = 'a@b.co'; $('#r-form').requestSubmit(); await sleep(20); eq(log(), 'sent a@b.co', 'form');
    $('#r-ptr').click(); await sleep(30); eq(log(), 'refreshed', 'refresh');
    $('#r-toast').click(); await sleep(20); ok(document.querySelector('.reply-toast')?.textContent.includes('From React'), 'toast'); eq(document.querySelector('.reply-toast__button:last-child').getAttribute('aria-label'), 'Close it', 'toast text');
  });
  await test('React: list add and remove', async () => {
    $('#r-add').click(); await sleep(400); eq($('#r-list').children.length, 3, 'added');
    $('#r-list li button').click(); await sleep(500); eq($('#r-list').children.length, 2, 'removed'); ok(!$('#r-list').textContent.includes('Three'), 'right one');
  });
  await test('React: password field in a form, controlled and with changing rules', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); const sent = [];
    const show = (props) => flushSync(() => extra.render(<StrictMode><R.ValidatedForm onSubmit={(d) => { sent.push(d.get('pw')); }}><R.PasswordField label="P" name="pw" required {...props} /></R.ValidatedForm></StrictMode>));
    const met = () => host.querySelectorAll('[data-met]').length; const rules = [{ label: 'Four', pattern: '.{4,}' }]; const onChange = () => {};
    show({ rules, value: 'abc', onChange }); await sleep(30); eq(met(), 0, 'unmet'); host.querySelector('form').requestSubmit(); eq(sent.length, 0, 'blocked');
    show({ rules, value: 'abcd', onChange }); await sleep(30); eq(met(), 1, 'follows value'); host.querySelector('button').click(); eq(host.querySelector('input').type, 'text', 'shown');
    show({ rules: [...rules, { label: 'Number', pattern: '[0-9]' }], value: 'abcd', onChange }); await sleep(30); eq(`${met()} of ${host.querySelectorAll('li').length}`, '1 of 2', 'new rule'); eq((host.querySelector('ul').textContent.match(/met/g) ?? []).length, 2, 'no leftovers');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: autosave follows value, and saves when removed', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); const saved = []; const controls = createRef();
    const show = (value, tag) => flushSync(() => extra.render(<StrictMode><R.AutosaveStatus value={value} delay={40} controls={controls} save={async (v) => { saved.push(`${v} ${tag}`); }} /></StrictMode>));
    show('a', 1); await sleep(80); eq(saved.join(), '', 'the first value is not a change'); show('b', 2); show('c', 3); await sleep(80); eq(saved.join(), 'c 3', 'newest value and callback'); eq(host.textContent.includes('Saved'), true, 'status');
    show('d', 4); eq(await controls.current.flush(), true, 'flush'); show('e', 5); flushSync(() => extra.unmount()); await sleep(20); eq(saved.join(), 'c 3,d 4,e 5', 'removed'); host.remove();
  });
  await test('React: choices, badge, connection and skeleton states', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); const seen = []; const $h = (s) => host.querySelector(s);
    const options = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
    const show = (count, online, state) => flushSync(() => extra.render(<StrictMode><R.RadioGroup legend="R" options={options} defaultValue="b" onChange={(v) => seen.push(`r${v}`)} /><R.SegmentedControl legend="S" options={options} onChange={(v) => seen.push(`s${v}`)} /><R.NotificationBadge count={count} /><R.ConnectionStatus online={online} delay={0} /><R.Skeleton state={state} empty={<p>None</p>} error={<p>Failed</p>}>x</R.Skeleton></StrictMode>));
    show(1, true, 'loading'); await sleep(30); eq([...host.querySelectorAll(':checked')].map((el) => el.value).join(), 'b,a', 'defaults'); ok($h('.reply-radio-group input').name !== $h('.reply-segmented-control input').name, 'separate groups');
    $h('.reply-radio-group input').click(); host.querySelectorAll('.reply-segmented-control input')[1].click(); eq(seen.join(), 'ra,sb', 'onChange');
    show(2, false, 'empty'); await sleep(30); ok($h('.reply-notification-badge').textContent.startsWith('2'), 'count'); eq($h('.reply-connection-status').dataset.state, 'offline', 'offline'); ok(!$h('.reply-skeleton__empty').hidden, 'empty'); show(2, true, 'error'); ok(!$h('.reply-skeleton__error').hidden, 'error');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: useReorderableList moves items in the state', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); let api;
    function List() {
      const [items, setItems] = useState(['a', 'b', 'c']);
      api = R.useReorderableList((from, to) => setItems((all) => { const next = [...all]; next.splice(to, 0, ...next.splice(from, 1)); return next; }));
      return <ul ref={api.ref}>{items.map((name) => <li key={name}>{name}<button data-reply-move="down" /></li>)}</ul>;
    }
    flushSync(() => extra.render(<StrictMode><List /></StrictMode>)); await sleep(30); host.querySelector('button').click(); eq(host.textContent, 'bac', 'button'); await api.move(2, 0); eq(host.textContent, 'cba', 'from code'); eq(host.querySelectorAll('[aria-disabled]').length, 1, 'last one is stuck');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: every component takes a ref and still works', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host);
    const cases = {
      Button: ['button'], LoadingButton: ['button', { action: async () => {} }], CopyButton: ['button', { text: 'x' }], LikeButton: ['button'],
      Menu: ['div', { label: 'M', items: [] }], Toggle: ['input'], Checkbox: ['input'], CheckboxGroup: ['fieldset', { options: [] }],
      ValidatedForm: ['form'], Field: ['input', { label: 'F' }], CharacterCounter: ['textarea', { label: 'C' }], PasswordField: ['input', { label: 'P' }], AutosaveStatus: ['div', { value: '', save: async () => {} }], RadioGroup: ['fieldset', { options: [] }], SegmentedControl: ['fieldset', { options: [{ value: 'a', label: 'A' }] }], NotificationBadge: ['span', { count: 1 }], ConnectionStatus: ['div'], FileUpload: ['div', { upload: async () => {} }], ProgressBar: ['div', { value: 1 }],
      Skeleton: ['div', { loading: true }], PullToRefresh: ['div'], Tabs: ['div', { items: [{ id: 'a', label: 'A' }] }], Accordion: ['div', { items: [] }], AnimatedNumber: ['span', { value: 1 }], Dialog: ['dialog', { 'aria-label': 'D' }],
    };
    const missing = Object.keys(R).filter((name) => !cases[name] && !['Tooltip', 'ToastProvider', 'useToast', 'useAnimatedList', 'useReorderableList'].includes(name));
    eq(missing.join(), '', 'components without a ref test');
    const refs = Object.fromEntries(Object.keys(cases).map((name) => [name, createRef()]));
    flushSync(() => extra.render(<StrictMode>{Object.entries(cases).map(([name, [, props]]) => { const C = R[name]; return <C key={name} ref={refs[name]} {...props} />; })}</StrictMode>));
    await sleep(50);
    for (const [name, [tag]] of Object.entries(cases)) eq(refs[name].current?.localName, tag, name);
    eq(refs.LoadingButton.current.dataset.state, 'idle', 'still set up');
    flushSync(() => extra.unmount()); eq(refs.CopyButton.current, null, 'cleared'); host.remove();
  });
  await test('React: tooltip on a library button keeps both, and the child ref', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host);
    const own = createRef(); const calls = [];
    // A new callback on every render, as people usually write it.
    const show = () => flushSync(() => extra.render(<StrictMode><R.Tooltip text="Tip"><R.LoadingButton ref={own} minDuration={0} action={async () => {}}>Go</R.LoadingButton></R.Tooltip><R.Tooltip text="Tip"><R.CopyButton ref={(el) => { calls.push(el ? 'on' : 'off'); }} text="x" /></R.Tooltip></StrictMode>));
    show(); await sleep(50); show(); await sleep(50);
    const [go, copy] = host.querySelectorAll('button');
    ok(own.current === go, 'child ref'); eq(calls.at(-1), 'on', 'callback ref'); ok(go.hasAttribute('aria-describedby') && copy.hasAttribute('aria-describedby'), 'tooltips');
    go.click(); await sleep(30); eq(go.dataset.state, 'success', 'button works');
    flushSync(() => extra.unmount()); eq(calls.at(-1), 'off', 'released'); eq(own.current, null, 'cleared'); host.remove(); await sleep(20);
  });
  await test('React: dialog follows open, and gives focus back when removed', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); const values = [];
    function Ask({ mounted }) {
      const [open, setOpen] = useState(false);
      return <>{<button id="ask" onClick={() => setOpen(true)}>ask</button>}{mounted && <R.Dialog open={open} title="Sure?" onClose={(v) => { values.push(v); setOpen(false); }}><form method="dialog"><button value="yes">Yes</button></form></R.Dialog>}</>;
    }
    const show = (mounted) => flushSync(() => extra.render(<StrictMode><Ask mounted={mounted} /></StrictMode>));
    show(true); await sleep(50); const ask = host.querySelector('#ask'); const dialog = host.querySelector('dialog');
    ask.focus(); ask.click(); await sleep(50); ok(dialog.matches(':modal'), 'open'); eq(document.getElementById(dialog.getAttribute('aria-labelledby')).textContent, 'Sure?', 'named');
    dialog.querySelector('button').click(); await sleep(300); ok(!dialog.open, 'closed'); eq(values.join(), 'yes', 'once'); eq(document.activeElement?.id, 'ask', 'focus');
    ask.click(); await sleep(50); ok(dialog.open, 'again'); show(false); await sleep(50); eq(document.activeElement?.id, 'ask', 'focus after removal'); eq(values.length, 1, 'no late callback');
    flushSync(() => extra.render(<StrictMode key="new"><R.Dialog open aria-label="x">Hi</R.Dialog></StrictMode>)); await sleep(300); ok(host.querySelector('dialog').matches(':modal'), 'open from the start');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: defaultTab, several open sections, danger, and a count that follows', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); const calls = [];
    const item = (id) => ({ id, label: id, title: id, content: `text ${id}` });
    const show = ({ ids = ['a', 'b', 'c'], count = 5, tab = 'b' } = {}) => flushSync(() => extra.render(<StrictMode>
      <R.Tabs items={ids.map(item)} defaultTab={tab} onChange={(id) => calls.push(id)} /><R.Accordion defaultOpen={['a', 'c']} items={ids.map(item)} /><R.Accordion single defaultOpen={['b', 'c']} items={ids.map(item)} />
      <R.LikeButton count={count} onChange={() => {}} /><R.Button danger>Delete</R.Button><R.CharacterCounter label="A" /><R.CharacterCounter label="B" ring /></StrictMode>));
    const selected = () => host.querySelector('[role=tab][aria-selected=true]').textContent;
    const open = (n) => [...host.querySelectorAll('.reply-accordion')[n].querySelectorAll('[aria-expanded=true]')].map((el) => el.textContent).join();
    const count = () => host.querySelector('.reply-like-button__count').textContent;
    show(); await sleep(50); eq(selected(), 'b', 'tab'); eq(host.querySelector('[role=tabpanel]:not([hidden])').textContent, 'text b', 'panel'); eq(calls.length, 0, 'no callback');
    eq(open(0), 'a,c', 'sections'); eq(open(1), 'b', 'single opens only the first'); ok(host.querySelector('.reply-button--danger'), 'danger'); eq(host.querySelectorAll('.reply-character-counter__ring').length, 1, 'ring only when asked');
    host.querySelector('[role=tab]').click(); await sleep(20); host.querySelector('.reply-like-button').click(); await sleep(20); eq(count(), '6', 'liked');
    show({ tab: 'c' }); await sleep(20); eq(selected(), 'a', 'defaultTab is only for the start'); eq(count(), '6', 'the same count changes nothing');
    show({ count: 40 }); await sleep(20); eq(count(), '40', 'new count'); host.querySelector('.reply-like-button').click(); await sleep(20); eq(count(), '39', 'own like was in it');
    show({ ids: ['a', 'b', 'c', 'd'], count: 40 }); await sleep(50); eq(selected(), 'a', 'kept when a tab is added');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: validators see new state', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host);
    const show = (password) => flushSync(() => extra.render(<StrictMode><R.ValidatedForm validators={{ confirm: (value) => (value === password ? '' : `not ${password}`) }} onSubmit={() => {}}><R.Field label="Confirm" name="confirm" /></R.ValidatedForm></StrictMode>));
    const submit = (value) => { host.querySelector('input').value = value; host.querySelector('form').requestSubmit(); return host.querySelector('.reply-field').dataset.state; };
    show('old'); await sleep(20); eq(submit('old'), 'valid', 'first value');
    show('new'); await sleep(20); eq(submit('old'), 'invalid', 'old value rejected'); eq(host.querySelector('.reply-field__error').textContent, 'not new', 'message'); eq(submit('new'), 'valid', 'new value accepted');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: form and loading button work together', async () => {
    const host = document.createElement('div'); root.append(host); const extra = createRoot(host); let runs = 0;
    const show = (taken) => flushSync(() => extra.render(<StrictMode><R.ValidatedForm onSubmit={async () => { runs++; return taken ? { errors: { email: 'Taken' } } : undefined; }}><R.Field label="E" name="email" required /><R.LoadingButton type="submit" minDuration={0} messages={{ success: 'Joined' }}>Join</R.LoadingButton></R.ValidatedForm></StrictMode>));
    show(true); await sleep(50); const b = host.querySelector('button'); const field = host.querySelector('.reply-field');
    b.click(); await sleep(20); eq(b.dataset.state, 'idle', 'idle while invalid'); eq(runs, 0, 'not submitted');
    host.querySelector('input').value = 'x'; b.click(); await sleep(20); eq(field.textContent.includes('Taken'), true, 'server error'); eq(b.dataset.state, 'idle', 'no success');
    show(false); await sleep(20); b.click(); await sleep(20); eq(b.dataset.state, 'success', 'success'); eq(runs, 2, 'runs');
    await sleep(120); ok([...document.querySelectorAll('[aria-live]')].some((el) => el.textContent.includes('Joined')), 'uses the button’s own messages');
    flushSync(() => extra.unmount()); host.remove();
  });
  await test('React: unmount cleans up, no console errors', async () => {
    app.unmount(); await sleep(50);
    eq(document.querySelectorAll('.reply-tooltip').length, 0, 'tooltips'); eq(document.querySelectorAll('.reply-toaster').length, 0, 'toaster'); eq(errors.join('\n'), '', 'console');
  });
  console.error = original;
}
