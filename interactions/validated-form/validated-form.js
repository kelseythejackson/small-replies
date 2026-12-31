import { announce, createErrorNote, describe, ensureId } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { duration } from '../../shared/motion.js';
import { lacks, managedForms, once } from '../../shared/setup.js';
import { createLoadingButton } from '../loading-button/loading-button.js';

/**
 * Validates with the browser's own rules (required, type, minlength, pattern).
 * A field is first checked when the user leaves it, never while they are still
 * typing. Once it shows an error, it is rechecked on every keystroke, so the
 * error goes away the moment it is fixed.
 *
 * A character counter over its limit also stops the submit.
 *
 * If onSubmit returns a promise, the form ignores further submits until it
 * settles, and a .reply-loading-button that submits the form shows the progress.
 *
 * @param {HTMLFormElement} form contains .reply-field elements
 * @param {object} [options]
 * @param {Record<string, (value: string, form: HTMLFormElement) => string | undefined>} [options.validators]
 *   by input name; return a message when invalid
 * @param {(data: FormData, form: HTMLFormElement) => any} [options.onSubmit]
 *   called instead of the normal submit when every field is valid. Return or
 *   resolve to { errors: { [name]: message } } to show the server's answer.
 * @param {(error: unknown) => void} [options.onError] runs when the promise rejects
 * @param {{ error?: string }} [options.messages] error shows after the button when it rejects
 */
export const createValidatedForm = once(function createValidatedForm(form, {
  validators = {},
  onSubmit,
  onError = (error) => console.error(error),
  messages,
} = {}) {
  const text = messagesFor('validatedForm', {}, messages); // without an error text, a loading button uses its own
  const ac = new AbortController();
  const { signal } = ac;
  const hadNoValidate = form.noValidate;
  form.noValidate = true; // our messages replace the browser's bubbles
  managedForms.add(form);
  const ownButtons = new Set(); // loading buttons nobody else had set up
  let saving = false;
  let note; // for a submit button that cannot show errors itself

  const fields = [...form.querySelectorAll('.reply-field')].map((root) => ({
    root,
    input: root.querySelector('.reply-input'),
    error: root.querySelector('.reply-field__error'),
    dirty: false,
    server: '', // the server's message, until the value changes
    wasWrong: false, // showed an error since the last reset
    unsure: false, // the server refused a value, so only it can approve the next one
  }));

  function messageFor({ input, server }) {
    if (!input.validity.valid) return input.dataset.replyError || input.validationMessage;
    return validators[input.name]?.(input.value, form) || server;
  }

  function check(field) {
    const { root, input, error } = field;
    const message = messageFor(field);
    if (message) {
      error.firstElementChild.textContent = message; // kept while it fades out
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
    describe(input, ensureId(error, 'reply-error'), Boolean(message));
    root.dataset.state = message ? 'invalid' : input.value ? 'valid' : 'idle';
    if (message) field.wasWrong = true;
    if (field.server) field.unsure = true;
    // A tick on every filled field says nothing. It has to answer a question: is it fixed, or did your check pass?
    root.toggleAttribute('data-confirmed', !message && !field.unsure && (field.wasWrong || Object.hasOwn(validators, input.name)));
    return message;
  }

  /** Checks everything. Returns the problems in page order, so the first one gets the focus. */
  function findProblems() {
    // A counter shows its own message, so it only has to stop the submit.
    const over = [...form.querySelectorAll('.reply-character-counter[data-state="over"]')].map((root) => ({
      root,
      input: root.querySelector('.reply-input'),
      error: root.querySelector('.reply-character-counter__text'),
    }));
    return [...fields.filter(check), ...over].sort((a, b) => (
      a.root.compareDocumentPosition(b.root) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1));
  }

  function shake({ root }) {
    root.setAttribute('data-shake', '');
    setTimeout(() => root.removeAttribute('data-shake'), duration('slow', root));
  }

  /** One shake and one focus move: to the first problem. The others show their messages. */
  function pointOut([first], { moveFocus = true } = {}) {
    if (!first) return;
    shake(first);
    // Focus also reads the linked error, but not when it was there already.
    if (moveFocus && document.activeElement !== first.input) first.input.focus();
    else announce(first.error.textContent.trim());
  }

  /** Puts the server's messages by their fields. Returns what the button should show. */
  function readAnswer(answer) {
    const errors = Object.entries(answer?.errors ?? {}).filter(([, message]) => message);
    const invalid = fields.filter((field) => {
      field.server = errors.find(([name]) => name === field.input.name)?.[1] ?? '';
      return field.server;
    });
    // A message for a field we do not have must not get lost.
    const rest = errors.filter(([name]) => !fields.some(({ input }) => input.name === name)).map(([, message]) => message);
    if (rest.length) return { state: 'error', message: rest.join(' '), invalid };
    return { state: invalid.length ? 'idle' : 'success', invalid };
  }
  function showAnswer({ state, message, invalid = [] }, button, buttonShowsIt) {
    if (state === 'error' && !buttonShowsIt) {
      note = createErrorNote(button ?? form, button ?? form.lastElementChild);
      note.show(message ?? 'That didn’t work. Try again.');
    }
    invalid.forEach(check);
    // Never pull people back from somewhere else on the page.
    const active = document.activeElement;
    pointOut(invalid, { moveFocus: !active || active === document.body || form.contains(active) });
  }

  function loadingFor(button) {
    if (!button?.matches('.reply-loading-button')) return undefined;
    if (!createLoadingButton.has(button)) ownButtons.add(createLoadingButton(button));
    return createLoadingButton.get(button);
  }

  async function save(promise, button) {
    saving = true;
    form.setAttribute('aria-busy', 'true');
    const answer = Promise.resolve(promise).then(readAnswer, (reason) => {
      onError(reason);
      return { state: 'error', message: text.error };
    });
    const loading = loadingFor(button);
    if (loading) await loading.track(answer);
    else button?.setAttribute('aria-disabled', 'true');
    const result = await answer;
    if (!loading) button?.removeAttribute('aria-disabled');
    if (signal.aborted) return;
    saving = false;
    form.removeAttribute('aria-busy');
    showAnswer(result, button, Boolean(loading));
  }

  fields.forEach((field) => {
    field.input.addEventListener('input', () => {
      field.dirty = true;
      field.server = '';
      if (field.root.dataset.state === 'invalid') check(field);
      else field.root.dataset.state = 'idle';
    }, { signal });
    field.input.addEventListener('blur', ({ relatedTarget }) => {
      if (relatedTarget && field.root.contains(relatedTarget)) return; // to a button in the field, such as Show
      if (!field.dirty) return; // tabbing past an empty field is not a mistake
      const message = check(field);
      if (message) announce(message);
    }, { signal });
  });

  // Leaving the field from a button in it counts too.
  form.addEventListener('focusout', ({ target, relatedTarget }) => {
    const field = fields.find(({ root, input }) => target !== input && root.contains(target) && !root.contains(relatedTarget));
    if (!field?.dirty) return;
    const message = check(field);
    if (message) announce(message);
  }, { signal });

  form.addEventListener('submit', (event) => {
    if (saving) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    note?.clear();
    fields.forEach((field) => { field.server = ''; }); // the server decides again
    const invalid = findProblems();
    if (invalid.length) {
      event.preventDefault();
      event.stopImmediatePropagation();
      pointOut(invalid);
    } else if (onSubmit) {
      event.preventDefault();
      const button = event.submitter ?? [...form.elements].find((el) => el.type === 'submit');
      const answer = onSubmit(new FormData(form), form);
      if (typeof answer?.then === 'function') save(answer, button);
      else if (answer?.errors) showAnswer(readAnswer(answer), button, false);
    }
  }, { signal });

  function reset() {
    note?.clear();
    fields.forEach((field) => {
      field.dirty = false;
      field.server = '';
      field.wasWrong = false;
      field.unsure = false;
      field.root.dataset.state = 'idle';
      field.root.removeAttribute('data-confirmed');
      field.input.removeAttribute('aria-invalid');
      if (field.error.id) describe(field.input, field.error.id, false);
    });
  }
  form.addEventListener('reset', reset, { signal });

  return {
    /** Checks every field and character counter; true when all are valid. */
    validate: () => !findProblems().length,
    destroy() {
      reset();
      ac.abort();
      ownButtons.forEach((button) => button.destroy());
      managedForms.delete(form);
      form.removeAttribute('aria-busy');
      form.noValidate = hadNoValidate;
    },
  };
}, (form) => {
  const check = lacks('.reply-input', '.reply-field__error > *');
  return [...form.querySelectorAll('.reply-field')].map(check).find(Boolean);
});
