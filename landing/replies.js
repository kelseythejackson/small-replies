import { announce } from '../shared/a11y.js';
import { createAnimatedList } from '../interactions/animated-list/animated-list.js';

/* The examples run exactly as documented, and some only log to the console or
   speak to screen readers. This gives everyone a visible answer on our pages. */

const hostOf = (el) => el.closest('.stage, .piece');

function clear(el) {
  hostOf(el)?.querySelector(':scope > .answer')?.remove();
}

/** Shows one message inside the example. `speak` is for messages the library does not announce. */
function reply(el, text, { speak = false, action } = {}) {
  clear(el);
  const line = document.createElement('p');
  line.className = 'answer';
  line.append(text);
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.addEventListener('click', action.run);
    line.append(' ', button);
  }
  hostOf(el)?.append(line);
  if (speak) announce(text);
}

const watch = (el, attributes, fn) => new MutationObserver(fn).observe(el, { attributes: true, attributeFilter: attributes });

/** Call after the examples have run. Skips any example that is not on the page. */
export function setupReplies() {
  const find = (selector, fn) => { const el = document.querySelector(selector); if (el) fn(el); };

  find('#file-menu', (menu) => menu.addEventListener('click', (event) => {
    const item = event.target.closest('.reply-menu__item');
    if (item) reply(menu, `“${item.textContent.trim()}” it is.`, { speak: true });
  }));

  find('#signup', (form) => {
    const button = form.querySelector('[type=submit]');
    watch(button, ['data-state'], () => {
      if (button.dataset.state === 'success') reply(form, 'That address works. This is only a demo, so nothing was sent. Try taken@company.com for a server error.', { speak: true });
      else if (button.dataset.state === 'loading') clear(form);
    });
    form.addEventListener('input', () => clear(form));
  });

  find('#upload', (bar) => watch(bar, ['data-state'], () => {
    if (bar.dataset.state === 'complete') reply(bar, 'Photos uploaded');
    else clear(bar);
  }));

  find('#tasks', (tasks) => {
    const list = createAnimatedList(tasks);
    // Capture, to copy the row and its place before the example removes it.
    tasks.addEventListener('click', (event) => {
      const row = event.target.closest('button')?.closest('li');
      if (!row || row.inert) return;
      const copy = row.cloneNode(true);
      const place = [...tasks.children].indexOf(row);
      const name = row.firstChild.textContent.trim();
      reply(tasks, `Removed “${name}”.`, { action: { label: 'Undo', run: () => {
        list.update(() => tasks.insertBefore(copy, tasks.children[place] ?? null));
        clear(tasks);
        copy.querySelector('button').focus();
        announce(`Restored ${name}`);
      } } });
    }, { capture: true });
  });

  find('#confirm-delete', (dialog) => {
    const button = document.querySelector('#delete-project');
    dialog.addEventListener('close', () => {
      if (dialog.returnValue === 'delete') reply(button, 'Project deleted. Not really: this is only a demo.', { speak: true });
      else reply(button, 'Nothing was deleted.', { speak: true });
    });
  });

  // Toasts show in the corner wherever they are in the page. Beside the example in use, the next Tab reaches them.
  const region = document.querySelector('.reply-toaster')?.parentElement;
  region?.classList.add('toasts');
  for (const selector of ['#files', '#toast-undo']) {
    find(selector, (el) => {
      const move = () => { if (!region.querySelector('li')) el.after(region); };
      hostOf(el).addEventListener('click', move, { capture: true });
      move();
    });
  }
}
