// How the reorder list looks and moves. What it does is in reorder-list.ts.
import { css } from 'lit';

export const listStyles = css`
  :host { position: relative; display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  .list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }

  /* Where the row will land. --top and --height come from the element. */
  .slot {
    position: absolute;
    inset: 0 0 auto;
    box-sizing: border-box;
    height: var(--height);
    translate: 0 var(--top);
    border: 2px solid var(--reply-accent, light-dark(#6547c7, #a78bfa));
    border-radius: 12px;
    background: color-mix(in srgb, var(--reply-accent, light-dark(#6547c7, #a78bfa)) 14%, transparent);
  }
  .slot[hidden] { display: none; }
  .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (prefers-reduced-motion: no-preference) {
    .slot { transition: translate 0.25s cubic-bezier(0.3, 0, 0.1, 1); }
  }
`;

export const itemStyles = css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }

  .row {
    position: relative;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    min-height: 48px;
    padding-inline-end: 4px;
    border-radius: 12px;
    background: color-mix(in srgb, currentColor 6%, transparent);
    transition: background-color 0.2s, box-shadow 0.2s;
  }
  .content { flex: 1; min-width: 0; padding-block: 8px; overflow-wrap: anywhere; }

  /* The list sets these. */
  .row[data-state='lifted'], .row[data-state='landing'] { z-index: 1; background: var(--reply-surface, light-dark(#ffffff, #2a2735)); }
  .row[data-state='lifted'] { box-shadow: 0 10px 24px -6px rgb(0 0 0 / 0.3); }

  button {
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 10px;
    background: none;
    color: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible { outline: 2px solid var(--reply-focus, light-dark(#1f5fd6, #8ab4ff)); outline-offset: -4px; }
  svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; opacity: 0.65; }
  .handle { cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  .row[data-state='lifted'] .handle { cursor: grabbing; }
  @media (hover: hover) { button:hover svg { opacity: 1; } }
  [aria-disabled='true'] { cursor: default; }
  button[aria-disabled='true'] svg { opacity: 0.25; }
  .steps { display: flex; }
  .steps[hidden], .hint { display: none; }

  @media (prefers-reduced-motion: no-preference) {
    .row { transition: background-color 0.2s, box-shadow 0.2s, rotate 0.2s; }
    .row[data-state='away'] { transition: translate 0.25s cubic-bezier(0.3, 0, 0.1, 1); }
    .row[data-state='lifted'] { rotate: -1deg; }
  }
  @media (forced-colors: active) { .row { border: 1px solid; } }
`;
