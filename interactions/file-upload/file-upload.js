import { announce } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { lacks, once } from '../../shared/setup.js';
import { createAnimatedList } from '../animated-list/animated-list.js';
import { createProgressBar } from '../progress-bar/progress-bar.js';

const hasFiles = (event) => event.dataTransfer?.types.includes('Files');

/** The browser applies `accept` in its file picker, but not to dropped files. */
function accepts(accept, file) {
  const rules = accept.toLowerCase().split(',').map((rule) => rule.trim()).filter(Boolean);
  const type = file.type.toLowerCase();
  return !rules.length || rules.some((rule) => {
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule;
  });
}

function sizeOf(bytes) {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];
  const step = Math.min(3, Math.floor(Math.log(Math.max(1, bytes)) / Math.log(1000)));
  return (bytes / 1000 ** step).toLocaleString(document.documentElement.lang || undefined, { style: 'unit', unit: units[step], maximumFractionDigits: 1 });
}

/**
 * Uploads files as soon as they are chosen or dropped, each with its own progress, cancel and retry.
 * Expects a .reply-file-upload__zone label around a file input, and a .reply-file-upload__list.
 * `accept` and `multiple` come from the input.
 * @param {HTMLElement} root
 * @param {object} options
 * @param {(file: File, tools: { signal: AbortSignal, onProgress: (percent: number) => void }) => Promise<any>} options.upload
 * @param {(files: { file: File, result: any }[]) => void} [options.onChange] the files uploaded so far
 * @param {(error: unknown, file: File) => void} [options.onError]
 * @param {number} [options.maxSize] in bytes
 * @param {number} [options.parallel] how many upload at the same time
 */
export const createFileUpload = once(function createFileUpload(root, {
  upload,
  onChange,
  onError = (error) => console.error(error),
  maxSize = Infinity,
  parallel = 3,
  messages,
} = {}) {
  if (typeof upload !== 'function') throw new Error('createFileUpload() needs an `upload` function.');
  const text = messagesFor('fileUpload', {
    added: (count) => (count === 1 ? '1 file added' : `${count} files added`),
    finished: (count) => (count === 1 ? '1 file uploaded' : `${count} files uploaded`),
    waiting: 'Waiting',
    done: 'Uploaded',
    error: 'Upload failed',
    wrongType: 'This type of file isn’t accepted',
    tooLarge: (limit) => `Larger than ${limit}`,
    cancel: 'Cancel',
    retry: 'Try again',
    remove: 'Remove',
  }, messages);
  const zone = root.querySelector('.reply-file-upload__zone');
  const input = zone.querySelector('input[type="file"]');
  const list = root.querySelector('.reply-file-upload__list');
  const animated = createAnimatedList(list);
  const ac = new AbortController();
  const { signal } = ac;
  let entries = [];
  let finished = 0; // since everything was last done

  const changed = () => onChange?.(entries.filter((entry) => entry.state === 'done').map(({ file, result }) => ({ file, result })));

  function setState(entry, state, status) {
    entry.state = state;
    entry.row.dataset.state = state;
    entry.status.textContent = status;
    entry.bar.hidden = state !== 'uploading' && state !== 'waiting';
    // Hiding a focused button would drop the focus.
    if (state !== 'error' && entry.retry.contains(document.activeElement)) entry.remove.focus();
    entry.retry.hidden = state !== 'error';
    const label = state === 'uploading' || state === 'waiting' ? text.cancel : text.remove;
    entry.remove.textContent = label;
    entry.remove.setAttribute('aria-label', `${label} ${entry.file.name}`);
  }

  async function start(entry) {
    const own = entry.ac = new AbortController();
    const size = sizeOf(entry.file.size);
    entry.progress.set(null);
    setState(entry, 'uploading', size);
    try {
      const result = await upload(entry.file, {
        signal: own.signal,
        onProgress(percent) {
          if (own.signal.aborted || entry.state !== 'uploading') return;
          entry.progress.set(percent);
          entry.status.textContent = `${Math.round(Math.min(100, Math.max(0, percent)))}% · ${size}`;
        },
      });
      if (own.signal.aborted) return;
      entry.result = result;
      finished += 1;
      setState(entry, 'done', `${text.done} · ${size}`);
      changed();
    } catch (error) {
      if (own.signal.aborted) return;
      setState(entry, 'error', text.error);
      announce(`${entry.file.name}: ${text.error}`, { assertive: true });
      onError(error, entry.file);
    }
    next();
  }

  function next() {
    const busy = entries.filter((entry) => entry.state === 'uploading').length;
    const waiting = entries.filter((entry) => entry.state === 'waiting');
    waiting.slice(0, Math.max(0, parallel - busy)).forEach(start);
    if (!busy && !waiting.length && finished) {
      announce(text.finished(finished)); // once, not for every file
      finished = 0;
    }
  }

  function drop(entry) {
    const wasDone = entry.state === 'done';
    entry.ac?.abort();
    entries = entries.filter((other) => other !== entry);
    // The last one has no neighbor to take the focus.
    if (!entries.length && entry.row.contains(document.activeElement)) input.focus();
    animated.remove(entry.row, { message: '' });
    if (wasDone) changed();
    next();
  }

  function button(run) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'reply-file-upload__button';
    el.addEventListener('click', run);
    return el;
  }

  function makeRow(file) {
    const row = document.createElement('li');
    row.className = 'reply-file-upload__file';
    const name = document.createElement('span');
    name.className = 'reply-file-upload__name';
    name.dir = 'auto'; // a name may run the other way than the page
    name.textContent = file.name;
    const status = document.createElement('span');
    status.className = 'reply-file-upload__status';
    const bar = document.createElement('div');
    bar.className = 'reply-progress-bar';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', file.name);
    bar.innerHTML = '<span class="reply-progress-bar__fill"></span>';
    const entry = { file, row, status, bar, progress: createProgressBar(bar, { messages: { complete: '' } }) };
    entry.retry = button(() => {
      setState(entry, 'waiting', text.waiting);
      next();
    });
    entry.retry.textContent = text.retry;
    entry.retry.setAttribute('aria-label', `${text.retry}: ${file.name}`);
    entry.remove = button(() => drop(entry));
    row.append(name, status, entry.retry, entry.remove, bar);
    return entry;
  }

  function add(files) {
    const chosen = input.multiple ? [...files] : [...files].slice(0, 1);
    if (!chosen.length || input.disabled) return;
    if (!input.multiple) entries.forEach(drop);
    const fresh = chosen.map(makeRow);
    entries.push(...fresh);
    animated.update(() => list.append(...fresh.map((entry) => entry.row)));
    announce(text.added(fresh.length));
    fresh.forEach((entry) => {
      const reason = !accepts(input.accept, entry.file) ? text.wrongType : entry.file.size > maxSize ? text.tooLarge(sizeOf(maxSize)) : undefined;
      if (!reason) {
        setState(entry, 'waiting', text.waiting);
        return;
      }
      setState(entry, 'rejected', reason);
      announce(`${entry.file.name}: ${reason}`, { assertive: true });
    });
    next();
  }

  input.addEventListener('change', () => {
    add(input.files);
    input.value = ''; // so the same file can be chosen again
  }, { signal });

  const setOver = (over) => zone.toggleAttribute('data-over', over);
  zone.addEventListener('dragover', (event) => {
    if (!hasFiles(event) || input.disabled) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setOver(true);
  }, { signal });
  zone.addEventListener('dragleave', (event) => { if (!zone.contains(event.relatedTarget)) setOver(false); }, { signal });
  zone.addEventListener('drop', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setOver(false);
    add(event.dataTransfer.files);
  }, { signal });
  // A file dropped next to the zone would open in place of the page, and lose what is on it.
  for (const name of ['dragover', 'drop']) {
    addEventListener(name, (event) => {
      if (!hasFiles(event) || event.defaultPrevented || event.target.closest?.('input[type="file"]')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'none';
    }, { signal });
  }

  return {
    /** Adds files from elsewhere, such as a paste. */
    add,
    /** Stops what is still uploading, and empties the list. */
    destroy() {
      ac.abort();
      setOver(false);
      entries.forEach((entry) => {
        entry.ac?.abort();
        entry.progress.destroy();
      });
      entries = [];
      animated.destroy();
      list.replaceChildren();
    },
  };
}, lacks('.reply-file-upload__zone', '.reply-file-upload__zone input[type="file"]', '.reply-file-upload__list'));
