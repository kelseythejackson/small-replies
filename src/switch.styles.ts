// How the switch looks and moves. What it does is in switch.ts.
// Everything outside "no-preference" also holds with reduced motion: the thumb jumps, and colors fade.
import { css } from 'lit';

export const styles = css`
  :host {
    --size: var(--reply-size, 52px);
    --gap: calc(var(--size) * 3 / 52); /* around the thumb */
    --far: calc(var(--size) * 25 / 52); /* from the thumb to the other end */
    --near: calc(var(--size) * 19 / 52); /* the same, while it stretches */
    display: inline-block;
    max-width: 100%;
  }
  :host([hidden]) { display: none; }

  /* When the element is made wider, the label and the switch go to opposite ends. */
  label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .label { min-width: 0; overflow-wrap: anywhere; }

  .track {
    position: relative;
    flex: none;
    width: var(--size);
    height: calc(var(--size) * 30 / 52);
    border-radius: 999px;
    background: color-mix(in srgb, currentColor 55%, transparent);
    transition: background-color 0.25s;
  }
  .track:has(:checked) { background: var(--reply-accent, light-dark(#6547c7, #a78bfa)); }
  .track:has(:focus-visible) { outline: 2px solid var(--reply-focus, light-dark(#1f5fd6, #8ab4ff)); outline-offset: 3px; }

  /* The real checkbox. It lies over the track. */
  input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }

  /* Both its ends are set, so it can stretch, and it also works from right to left. */
  .thumb {
    position: absolute;
    inset-block: var(--gap);
    inset-inline: var(--gap) var(--far);
    border-radius: 999px;
    background: light-dark(#ffffff, #1b1140);
    pointer-events: none;
  }
  :checked + .thumb { inset-inline: var(--far) var(--gap); }

  :host(:disabled) label { opacity: 0.5; cursor: default; }

  @media (prefers-reduced-motion: no-preference) {
    .thumb { transition: inset-inline 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
    label:is(:active, .held) :enabled + .thumb { inset-inline-end: var(--near); transition: inset-inline 0.2s cubic-bezier(0.3, 0, 0.1, 1); }
    label:is(:active, .held) :enabled:checked + .thumb { inset-inline: var(--near) var(--gap); }
  }

  @media (forced-colors: active) {
    .track { forced-color-adjust: none; background: ButtonText; }
    .track:has(:checked) { background: Highlight; }
    .track:has(:focus-visible) { outline-color: Highlight; }
    .track:has(:disabled) { background: GrayText; }
    .thumb { background: Canvas; }
  }
`;
