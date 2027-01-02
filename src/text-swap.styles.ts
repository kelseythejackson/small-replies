// How the text swap looks and moves. What it does is in text-swap.ts, which also does not start it with reduced motion.
import { css } from 'lit';

export const styles = css`
  /* Only the fill, so the text keeps its place and the underline of a link stays. */
  .covered { -webkit-text-fill-color: transparent; forced-color-adjust: none; }

  /* Takes no room. The letters are placed from here. */
  .letters { position: absolute; pointer-events: none; user-select: none; -webkit-user-select: none; }
  /* Clips only up and down, as some letters lean out sideways. Some also reach out of their line, so there is room around it. */
  .letter { --room: 0.15em; position: absolute; margin-top: calc(var(--room) * -1); padding-block: var(--room); overflow-y: clip; white-space: pre; text-indent: 0; }
  .now, .next { display: block; }
  .next { position: absolute; inset: var(--room) 0; translate: 0 calc(100% + var(--room) * 2); }
  .swapped .now { translate: 0 calc(-100% - var(--room) * 2); }
  .swapped .next { translate: 0 0; }

  @media (prefers-reduced-motion: no-preference) {
    .now, .next { transition: translate 0.45s var(--delay) cubic-bezier(0.16, 1, 0.3, 1); }
  }
`;
