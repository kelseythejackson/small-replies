// How the drop zone looks and moves. What it does is in dropzone.ts.
// Everything outside "no-preference" also holds with reduced motion: colors and fades only.
import { css } from 'lit';

export const styles = css`
  :host {
    --accent: var(--reply-accent, light-dark(#6547c7, #a78bfa));
    --success: var(--reply-success, light-dark(#15803d, #4ade80));
    --danger: var(--reply-danger, light-dark(#bd2a1c, #ff9385));
    --smooth: cubic-bezier(0.3, 0, 0.1, 1);
    display: block;
    min-width: 0;
  }
  :host([hidden]), [hidden] { display: none !important; }

  .zone {
    --line: color-mix(in srgb, currentColor 60%, transparent);
    position: relative;
    display: grid;
    align-items: center;
    box-sizing: border-box;
    min-height: 152px;
    padding: 20px;
    overflow: hidden;
    border-radius: 16px;
    background: color-mix(in srgb, currentColor 4%, transparent);
    transition: background-color 0.2s;
  }

  /* A frame of which only the corners show, until they grow and meet. */
  .frame {
    --corner: 28px;
    position: absolute;
    inset: 0;
    border: 2px solid var(--line);
    border-radius: inherit;
    pointer-events: none;
    mask: linear-gradient(#000 0 0) 0 0, linear-gradient(#000 0 0) 100% 0, linear-gradient(#000 0 0) 0 100%, linear-gradient(#000 0 0) 100% 100%;
    mask-repeat: no-repeat;
    mask-size: var(--corner) var(--corner);
    transition: border-color 0.2s;
  }
  .over .frame, [data-state='idle'] .frame, [data-state='uploading'] .frame, [data-state='success'] .frame, [data-state='error'] .frame { mask-size: 51% 51%; }
  .over { --line: var(--accent) !important; background: color-mix(in srgb, var(--accent) 12%, transparent); }
  [data-state='uploading'] { --line: var(--accent); }
  [data-state='success'] { --line: var(--success); }
  [data-state='error'] { --line: var(--danger); }

  /* What people see is under the button, which covers the whole zone. */
  .choose { position: absolute; inset: 0; z-index: 1; border: 0; border-radius: inherit; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .invite { display: grid; justify-items: center; gap: 4px; text-align: center; }
  .label { font-weight: 600; }
  .hint { font-size: 0.875em; opacity: 0.8; }
  .problem { margin: 0; color: var(--danger); font-size: 0.875em; line-height: 1.4; }
  .problem:empty { display: none; }
  .invite svg { width: 28px; height: 28px; margin-bottom: 6px; }
  @media (hover: hover) { .zone:has(.choose:hover:enabled) { background: color-mix(in srgb, currentColor 8%, transparent); } }
  .choose:disabled { cursor: not-allowed; }
  .choose:disabled ~ .invite { opacity: 0.5; }

  .file { position: relative; display: flex; align-items: center; gap: 12px; min-width: 0; }
  .file > svg { flex: none; width: 28px; height: 28px; }
  .about { flex: 1; min-width: 0; line-height: 1.4; }
  .name { display: flex; font-weight: 600; white-space: pre; }
  .start { overflow: hidden; text-overflow: ellipsis; }
  .detail { font-size: 0.875em; font-variant-numeric: tabular-nums; }
  svg { fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
  .tick { color: var(--success); stroke-width: 2.25; }
  .tick path { stroke-dasharray: 1; animation: fade 0.2s; }

  .file button {
    flex: none;
    min-width: 44px;
    min-height: 44px;
    margin: 0;
    padding: 0 10px;
    border: 0;
    border-radius: 10px;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .file button svg { display: block; width: 20px; height: 20px; margin: auto; }
  @media (hover: hover) { .file button:hover { background: color-mix(in srgb, currentColor 10%, transparent); } }
  button:focus-visible { outline: 2px solid var(--reply-focus, light-dark(#1f5fd6, #8ab4ff)); outline-offset: -4px; }

  /* The zone itself fills up. --done goes from 0 to 1. */
  .fill { position: absolute; inset: 0; background: color-mix(in srgb, var(--line) 16%, transparent); opacity: 0; transform: scaleX(var(--done)); transform-origin: left; transition: opacity 0.2s, background-color 0.3s; }
  .fill:dir(rtl) { transform-origin: right; }
  [data-state='uploading'] .fill, [data-state='success'] .fill { opacity: 1; }
  [data-state='uploading'] .fill.unknown { animation: pulse 1.6s ease-in-out infinite; }

  .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (prefers-reduced-motion: no-preference) {
    .frame { transition: border-color 0.2s, mask-size 0.4s var(--smooth); }
    .fill { transition: opacity 0.2s, background-color 0.3s, transform 0.3s ease-out; }
    .arrow { transition: translate 0.3s var(--smooth); }
    .over .arrow { translate: 0 3px; }
    .file { animation: land 0.4s cubic-bezier(0.2, 0.9, 0.2, 1); }
    .tick path { animation: draw 0.35s 0.1s ease-out backwards; }
  }
  @keyframes fade { from { opacity: 0; } }
  @keyframes pulse { 50% { opacity: 0.35; } }
  @keyframes land { from { opacity: 0; translate: 0 -14px; } }
  @keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
`;
