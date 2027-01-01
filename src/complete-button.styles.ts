// How the Complete button looks and moves. What it does is in complete-button.ts.
// Everything outside "no-preference" also holds with reduced motion: colors and fades only, and no change of size or place.
import { css } from 'lit';

const base = css`
  :host { display: inline-flex; flex-direction: column; align-items: flex-start; }
  :host([hidden]) { display: none; }

  button {
    --size: var(--reply-size, 52px);
    --surface: var(--reply-surface, light-dark(#2b1d57, #f3eefc));
    --text: var(--reply-text, light-dark(#ffffff, #2b1d57));
    --success: var(--reply-success, #15803d);
    --on-success: var(--reply-on-success, #ffffff);
    --smooth: cubic-bezier(0.65, 0, 0.35, 1);
    --bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
    position: relative;
    isolation: isolate;
    display: grid;
    place-items: center;
    min-width: var(--size);
    height: var(--size);
    padding: 0 calc(var(--size) * 0.54);
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    outline: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  button[aria-disabled='true'] { cursor: default; }
  button > * { grid-area: 1 / 1; }

  /* The shape people see. Only this changes size. The button keeps its place, so nothing next to it moves. */
  .pill {
    position: absolute;
    grid-area: auto; /* or it would be placed inside the padding */
    z-index: -1;
    inset-block: 0;
    left: 50%;
    box-sizing: border-box;
    width: 100%;
    translate: -50% 0;
    overflow: hidden;
    border-radius: 14px;
    background: var(--surface);
    transition: background-color 0.25s;
  }
  [data-state='success'] .pill { background: var(--success); }
  button:focus-visible .pill { outline: 2px solid var(--reply-focus, light-dark(#1f5fd6, #8ab4ff)); outline-offset: 3px; }

  .label { white-space: nowrap; transition: opacity 0.25s 0.2s; }
  [data-state='loading'] .label, [data-state='success'] .label { opacity: 0; transition: opacity 0.18s; }

  .spinner, .check { opacity: 0; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; transition: opacity 0.2s; }
  .spinner { width: calc(var(--size) * 0.385); stroke-width: 2.4; }
  .track { stroke-opacity: 0.2; }
  [data-state='loading'] .spinner { opacity: 1; animation: pulse 1.6s ease-in-out infinite; transition-delay: 0.2s; }
  .check { width: calc(var(--size) * 0.54); color: var(--on-success); stroke-width: 3; stroke-dasharray: 1; }
  [data-state='success'] .check { opacity: 1; transition-delay: 0.1s; }

  /* As wide as the button, so a long message does not push it aside. */
  .error { width: 0; min-width: 100%; margin: 8px 0 0; text-align: center; color: var(--reply-danger, light-dark(#bd2a1c, #ff9385)); font-size: 0.875em; line-height: 1.4; }
  .error:empty { display: none; }
  .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (hover: hover) {
    button:hover:not([aria-disabled='true']) .pill { background: color-mix(in oklab, var(--surface), var(--text) 14%); }
  }
  @media (prefers-reduced-motion: no-preference) {
    button { transition: scale 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
    button:active:not([aria-disabled='true']) { scale: 0.97; }
    [data-state='loading'] .spinner { animation: turn 0.9s linear infinite; }
    .check { stroke-dashoffset: 1; }
    [data-state='success'] .check { stroke-dashoffset: 0; transition: opacity 0.1s 0.1s, stroke-dashoffset 0.4s 0.15s var(--smooth); }
  }
  @media (forced-colors: active) {
    .pill { border: 1px solid ButtonText; }
    .check { color: ButtonText; }
  }
  @keyframes turn { to { rotate: 1turn; } }
  @keyframes pulse { 50% { opacity: 0.35; } }
`;

/** Folds into a ring. An arc runs around its edge, then it fills. */
const circle = css`
  [data-appearance='circle'] .pill { border-radius: calc(var(--size) / 2); }
  @media (prefers-reduced-motion: no-preference) {
    [data-appearance='circle'] .pill { transition: width 0.5s var(--smooth), background-color 0.25s; }
    [data-appearance='circle']:is([data-state='loading'], [data-state='success']) .pill { width: var(--size); }
    [data-appearance='circle'][data-state='loading'] .pill { background: transparent; transition-delay: 0s, 0.3s; }
    [data-appearance='circle'] .spinner { width: var(--size); color: var(--surface); stroke-width: 1.3; }
    [data-appearance='circle'][data-state='loading'] .spinner { transition-delay: 0.4s; }
    [data-appearance='circle'][data-state='success'] .pill { animation: pop 0.4s var(--bounce); }
  }
  @keyframes pop { 40% { scale: 1.08; } }
`;

/** Folds into an empty checkbox, which gets ticked. */
const checkbox = css`
  [data-appearance='checkbox'] { --success: var(--reply-success, var(--surface)); --on-success: var(--reply-on-success, var(--text)); }
  @media (prefers-reduced-motion: no-preference) {
    [data-appearance='checkbox'] .pill { border: 2px solid var(--surface); transition: width 0.45s var(--smooth), inset-block 0.45s var(--smooth), background-color 0.25s, border-color 0.25s; }
    [data-appearance='checkbox']:is([data-state='loading'], [data-state='success']) .pill { inset-block: calc(var(--size) * 0.1); width: calc(var(--size) * 0.8); }
    [data-appearance='checkbox'][data-state='loading'] .pill { background: transparent; transition-delay: 0s, 0s, 0.15s, 0s; }
    [data-appearance='checkbox'][data-state='success'] .pill { border-color: var(--success); animation: tick 0.4s 0.1s var(--bounce); }
    [data-appearance='checkbox'] .spinner { width: calc(var(--size) * 0.35); color: var(--surface); }
  }
  @keyframes tick { 40% { scale: 1.12; } }
`;

/** Keeps its label while color fills it from the left. */
const fill = css`
  [data-appearance='fill'] {
    --surface: var(--reply-surface, light-dark(#ece6fa, #2c2542));
    --text: var(--reply-text, light-dark(#2b1d57, #f3eefc));
    --bar: color-mix(in oklab, var(--surface), light-dark(#6547c7, #a78bfa) 32%);
  }
  [data-appearance='fill'][data-state='loading'] .label { opacity: 1; }
  [data-appearance='fill'][data-state='loading'] .spinner { opacity: 0; animation: none; }
  [data-appearance='fill'] .pill::before { content: ''; position: absolute; inset: 0; background: var(--bar); opacity: 0; transition: opacity 0.3s; }
  [data-appearance='fill'][data-state='loading'] .pill::before { opacity: 1; animation: pulse 1.6s ease-in-out infinite; }
  @media (prefers-reduced-motion: no-preference) {
    [data-appearance='fill'][data-state='success'] .pill { background: var(--surface); }
    [data-appearance='fill'] .pill::before { transform: scaleX(0); transform-origin: left; transition: opacity 0.3s, transform 0s 0.3s; }
    [data-appearance='fill'][data-state='loading'] .pill::before { animation: none; transform: scaleX(0.88); transition: transform 5s cubic-bezier(0.1, 0.75, 0.25, 1); }
    [data-appearance='fill'][data-state='success'] .pill::before { background: var(--success); opacity: 1; transform: scaleX(1); transition: transform 0.35s cubic-bezier(0.3, 0, 0.2, 1), background-color 0.25s 0.15s; }
    [data-appearance='fill'][data-state='success'] .check { transition-delay: 0.3s, 0.35s; }
  }
`;

/** Only a word and a line. The line paces back and forth, then a check takes the place of the word. */
const underline = css`
  [data-appearance='underline'] {
    --text: var(--reply-text, light-dark(#2b1d57, #f3eefc));
    --on-success: var(--reply-success, light-dark(#15803d, #5fd38a));
    padding: 0 calc(var(--size) * 0.2);
    font-size: 1.12em;
  }
  [data-appearance='underline'] .pill, [data-appearance='underline']:hover:not([aria-disabled='true']) .pill {
    inset-block: auto calc(var(--size) * 0.17);
    width: calc(100% - var(--size) * 0.4);
    height: 2px;
    border: 0;
    background: var(--text);
    transition: opacity 0.2s;
  }
  [data-appearance='underline'][data-state='loading'] .label { opacity: 0.8; }
  [data-appearance='underline'][data-state='loading'] .spinner { opacity: 0; animation: none; }
  [data-appearance='underline'][data-state='loading'] .pill { animation: pulse 1.6s ease-in-out infinite; }
  [data-appearance='underline'][data-state='success'] .pill { opacity: 0; }
  [data-appearance='underline'] .check { width: calc(var(--size) * 0.65); }
  [data-appearance='underline']:focus-visible { border-radius: 8px; outline: 2px solid var(--reply-focus, light-dark(#1f5fd6, #8ab4ff)); }
  [data-appearance='underline']:focus-visible .pill { outline: none; }
  @media (prefers-reduced-motion: no-preference) {
    [data-appearance='underline'] .pill, [data-appearance='underline']:hover:not([aria-disabled='true']) .pill { transition: width 0.4s var(--smooth), opacity 0.2s; }
    [data-appearance='underline']:hover:not([aria-disabled='true']) .pill { width: calc(100% - var(--size) * 0.1); }
    [data-appearance='underline'][data-state='loading'] .pill { width: 20px; animation: pace 1.4s 0.35s ease-in-out infinite; }
    [data-appearance='underline'][data-state='success'] .pill { width: 0; }
  }
  @keyframes pace { 25% { translate: calc(-50% + 30px) 0; } 75% { translate: calc(-50% - 30px) 0; } }
`;

/** Goes down when pressed, stays down while it works, and pops back up. */
const key = css`
  [data-appearance='key'] {
    --surface: var(--reply-surface, #6547c7);
    --text: var(--reply-text, #ffffff);
    --edge: color-mix(in oklab, var(--surface), #000000 35%);
    margin-bottom: 6px;
  }
  [data-appearance='key'][data-state='success'] { --edge: color-mix(in oklab, var(--success), #000000 35%); }
  [data-appearance='key'] .pill { box-shadow: 0 6px 0 var(--edge); }
  @media (prefers-reduced-motion: no-preference) {
    [data-appearance='key']:active:not([aria-disabled='true']) { scale: none; }
    [data-appearance='key'] .pill { transition: translate 0.12s, box-shadow 0.12s, background-color 0.25s; }
    [data-appearance='key'] :is(.label, .spinner) { translate: 0 0; transition: opacity 0.2s, translate 0.12s; }
    [data-appearance='key']:is(:active:not([aria-disabled='true']), [data-state='loading']) .pill { translate: -50% 5px; box-shadow: 0 1px 0 var(--edge); }
    [data-appearance='key']:is(:active:not([aria-disabled='true']), [data-state='loading']) :is(.label, .spinner) { translate: 0 5px; }
    [data-appearance='key'][data-state='success'] .pill { transition: translate 0.4s var(--bounce), box-shadow 0.4s var(--bounce), background-color 0.2s; }
  }
`;

export const styles = [base, circle, checkbox, fill, underline, key];
