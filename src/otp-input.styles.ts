// How the OTP input looks and moves. What it does is in otp-input.ts.
// Everything outside "no-preference" also holds with reduced motion: colors and fades only.
import { css } from 'lit';

export const styles = css`
  :host {
    --size: var(--reply-size, 52px);
    --gap: 8px;
    --accent: var(--reply-accent, light-dark(#6547c7, #a78bfa));
    --success: var(--reply-success, #15803d);
    --danger: var(--reply-danger, light-dark(#bd2a1c, #ff9385));
    --smooth: cubic-bezier(0.65, 0, 0.35, 1);
    display: block;
    min-width: 0;
    max-width: 100%;
  }
  :host([hidden]) { display: none; }

  label { display: block; width: fit-content; margin-bottom: 8px; font-weight: 500; }

  /* --count, --at and each cell's --i come from the element. */
  .row {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--count), minmax(0, 1fr));
    gap: var(--gap);
    /* Its own width and not that of the digits, or it would change while people type. */
    width: calc(var(--count) * var(--size) * 0.9 + (var(--count) - 1) * var(--gap));
    max-width: 100%;
  }
  /* The real field. It lies over the cells, so typing, pasting and filling in from a text message all work. */
  input {
    position: absolute;
    inset: 0;
    z-index: 1;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    opacity: 0;
    font-size: 16px; /* or iPhones zoom in */
    cursor: text;
  }
  input:read-only, input:disabled { cursor: default; }

  .cell {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    height: var(--size);
    border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
    border-radius: 12px;
    background: color-mix(in srgb, currentColor 4%, transparent);
    font-size: calc(var(--size) * 0.48);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    transition: background-color 0.25s, border-color 0.25s, color 0.25s;
  }
  .digit { animation: fade 0.15s; }
  .gone { opacity: 0; animation: leave 0.3s 0.5s backwards; }

  /* Shows where the next digit goes. Around all of them when the code is complete. */
  .frame {
    position: absolute;
    inset-block: -3px;
    left: calc(var(--at) * (100% + var(--gap)) / var(--count) - 3px);
    width: calc((100% - (var(--count) - 1) * var(--gap)) / var(--count) + 6px);
    box-sizing: border-box;
    border: 2px solid var(--accent);
    border-radius: 15px;
    opacity: 0;
    pointer-events: none;
  }
  .row:focus-within .frame { opacity: 1; }
  .frame.all { left: -3px; width: calc(100% + 6px); }

  [data-state='checking'] .cell { animation: pulse 1.4s ease-in-out infinite; }
  [data-state='success'] .cell { border-color: var(--success); background: var(--success); color: var(--reply-on-success, #ffffff); }
  [data-state='error'] .cell { border-color: var(--danger); color: var(--danger); }
  :host(:disabled) :is(label, .row) { opacity: 0.5; }

  .error { width: 0; min-width: 100%; margin: 8px 0 0; color: var(--danger); font-size: 0.875em; line-height: 1.4; }
  .error:empty { display: none; }
  .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (prefers-reduced-motion: no-preference) {
    .digit { animation: stamp 0.28s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .gone { animation: drop 0.35s calc(0.4s + var(--i) * 40ms) cubic-bezier(0.5, 0, 0.9, 0.5) backwards; }
    .frame { transition: left 0.25s cubic-bezier(0.3, 0, 0.1, 1), width 0.35s var(--smooth), opacity 0.15s; }
    .cell { transition: background-color 0.25s, border-color 0.25s, color 0.25s, translate 0.4s var(--smooth), scale 0.4s var(--smooth), border-radius 0.4s var(--smooth); }

    [data-state='checking'] .cell { animation: none; }
    [data-state='checking'] .digit { animation: ripple 0.9s calc(var(--i) * 80ms) ease-in-out infinite; }

    /* The cells move together into one bar. */
    [data-state='success'] .cell { translate: calc(((var(--count) - 1) / 2 - var(--i)) * var(--gap)) 0; }
    [data-state='success'] .cell:not(:first-child, .last) { border-radius: 0; scale: 1.02 1; }
    [data-state='success'] .cell:first-child { border-radius: 12px 0 0 12px; }
    [data-state='success'] .cell.last { border-radius: 0 12px 12px 0; }
    [data-state='success'] .frame.all {
      left: calc((var(--count) - 1) / 2 * var(--gap) - 3px);
      width: calc(100% - (var(--count) - 1) * var(--gap) + 6px);
      transition-duration: 0.4s;
      transition-timing-function: var(--smooth);
    }
  }
  @keyframes fade { from { opacity: 0; } }
  @keyframes leave { from { opacity: 1; } }
  @keyframes stamp { from { opacity: 0; scale: 1.7; } }
  @keyframes drop { from { opacity: 1; translate: 0 0; } to { opacity: 0; translate: 0 70%; } }
  @keyframes ripple { 30% { translate: 0 -5px; } 60% { translate: 0 0; } }
  @keyframes pulse { 50% { opacity: 0.5; } }
`;
