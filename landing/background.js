/* The pale pattern behind the top of the page. Its controls light up now and then, near the
   pointer, and in a wave when the Small Replies button is done. */
import { drawField } from './bits.js?v=2';
import { prefersReducedMotion } from './motion.js';

const gap = (x, y, box) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
const within = (x, y, r, box) => x - r > box.left && x + r < box.right && y - r > box.top && y + r < box.bottom;
const onPage = ({ left, right, top, bottom }) => ({ left, right, top: top + scrollY, bottom: bottom + scrollY });

export function setupBackground(svg, hero, pause) {
  let free = []; // the controls that can light up, because no text is on them
  let size = '';

  /** The lines of text, not their boxes, so controls can light up close to them. */
  function boxes() {
    const text = [...hero.querySelectorAll('h1, .lead')].flatMap((one) => {
      const range = document.createRange();
      range.selectNodeContents(one);
      return [...range.getClientRects()];
    });
    const rest = [...hero.querySelectorAll('.ways, .get .code, .get__more, .duel, .pause'), ...document.querySelectorAll('.nav > *')];
    return [...text, ...rest.map((one) => one.getBoundingClientRect())].filter((box) => box.width).map(onPage);
  }
  function draw() {
    const width = document.documentElement.clientWidth;
    const small = width < 700;
    const height = Math.round(hero.getBoundingClientRect().bottom + scrollY + (small ? 40 : 70));
    if (size === `${width} ${height}`) return;
    size = `${width} ${height}`;
    svg.style.height = `${height}px`;
    const around = boxes();
    const card = onPage(hero.querySelector('.duel').getBoundingClientRect());
    const bits = drawField(svg, {
      width, height, sizes: small ? [20, 15, 10] : [34, 26, 18, 12],
      skip: (x, y, r) => within(x, y, r * 1.4, card), // nobody would see it there
    });
    free = bits.filter((bit) => bit.y < height * 0.9 && !around.some((box) => gap(bit.x, bit.y, box) < bit.r * 1.4));
  }

  function light(bit, hold, wait = 0) {
    setTimeout(() => {
      bit.element.classList.add('on');
      clearTimeout(bit.timer);
      bit.timer = setTimeout(() => bit.element.classList.remove('on'), hold);
    }, wait);
  }

  /* By itself, until someone pauses it */
  let paused = false;
  let seen = true;
  let busy = false; // while the button works, so that its wave stands out
  let rest;
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }).observe(svg);
  setInterval(() => {
    if (paused || busy || !seen || document.hidden || prefersReducedMotion() || !free.length) return;
    light(free[Math.floor(Math.random() * free.length)], 1600);
  }, 380);
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.classList.toggle('paused', paused);
    pause.querySelector('span').textContent = paused ? 'Play background' : 'Pause background';
  });

  /* Near the pointer, or where you tap */
  const near = (x, y, reach) => {
    for (const bit of free) if (Math.hypot(bit.x - x, bit.y - y) < reach) light(bit, 900);
  };
  let asked = false;
  addEventListener('pointermove', ({ pointerType, pageX, pageY }) => {
    if (pointerType !== 'mouse' || asked || !seen) return;
    asked = true;
    requestAnimationFrame(() => { asked = false; near(pageX, pageY, 85); });
  }, { passive: true });
  addEventListener('pointerdown', ({ pointerType, pageX, pageY }) => {
    if (seen && pointerType !== 'mouse') near(pageX, pageY, 110);
  });

  // The text has to have its own font before its lines can be measured.
  document.fonts.ready.then(() => {
    draw();
    const resized = new ResizeObserver(draw);
    resized.observe(hero);
    resized.observe(document.body); // the hero stops growing on wide windows, but the pattern does not
    setTimeout(() => svg.classList.remove('backdrop--new'), 1500);
  });

  return {
    /** Keeps still while the button works. */
    hush() { clearTimeout(rest); busy = true; },
    /** Sends a wave of color out from an element. */
    wave(element) {
      const { left, right, top, bottom } = onPage(element.getBoundingClientRect());
      for (const bit of free) {
        const away = Math.hypot(bit.x - (left + right) / 2, bit.y - (top + bottom) / 2);
        light(bit, 1100, prefersReducedMotion() ? 0 : away * 0.9);
      }
      clearTimeout(rest);
      rest = setTimeout(() => { busy = false; }, 3500);
    },
  };
}
