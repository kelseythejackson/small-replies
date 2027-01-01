// How the tabs look and move. What they do is in tab-group.ts.
import { css } from 'lit';

const focus = css`var(--reply-focus, light-dark(#1f5fd6, #8ab4ff))`;

export const groupStyles = css`
  :host {
    display: block;
    min-width: 0; /* or it could not get narrower than its tabs in a grid or flexbox */
  }
  :host([hidden]) { display: none; }

  /* Many tabs scroll sideways instead of wrapping. */
  .scroll { overflow-x: auto; scrollbar-width: none; }
  .list {
    position: relative;
    display: flex;
    width: max-content;
    min-width: 100%;
    box-shadow: inset 0 -1px color-mix(in srgb, currentColor 18%, transparent);
  }

  .line {
    position: absolute;
    bottom: 0;
    left: var(--left);
    right: var(--right);
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: var(--reply-accent, light-dark(#6547c7, #a78bfa));
  }
  .line[hidden] { display: none; }

  /* The edge in front leaps ahead, and the one behind catches up, so the line stretches on its way. */
  @media (prefers-reduced-motion: no-preference) {
    .line[data-to='right'] { transition: right 0.28s cubic-bezier(0.3, 0, 0.1, 1), left 0.5s cubic-bezier(0.6, 0, 0.1, 1); }
    .line[data-to='left'] { transition: left 0.28s cubic-bezier(0.3, 0, 0.1, 1), right 0.5s cubic-bezier(0.6, 0, 0.1, 1); }
  }
  @media (forced-colors: active) { .line { background: Highlight; } }
`;

export const tabStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    min-height: 44px;
    padding: 0 16px;
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  :host([hidden]) { display: none; }
  .text { display: inline-flex; align-items: center; gap: 8px; opacity: 0.72; transition: opacity 0.2s; }
  :host([aria-selected='true']) .text { opacity: 1; }
  @media (hover: hover) { :host(:hover) .text { opacity: 1; } }
  :host([disabled]) { cursor: not-allowed; }
  :host([disabled]) .text { opacity: 0.4; }
  :host(:focus) { outline: none; }
  :host(:focus-visible) { outline: 2px solid ${focus}; outline-offset: -4px; border-radius: 8px; }
`;

export const panelStyles = css`
  :host { display: block; padding: 16px; }
  :host(:not([active])), :host([hidden]) { display: none; }
  :host(:focus) { outline: none; }
  :host(:focus-visible) { outline: 2px solid ${focus}; outline-offset: -2px; border-radius: 8px; }
`;
