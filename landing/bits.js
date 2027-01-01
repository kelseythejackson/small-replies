/* The illustration: small interface controls packed into letters and heaps.
   Each one is drawn around 0,0, about 20 units in radius, and has an "on" state. */
const petals = (count, outer, inner) => {
  const points = Array.from({ length: count * 2 }, (_, i) => {
    const angle = (i * Math.PI) / count;
    const r = i % 2 ? inner : outer;
    return `${(Math.sin(angle) * r).toFixed(1)} ${(-Math.cos(angle) * r).toFixed(1)}`;
  });
  return `M${points.join('L')}Z`;
};
const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0-9V-19" transform="rotate(${i * 30})"/>`).join('');

const drawings = {
  toggle: '<rect class="a" x="-27" y="-15" width="54" height="30" rx="15"/><circle class="b slide" cx="-12" r="10"/>',
  check: '<rect class="a" x="-18" y="-18" width="36" height="36" rx="9"/><path class="mark" pathLength="1" d="M-9 1l6 7 12-14"/>',
  radio: '<circle class="a" r="19"/><circle class="b" r="12"/><circle class="dot" r="5.5"/>',
  heart: '<path class="a beat" d="M0 18S-20 7-20-6A10.5 10.5 0 0 1 0-10 10.5 10.5 0 0 1 20-6C20 7 0 18 0 18Z"/>',
  plus: '<circle class="a" r="19"/><path class="turn45" stroke-width="3.5" d="M0-9V9M-9 0H9"/>',
  badge: `<g class="turn"><path class="a" d="${petals(12, 21, 16)}"/><circle class="b" r="9"/><circle class="dot" r="3"/></g>`,
  loader: `<g class="turn"><circle class="a" r="21"/>${rays}<circle class="b" r="5"/></g>`,
  cursor: '<path class="a nudge" d="M-13-18L17-3 4 3-2 17Z"/>',
  slider: '<rect class="a" x="-28" y="-7" width="56" height="14" rx="7"/><circle class="b slide" cx="-12" r="12"/>',
  typing: '<rect class="a" x="-25" y="-14" width="50" height="28" rx="14"/><circle class="b hop" cx="-12" r="4"/><circle class="b hop" cx="0" r="4"/><circle class="b hop" cx="12" r="4"/>',
  bell: '<g class="swing"><circle class="b" cy="14" r="5"/><path class="a" d="M-17 12C-11 6-14-3-11-9A11 11 0 0 1 11-9C14-3 11 6 17 12Z"/></g>',
  bubble: '<path class="a" d="M-20-10a7 7 0 0 1 7-7h26a7 7 0 0 1 7 7V4a7 7 0 0 1-7 7H-3l-9 9v-9h-1a7 7 0 0 1-7-7Z"/><path d="M-10-7H10M-10 1H3"/>',
  key: '<rect class="a" x="-19" y="-18" width="38" height="38" rx="8"/><rect class="b press" x="-13" y="-16" width="26" height="25" rx="6"/><path class="press" d="M-6-3.5H6M1-8.5l5 5-5 5"/>',
  star: `<path class="a turn" d="${petals(5, 21, 10)}"/>`,
};
const wide = new Set(['toggle', 'slider', 'typing']);
/* The pointer only meets one clear area that never moves. If it met the parts, one sliding
   under a still pointer would count as a new hover, and switch the control back and forth. */
const hitArea = (kind) => (wide.has(kind)
  ? '<rect x="-28" y="-15" width="56" height="30" rx="15" fill="none" stroke="none" pointer-events="all"/>'
  : '<circle r="21" fill="none" stroke="none" pointer-events="all"/>');
export const shapes = Object.fromEntries(Object.entries(drawings).map(([kind, drawing]) => [kind, `<g pointer-events="none">${drawing}</g>${hitArea(kind)}`]));
const kinds = Object.keys(shapes);

/* Seeded, so the artwork is the same on every visit. */
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fills an area with controls: large ones first, then smaller ones in the gaps. */
function pack({ width, height, inside, palette, sizes, seed, spacing, atEdge = () => false }) {
  const rand = random(seed);
  const placed = [];
  // Neighbors come from a grid, not the whole list: this runs before the page can respond.
  const cell = sizes[0] * 2 * spacing;
  const grid = new Map();
  const at = (n) => Math.floor(n / cell);
  const isTaken = (x, y, r) => {
    for (let i = at(x) - 1; i <= at(x) + 1; i++) {
      for (let j = at(y) - 1; j <= at(y) + 1; j++) {
        if (grid.get(i * 1000 + j)?.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + r) * spacing)) return true;
      }
    }
    return false;
  };
  let last = '';
  for (const r of sizes) {
    const tries = Math.round((width * height) / (r * r)) * 9;
    for (let i = 0; i < tries; i++) {
      const x = rand() * width;
      const y = rand() * height;
      if (isTaken(x, y, r) || !inside(x, y, r)) continue;
      // Cream disappears into the page, so keep it away from the outline.
      const edge = atEdge(x, y, r);
      const colors = palette(x).filter((c) => !edge || c !== 'cream');
      const a = colors[Math.floor(rand() * colors.length)];
      let b = colors[Math.floor(rand() * colors.length)];
      if (b === a) b = edge ? colors[(colors.indexOf(a) + 1) % colors.length] : 'cream';
      let kind = kinds[Math.floor(rand() * kinds.length)];
      if (kind === last) kind = kinds[(kinds.indexOf(kind) + 5) % kinds.length];
      last = kind;
      const bit = { x, y, r, a, b, kind, tilt: Math.round(rand() * 70 - 35) };
      rand(); // Unused, but dropping it would shuffle the artwork away from the blanks in index.html.
      const key = at(x) * 1000 + at(y);
      placed.push(bit);
      if (grid.has(key)) grid.get(key).push(bit);
      else grid.set(key, [bit]);
    }
  }
  return placed;
}

const draw = ({ x, y, r, a, b, kind, tilt }) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt}) scale(${(r / 20).toFixed(2)})"><g class="bit" data-x="${Math.round(x)}" style="--a:var(--c-${a});--b:var(--c-${b})">${shapes[kind]}</g></g>`;

/* ---- Letters, as center lines drawn with a thick stroke ---- */
const HALF = 62;
const arc = (cx, cy, r, from, to) => Array.from({ length: 41 }, (_, i) => {
  const angle = ((from + ((to - from) * i) / 40) * Math.PI) / 180;
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
});
const words = {
  click: {
    width: 1340, height: 520,
    lines: [
      { at: arc(160, 340, 98, 52, 308) },
      { at: [[372, 20], [372, 500]] },
      { at: [[552, 180], [552, 500]] },
      { at: [[552, 74], [552, 74.1]], round: true },
      { at: arc(792, 340, 98, 52, 308) },
      { at: [[1000, 20], [1000, 500]] },
      { at: [[1010, 400], [1376, 47]], cut: true },
      { at: [[1110, 290], [1376, 668]], cut: true },
    ],
    palettes: [[330, ['pink', 'peach', 'cream', 'gold']], [470, ['lime', 'green', 'gold']], [650, ['lilac', 'pink', 'sky']], [930, ['peach', 'gold', 'pink', 'lime']], [Infinity, ['lilac', 'sky', 'green', 'pink']]],
  },
  tap: {
    width: 950, height: 620,
    lines: [
      { at: [[120, 10], [120, 318], ...arc(200, 318, 80, 180, 90), [252, 398]] },
      { at: [[8, 202], [252, 202]] },
      { at: arc(440, 300, 98, 0, 360), ring: true },
      { at: [[538, 140], [538, 460]] },
      { at: arc(788, 300, 98, 0, 360), ring: true },
      { at: [[690, 140], [690, 620]] },
    ],
    palettes: [[270, ['pink', 'peach', 'cream', 'gold']], [610, ['lime', 'green', 'gold', 'sky']], [Infinity, ['lilac', 'pink', 'sky']]],
  },
};

function distance(px, py, points) {
  let best = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(px - x1 - t * dx, py - y1 - t * dy));
  }
  return best;
}

export function drawWord(svg, name) {
  const { width, height, lines, palettes } = words[name];
  const reach = (x, y) => Math.min(...lines.map((l) => (l.cut && (y < 180 || y > 500) ? Infinity : distance(x, y, l.at))));
  const boxes = lines.map(({ at }) => {
    const xs = at.map(([x]) => x);
    const ys = at.map(([, y]) => y);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
  const isWithin = (x, y, limit) => lines.some((l, i) => {
    const [left, top, right, bottom] = boxes[i];
    if (x < left - limit || x > right + limit || y < top - limit || y > bottom + limit) return false;
    return !(l.cut && (y < 180 || y > 500)) && distance(x, y, l.at) < limit;
  });
  const bits = pack({
    width, height, seed: 18, sizes: [31, 24, 17, 11, 8], spacing: 0.78,
    atEdge: (x, y, r) => reach(x, y) > HALF - r * 1.4,
    inside: (x, y, r) => isWithin(x, y, HALF + r * 0.3),
    palette: (x) => palettes.find(([end]) => x < end)[1],
  });
  // Every piece is trimmed to the letter, so all the outlines are equally clean.
  const line = (l) => `<path d="M${l.at.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}${l.ring ? 'Z' : ''}" ${l.round ? 'stroke-linecap="round"' : ''} ${l.cut ? 'clip-path="url(#word-cut)"' : ''}/>`;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <defs>
      <clipPath id="word-cut"><rect y="180" width="${width}" height="320"/></clipPath>
      <mask id="word-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
        <g fill="none" stroke="#fff" stroke-width="${HALF * 2}" stroke-linecap="butt" stroke-linejoin="round">${lines.map(line).join('')}</g>
      </mask>
    </defs>
    <g mask="url(#word-mask)"><rect class="ground" width="${width}" height="${height}"/>${bits.map(draw).join('')}</g>`;
}

export function drawHeap(svg, width) {
  const height = 300;
  const top = (x) => 150 + 46 * Math.sin(x / 170 + 1) + 34 * Math.sin(x / 67);
  const sets = [['pink', 'peach', 'lilac'], ['lilac', 'lime', 'green'], ['peach', 'pink', 'gold', 'lilac'], ['sky', 'lilac', 'green', 'pink']];
  const bits = pack({
    width, height, seed: 7, sizes: [42, 32, 22, 13], spacing: 0.62,
    inside: (x, y, r) => y > top(x) + r * 0.4,
    palette: (x) => sets[Math.floor((x / width) * sets.length)],
  });
  svg.setAttribute('viewBox', `0 0 ${width} ${height - 20}`);
  svg.innerHTML = bits.sort((p, q) => p.y - q.y).map(draw).join('');
}

/** Fills a box of any size, but not where `skip(x, y, r)` says so. Returns the controls with their elements. */
export function drawField(svg, { width, height, sizes, skip }) {
  const sets = [['pink', 'peach', 'gold', 'lilac'], ['lime', 'green', 'gold', 'sky'], ['lilac', 'sky', 'pink'], ['peach', 'pink', 'lime', 'gold'], ['sky', 'lilac', 'green', 'pink']];
  const bits = pack({
    width, height, sizes, seed: 5, spacing: 1.12,
    inside: (x, y, r) => !skip(x, y, r),
    palette: (x) => sets[Math.floor((x / width) * sets.length)],
  });
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = bits.map(draw).join('');
  const elements = svg.querySelectorAll('.bit');
  bits.forEach((bit, i) => {
    bit.element = elements[i];
    bit.element.style.setProperty('--x', (bit.x / width).toFixed(2));
  });
  return bits;
}

/** Hover, press or tap switches a control. */
export function playable(svg) {
  const flip = (event) => event.target.closest('.bit')?.classList.toggle('on');
  svg.addEventListener('pointerover', (event) => { if (event.pointerType === 'mouse') flip(event); });
  svg.addEventListener('click', flip);
}

/** Switches every control in turn, left to right. */
export function wave(svg, length) {
  const bits = [...svg.querySelectorAll('.bit')];
  const width = svg.viewBox.baseVal.width;
  const on = bits.filter((bit) => bit.classList.contains('on')).length < bits.length / 2;
  for (const bit of bits) {
    setTimeout(() => bit.classList.toggle('on', on), (bit.dataset.x / width) * length);
  }
}
