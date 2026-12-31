// The moments that scripts/screenshots.mjs takes pictures of. It opens this page twice, with the
// library from main and with yours, and compares. Add an interaction when its look changes often.
import * as mi from '../index.js';
import { $, fixture, standIn, use } from './harness.js';

const frame = () => new Promise(requestAnimationFrame);
standIn(':active', 'test-pressed');
standIn(':hover', 'test-hovered');

const PARTWAY = 60; // ms. A fixed time, not a fraction, so a new duration shows as well as a new easing.
/** Stops everything that moves at a time in ms. Loops stop at a quarter turn. */
function freeze(ms) {
  for (const animation of document.getAnimations()) {
    const { delay, duration, iterations } = animation.effect.getComputedTiming();
    animation.pause();
    animation.currentTime = iterations === Infinity ? delay + duration / 4 : ms;
  }
}
/** Lets everything arrive, also what starts when something else ends. */
async function settle() {
  for (let i = 0; i < 5; i++) {
    document.getAnimations().filter((animation) => animation.effect.getComputedTiming().iterations !== Infinity).forEach((animation) => animation.finish());
    await frame();
  }
  freeze(0); // only loops are left
}

const shots = {};
/** A picture of where `act` ends up. */
const end = (name, set, act = () => {}) => { shots[name] = async () => { set(); await frame(); await frame(); await act(); await settle(); }; };
/** And one from partway there. `act` has to start its motion at once. */
const both = (name, set, act) => {
  end(name, set, act);
  shots[`${name}, ${PARTWAY}ms in`] = async () => { set(); await frame(); await frame(); act(); freeze(PARTWAY); };
};

let cleanup = [];
const never = () => new Promise(() => {});
const mark = (name) => () => [...fixture.querySelectorAll('button')].forEach((el) => el.classList.add(name));

end('button', () => use('button'));
end('button, hovered', () => use('button'), mark('test-hovered'));
both('button, pressed', () => use('button'), mark('test-pressed'));
end('button, focused', () => use('button'), () => $('button').focus());
end('button, disabled', () => { use('button'); fixture.querySelectorAll('button').forEach((el) => { el.disabled = true; }); });

const loadingButton = (action) => () => { use('loading-button'); mi.createLoadingButton($('button'), { action, delay: 0, minDuration: 0, resetAfter: 60_000, onError() {} }); };
const click = () => { $('button').click(); };
both('loading button, loading', loadingButton(never), click);
end('loading button, success', loadingButton(async () => {}), async () => { click(); await frame(); await frame(); });
end('loading button, error', loadingButton(async () => { throw new Error('demo'); }), async () => { click(); await frame(); await frame(); });

let menu;
const menus = () => { use('menu'); menu = mi.createMenu($('#file-menu')); cleanup.push(() => menu.destroy()); };
end('menu, closed', menus);
both('menu, open', menus, () => { menu.open(); });

let toaster;
const toasts = () => { toaster = mi.createToaster({ container: fixture }); cleanup.push(() => toaster.destroy()); };
const forever = 60_000;
both('toast, success', toasts, () => { toaster.success('Invitation sent', { duration: forever }); });
end('toast, all kinds', toasts, () => {
  toaster.error('Couldn’t send the invitation. Check your connection and try again.');
  toaster.show({ message: 'Project archived', duration: forever, action: { label: 'Undo', onClick() {} } });
  toaster.show({ message: 'Exporting report', type: 'loading' });
});
both('toast, a second one', () => { toasts(); toaster.success('First', { duration: forever }); document.getAnimations().forEach((animation) => animation.finish()); }, () => { toaster.success('Second', { duration: forever }); });

let skeleton;
const skeletons = () => { use('skeleton'); skeleton = mi.createSkeleton($('#profile'), { delay: 0, minDuration: 0 }); };
end('skeleton, loading', skeletons);
both('skeleton, ready', skeletons, () => { skeleton.set('ready'); });
end('skeleton, empty', skeletons, () => skeleton.set('empty'));
end('skeleton, error', skeletons, () => skeleton.set('error'));

const counter = () => {
  use('character-counter');
  $('.reply-character-counter__status').insertAdjacentHTML('beforeend', '<svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/></svg>');
  $('textarea').value = 'Short'; mi.createCharacterCounter($('#bio-counter'), { max: 60 });
};
const type = (value) => () => { $('textarea').value = value; $('textarea').dispatchEvent(new Event('input', { bubbles: true })); };
end('character counter', counter);
both('character counter, near the limit', counter, type('Designer, part-time beekeeper, and maker of tiny cups.'));
end('character counter, over the limit', counter, type('Designer, part-time beekeeper, and maker of tiny ceramics, mostly cups.'));

/** Puts one moment on the page, and holds it there. */
window.shoot = async (name) => {
  cleanup.forEach((undo) => undo());
  cleanup = [];
  document.activeElement?.blur();
  fixture.replaceChildren();
  await shots[name]();
};
window.shots = Object.keys(shots);
