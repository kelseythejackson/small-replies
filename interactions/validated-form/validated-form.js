import { announce, describe, ensureId } from '../../shared/a11y.js';
import { duration } from '../../shared/motion.js';
import { once } from '../../shared/setup.js';

/**
 * Validates with the browser's own rules (required, type, minlength, pattern).
 * A field is first checked when the user leaves it, never while they are still
 * typing. Once it shows an error, it is rechecked on every keystroke, so the
 * error goes away the moment it is fixed.
 *
 * @param {HTMLFormElement} form contains .reply-field elements
 * @param {object} [options]
 * @param {Record<string, (value: string, form: HTMLFormElement) => string | undefined>} [options.validators]
 *   by input name; return a message when invalid
 * @param {(data: FormData, form: HTMLFormElement) => void} [options.onSubmit]
 *   called instead of the normal submit when every field is valid
 */
export const createValidatedForm = once(function createValidatedForm(form, { validators = {}, onSubmit } = {}) {
  const ac = new AbortController();
  const { signal } = ac;
  const hadNoValidate = form.noValidate;
  form.noValidate = true; // our messages replace the browser's bubbles

  const fields = [...form.querySelectorAll('.reply-field')].map((root) => ({
    root,
    input: root.querySelector('.reply-input'),
    error: root.querySelector('.reply-field__error'),
    dirty: false,
  }));

  function messageFor({ input }) {
    if (!input.validity.valid) return input.dataset.replyError || input.validationMessage;
    return validators[input.name]?.(input.value, form) || '';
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
    return message;
  }

  function shake({ root }) {
    root.setAttribute('data-shake', '');
    setTimeout(() => root.removeAttribute('data-shake'), duration('slow'));
  }

  fields.forEach((field) => {
    field.input.addEventListener('input', () => {
      field.dirty = true;
      if (field.root.dataset.state === 'invalid') check(field);
      else field.root.dataset.state = 'idle';
    }, { signal });
    field.input.addEventListener('blur', () => {
      if (!field.dirty) return; // tabbing past an empty field is not a mistake
      const message = check(field);
      if (message) announce(message);
    }, { signal });
  });

  form.addEventListener('submit', (event) => {
    const invalid = fields.filter((field) => check(field));
    if (invalid.length) {
      event.preventDefault();
      event.stopImmediatePropagation();
      invalid.forEach(shake);
      invalid[0].input.focus(); // focus also reads the linked error
    } else if (onSubmit) {
      event.preventDefault();
      onSubmit(new FormData(form), form);
    }
  }, { signal });

  function reset() {
    fields.forEach((field) => {
      field.dirty = false;
      field.root.dataset.state = 'idle';
      field.input.removeAttribute('aria-invalid');
      if (field.error.id) describe(field.input, field.error.id, false);
    });
  }
  form.addEventListener('reset', reset, { signal });

  return {
    /** Checks every field; true when all are valid. */
    validate: () => fields.map(check).every((message) => !message),
    destroy() { reset(); ac.abort(); form.noValidate = hadNoValidate; },
  };
});
