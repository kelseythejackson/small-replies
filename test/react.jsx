import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import * as R from '../react/index.js';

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
      <R.Tabs id="r-tabs" label="T" items={[{ id: 'a', label: 'A', content: `A${n}` }, { id: 'b', label: 'B', content: `B${n}` }]} onChange={(i) => setLog(`tab ${i} ${n}`)} />
      <R.Accordion id="r-acc" defaultOpen="a" items={[{ id: 'a', title: 'A', content: 'a' }, { id: 'b', title: 'B', content: 'b' }]} />
      <R.Menu id="r-menu" label="M" items={[{ value: 'x', label: 'X' }]} onSelect={(v) => setLog(`menu ${v}`)} />
      <R.PullToRefresh label="F" controls={ptr} onRefresh={async () => setLog('refreshed')}><p>feed</p></R.PullToRefresh>
      <button id="r-ptr" onClick={() => ptr.current.refresh()}>refresh</button>
      <R.Toggle id="r-toggle" onChange={async () => { throw new Error('demo'); }} onError={() => setLog('toggle failed')}>T</R.Toggle>
      <R.CheckboxGroup legend="L" name="c" options={[{ value: '1', label: '1' }, { value: '2', label: '2' }]} defaultValue={['1']} onChange={(v) => setLog(v.join())} />
      <R.ValidatedForm id="r-form" onSubmit={(d) => setLog(`sent ${d.get('email')}`)}><R.Field label="E" name="email" type="email" required error="Bad" /><button>go</button></R.ValidatedForm>
      <R.CharacterCounter label="C" max={30} defaultValue="abc" />
      <R.LikeButton id="r-like" count={5} onToggle={(l) => setLog(`liked ${l}`)} />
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
  flushSync(() => app.render(<StrictMode><R.ToastProvider><App /></R.ToastProvider></StrictMode>));
  await sleep(100);

  await test('React: mounts once in StrictMode', () => {
    eq(document.querySelectorAll('.reply-tooltip').length, document.querySelectorAll('[aria-describedby*=reply-tooltip]').length, 'no duplicate tooltips');
    eq(document.querySelectorAll('.reply-toaster').length, 1, 'one toaster');
    eq($('#r-num').children.length, 2, 'number markup');
  });
  await test('React: behavior survives re-renders, callbacks see new state', async () => {
    $('#r-tabs [role=tab]:nth-child(2)').click(); await sleep(30); eq(log(), 'tab 1 100', 'log');
    $('#bump').click(); await sleep(800);
    ok(!$('#r-tabs [role=tabpanel]:last-child').hidden, 'tab kept'); eq($('#r-tabs [role=tabpanel]:last-child').textContent, 'B150', 'content updated');
    eq($('#r-num [aria-hidden]').textContent, '150', 'number'); eq($('#r-prog').getAttribute('aria-valuenow'), '75', 'progress'); ok(!$('#r-skel .reply-skeleton__content').hidden, 'skeleton');
    $('#r-load').click(); await sleep(50); eq(log(), 'n=150', 'fresh callback');
  });
  await test('React: menu, toggle rollback, like, form, refresh, toast', async () => {
    $('#r-menu .reply-menu__trigger').click(); $('#r-menu [role=menuitem]').click(); await sleep(20); eq(log(), 'menu x', 'menu');
    $('#r-toggle').click(); await sleep(30); eq(log(), 'toggle failed', 'toggle'); ok(!$('#r-toggle').checked, 'rolled back'); ok($('.reply-error')?.previousElementSibling?.contains($('#r-toggle')), 'visible message');
    $('#r-like').click(); await sleep(30); eq($('#r-like .reply-like-button__count').textContent, '6', 'like'); eq($('#r-like').getAttribute('aria-pressed'), 'true', 'pressed after re-render');
    $('#r-form').requestSubmit(); eq($('#r-form .reply-field').dataset.state, 'invalid', 'invalid'); $('#r-form input').value = 'a@b.co'; $('#r-form').requestSubmit(); await sleep(20); eq(log(), 'sent a@b.co', 'form');
    $('#r-ptr').click(); await sleep(30); eq(log(), 'refreshed', 'refresh');
    $('#r-toast').click(); await sleep(20); ok(document.querySelector('.reply-toast')?.textContent.includes('From React'), 'toast');
  });
  await test('React: list add and remove', async () => {
    $('#r-add').click(); await sleep(400); eq($('#r-list').children.length, 3, 'added');
    $('#r-list li button').click(); await sleep(500); eq($('#r-list').children.length, 2, 'removed'); ok(!$('#r-list').textContent.includes('Three'), 'right one');
  });
  await test('React: unmount cleans up, no console errors', async () => {
    app.unmount(); await sleep(50);
    eq(document.querySelectorAll('.reply-tooltip').length, 0, 'tooltips'); eq(document.querySelectorAll('.reply-toaster').length, 0, 'toaster'); eq(errors.join('\n'), '', 'console');
  });
  console.error = original;
}
