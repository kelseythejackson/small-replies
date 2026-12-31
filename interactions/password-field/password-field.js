import { announce, describe, ensureId } from '../../shared/a11y.js';
import { messagesFor } from '../../shared/messages.js';
import { lacks, managedForms, once } from '../../shared/setup.js';

/** The requirements in the list, each a regular expression that has to match somewhere in the password. */
function readRules(root) {
  return [...root.querySelectorAll('[data-reply-rule]')].flatMap((item) => {
    try {
      return [{ item, pattern: new RegExp(item.dataset.replyRule, 'u') }];
    } catch (error) {
      // Skipped rather than unmet, so a typo of ours cannot lock anyone out.
      console.warn(`data-reply-rule="${item.dataset.replyRule}" is skipped: ${error.message}`, item);
      return [];
    }
  });
}

/**
 * Checks off each requirement while people type, and lets them see what they typed.
 * Nothing turns red until they leave the field. Unmet requirements make the input
 * invalid for the browser, so they also stop a plain form or a validated form.
 * Check the password again on the server.
 * @param {HTMLElement} root contains a .reply-input; the button and the list are optional
 */
export const createPasswordField = once(function createPasswordField(root, { messages } = {}) {
  const text = messagesFor('passwordField', {
    show: 'Show',
    hide: 'Hide',
    showLabel: 'Show password',
    hideLabel: 'Hide password',
    shown: 'Password is visible',
    hidden: 'Password is hidden',
    met: 'met',
    unmet: 'not met',
    progress: (met, total) => `${met} of ${total} requirements met`,
    error: 'This password doesn’t meet every requirement yet.',
  }, messages);
  const input = root.querySelector('.reply-input');
  const button = root.querySelector('.reply-password-field__reveal');
  const list = root.querySelector('.reply-password-field__rules');
  const ac = new AbortController();
  const { signal } = ac;
  let timer;
  let spokenCount = 0;
  let flagged = false; // aria-invalid is ours

  const rules = readRules(root).map((rule) => {
    const status = document.createElement('span'); // color and icon are not enough
    status.className = 'reply-sr-only';
    rule.item.append(status);
    return { ...rule, status };
  });
  if (list) describe(input, ensureId(list, 'reply-rules'), true);

  /** Checks every requirement. Returns how many are met. */
  function check() {
    let count = 0;
    for (const { item, pattern, status } of rules) {
      const met = pattern.test(input.value);
      count += met;
      item.toggleAttribute('data-met', met);
      status.textContent = `, ${met ? text.met : text.unmet}`;
    }
    const open = input.value !== '' && count < rules.length; // whether it may be empty is up to `required`
    input.setCustomValidity(open ? text.error : '');
    if (!open && flagged) {
      flagged = false;
      input.removeAttribute('aria-invalid');
    }
    return count;
  }

  // Capture, so a validated form on the same input already sees the new result.
  root.addEventListener('input', (event) => {
    if (event.target !== input) return;
    const count = check();
    clearTimeout(timer);
    // After a pause, and only when something changed.
    timer = setTimeout(() => {
      if (count !== spokenCount) announce(text.progress(count, rules.length));
      spokenCount = count;
    }, 1000);
  }, { signal, capture: true });

  root.addEventListener('focusout', (event) => {
    if (root.contains(event.relatedTarget)) return; // to the Show button
    clearTimeout(timer);
    if (managedForms.has(input.form) && root.matches('.reply-field')) return; // the form does the rest
    if (!input.validity.customError || flagged) return;
    flagged = true;
    input.setAttribute('aria-invalid', 'true');
    announce(text.error);
  }, { signal });

  let visible = false;
  function setVisible(on) {
    visible = on;
    input.type = on ? 'text' : 'password';
    // As plain text, some browsers would send it to an online spell checker.
    if (on) input.setAttribute('spellcheck', 'false');
    else input.removeAttribute('spellcheck');
    if (!button) return;
    button.textContent = on ? text.hide : text.show;
    button.setAttribute('aria-label', on ? text.hideLabel : text.showLabel);
  }
  button?.addEventListener('mousedown', (event) => event.preventDefault(), { signal }); // keeps the cursor in the field
  button?.addEventListener('click', () => {
    setVisible(!visible);
    announce(visible ? text.shown : text.hidden);
  }, { signal });

  document.addEventListener('submit', (event) => {
    if (visible && event.target === input.form) setVisible(false); // or browsers may remember it like any other text
  }, { signal, capture: true });
  document.addEventListener('reset', (event) => {
    if (event.target !== input.form) return;
    setTimeout(() => { // the value is cleared after the event
      if (signal.aborted) return;
      clearTimeout(timer);
      setVisible(false);
      spokenCount = check();
    });
  }, { signal });

  setVisible(false);
  spokenCount = check();
  return {
    update() { spokenCount = check(); },
    destroy() {
      ac.abort();
      clearTimeout(timer);
      setVisible(false);
      button?.removeAttribute('aria-label');
      input.setCustomValidity('');
      if (flagged) input.removeAttribute('aria-invalid');
      if (list) describe(input, list.id, false);
      rules.forEach(({ item, status }) => {
        status.remove();
        item.removeAttribute('data-met');
      });
    },
  };
}, lacks('.reply-input'));
