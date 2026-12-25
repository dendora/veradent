/**
 * Procedural teeth. Each tooth is an implicit surface (crown + roots blended
 * together) turned into a mesh with surface nets. Units are millimetres:
 * x = along the arch, y = towards the biting edge, z = towards the cheek.
 * No downloaded model: the whole set is generated in a worker.
 */

export type Jaw = "upper" | "lower";
export type ToothMesh = {
  /** Crown plus full roots. */
  full: Float32Array;
  fullNormals: Float32Array;
  /** Same vertices with the roots folded into the base of the crown. */
  crown: Float32Array;
  crownNormals: Float32Array;
  colors: Float32Array;
  index: Uint32Array;
};

type Cusp = [x: number, z: number, height: number, spread: number];
type Root = { from: [number, number, number]; to: [number, number, number]; r: number; flat?: number };
type Spec = {
  /** Width, depth and height of the crown. */
  w: number;
  d: number;
  h: number;
  kind: "incisor" | "canine" | "premolar" | "molar";
  cusps?: Cusp[];
  roots: Root[];
};

const single = (len: number, r: number, flat = 1): Root[] => [
  { from: [0, -0.6, 0], to: [0.5, -len, -0.2], r, flat },
];

/** Index 0 is the central incisor, 7 the wisdom tooth. */
export const SPECS: Record<Jaw, Spec[]> = {
  upper: [
    { kind: "incisor", w: 8.6, d: 7, h: 10.4, roots: single(12.5, 2.7) },
    { kind: "incisor", w: 6.8, d: 6, h: 9.2, roots: single(12.5, 2.2) },
    { kind: "canine", w: 7.7, d: 7.6, h: 10.2, roots: single(15.5, 2.7) },
    {
      kind: "premolar", w: 7.1, d: 9, h: 8.6,
      cusps: [[0, 2.4, 1.9, 2.3], [0, -2.5, 1.4, 2.2]],
      roots: [
        { from: [0, -0.8, 1.7], to: [0.4, -12.5, 2.9], r: 1.9 },
        { from: [0, -0.8, -1.7], to: [0.4, -12, -2.9], r: 1.8 },
      ],
    },
    {
      kind: "premolar", w: 6.8, d: 9, h: 8.2,
      cusps: [[0, 2.4, 1.7, 2.3], [0, -2.5, 1.5, 2.2]],
      roots: single(13, 2.4, 0.72),
    },
    {
      kind: "molar", w: 10.4, d: 11, h: 7.8,
      cusps: [[-2.3, 3, 1.7, 2], [2.4, 2.9, 1.6, 1.9], [-1.9, -2.9, 1.9, 2.3], [2.8, -3.1, 1.2, 1.7]],
      roots: [
        { from: [-2.3, -1, 2.3], to: [-3.4, -12, 3.6], r: 2.1 },
        { from: [2.3, -1, 2.3], to: [3.3, -11.5, 3.2], r: 1.9 },
        { from: [0, -1, -2.6], to: [0.2, -12.5, -5], r: 2.3 },
      ],
    },
    {
      kind: "molar", w: 9.8, d: 10.8, h: 7.4,
      cusps: [[-2.2, 2.9, 1.6, 2], [2.3, 2.8, 1.4, 1.9], [-1.5, -2.9, 1.7, 2.3], [2.8, -2.9, 0.9, 1.6]],
      roots: [
        { from: [-2, -1, 2.1], to: [-2.2, -11.3, 3.2], r: 2 },
        { from: [2, -1, 2.1], to: [2.9, -10.8, 2.7], r: 1.8 },
        { from: [0, -1, -2.4], to: [0.6, -11.8, -4.2], r: 2.2 },
      ],
    },
    {
      kind: "molar", w: 8.8, d: 9.8, h: 6.8,
      cusps: [[-1.9, 2.6, 1.4, 1.9], [1.9, 2.5, 1.2, 1.8], [0, -2.6, 1.5, 2.3]],
      roots: [
        { from: [-1.6, -1, 1.8], to: [-0.6, -9.3, 2.4], r: 1.9 },
        { from: [1.6, -1, 1.8], to: [2.8, -9, 1.9], r: 1.8 },
        { from: [0, -1, -2], to: [1.5, -9.6, -2.8], r: 2 },
      ],
    },
  ],
  lower: [
    { kind: "incisor", w: 5.5, d: 6, h: 8.8, roots: single(11.5, 2, 0.75) },
    { kind: "incisor", w: 6, d: 6.2, h: 9, roots: single(12.5, 2.1, 0.75) },
    { kind: "canine", w: 7, d: 7.6, h: 10.4, roots: single(14.5, 2.6, 0.85) },
    {
      kind: "premolar", w: 7.1, d: 7.8, h: 8.6,
      cusps: [[0, 1.5, 2.2, 2.5], [0, -2.4, 0.7, 1.7]],
      roots: single(13, 2.4, 0.85),
    },
    {
      kind: "premolar", w: 7.2, d: 8.2, h: 8,
      cusps: [[0, 1.9, 1.7, 2.3], [-1.3, -2.3, 1.2, 1.7], [1.6, -2.3, 1, 1.6]],
      roots: single(13.3, 2.5, 0.85),
    },
    {
      kind: "molar", w: 11.4, d: 10.4, h: 7.6,
      cusps: [[-3, 2.8, 1.5, 1.9], [0.6, 2.9, 1.4, 1.8], [3.7, 1.8, 1.1, 1.5], [-2.6, -2.7, 1.8, 2], [2.4, -2.7, 1.7, 2]],
      roots: [
        { from: [-2.6, -1, 0], to: [-3.3, -12.6, 0], r: 2.5, flat: 0.72 },
        { from: [2.6, -1, 0], to: [4.2, -12, 0], r: 2.4, flat: 0.72 },
      ],
    },
    {
      kind: "molar", w: 10.8, d: 10, h: 7.3,
      cusps: [[-2.5, 2.6, 1.5, 2], [2.5, 2.6, 1.4, 2], [-2.4, -2.6, 1.7, 2], [2.4, -2.6, 1.6, 2]],
      roots: [
        { from: [-2.3, -1, 0], to: [-2.2, -11.8, 0], r: 2.4, flat: 0.72 },
        { from: [2.3, -1, 0], to: [3.6, -11.3, 0], r: 2.2, flat: 0.72 },
      ],
    },
    {
      kind: "molar", w: 10, d: 9.3, h: 6.7,
      cusps: [[-2.3, 2.4, 1.3, 1.9], [2.2, 2.3, 1.2, 1.9], [-2.1, -2.3, 1.5, 1.9], [2.1, -2.3, 1.3, 1.9]],
      roots: [
        { from: [-1.9, -1, 0], to: [-0.6, -9.4, 0], r: 2.2, flat: 0.75 },
        { from: [1.9, -1, 0], to: [3.5, -8.8, 0], r: 2, flat: 0.75 },
      ],
    },
  ],
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

function crown(s: Spec, x: number, y: number, z: number): number {
  const t = clamp(y / s.h, -0.2, 1.1);
  const belly = Math.sin(clamp(t * 1.05 + 0.12, 0, 1) * Math.PI);
  let wx = s.w / 2;
  let wz = s.d / 2;
  let zc = z;
  let n = 2.6;
  let top: number;

  if (s.kind === "incisor") {
    wx *= mix(0.72, 1, smooth(-0.1, 0.72, t));
    wz *= mix(0.98, 0.2, smooth(0.08, 1, t));
    zc = z - mix(0, 0.9, smooth(0.1, 1, t)) + 0.35 * belly;
    n = 2.5;
    // Two shallow furrows down the front, and corners that round off.
    const furrow = 0.16 * (Math.exp(-(((x - s.w * 0.17) / 0.8) ** 2)) + Math.exp(-(((x + s.w * 0.17) / 0.8) ** 2)));
    wz -= furrow * smooth(0.3, 0.9, t) * (z > 0 ? 1 : 0);
    top = s.h - 0.055 * x * x;
  } else if (s.kind === "canine") {
    wx *= mix(0.72, 1, smooth(-0.1, 0.6, t)) * mix(1, 0.8, smooth(0.65, 1, t));
    wz *= mix(1, 0.34, smooth(0.12, 1, t));
    zc = z - mix(0, 0.7, smooth(0.1, 1, t)) + 0.4 * belly;
    n = 2.2;
    top = s.h - 0.72 * Math.sqrt(x * x + 0.35);
  } else {
    wx *= mix(0.78, 1, smooth(-0.1, 0.6, t)) * mix(1, 0.93, smooth(0.7, 1, t));
    wz *= mix(0.84, 1, smooth(-0.1, 0.4, t)) * mix(1, 0.8, smooth(0.5, 1, t));
    n = s.kind === "molar" ? 3 : 2.5;
    top = s.h - 2.1;
    for (const [cx, cz, h, r] of s.cusps ?? []) {
      top += h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
    }
    // The grooves where food gets stuck, and where fissure sealing goes.
    const inside = Math.exp(-((x / (s.w * 0.36)) ** 4) - (z / (s.d * 0.36)) ** 4);
    const long = Math.exp(-(((z - 0.25 * Math.sin(x * 0.9)) / 0.62) ** 2));
    const cross = s.kind === "molar" ? Math.exp(-(((x - 0.3 - 0.12 * z) / 0.6) ** 2)) : 0;
    top -= 0.85 * inside * Math.max(long, cross);
  }

  const r = (Math.abs(x / wx) ** n + Math.abs(zc / wz) ** n) ** (1 / n);
  const side = (r - 1) * Math.min(wx, wz) * 0.9;
  const edge = s.kind === "incisor" ? 1 : s.kind === "canine" ? 1.6 : 1.9;
  const body = smax(side, (y - top) * 0.82, edge);
  return smax(body, -(y + 1.1), 1.8);
}

function root(r: Root, x: number, y: number, z: number): number {
  const [ax, ay, az] = r.from;
  const [bx, by, bz] = r.to;
  const t = clamp((y - ay) / (by - ay), 0, 1);
  // Roots lean out first, then curve back: t² on the sideways part.
  const cx = mix(ax, bx, t * t);
  const cz = mix(az, bz, Math.sin((t * Math.PI) / 2));
  const cy = clamp(y, by, ay);
  const rad = r.r * mix(1, 0.34, t ** 1.25);
  const flat = r.flat ?? 1;
  return Math.hypot((x - cx) / flat, y - cy, z - cz) * Math.min(1, flat * 1.1) - rad * Math.min(1, flat * 1.1);
}

function field(s: Spec, x: number, y: number, z: number): number {
  let d = crown(s, x, y, z);
  if (y > 5) return d;
  let roots = Infinity;
  for (const r of s.roots) roots = roots === Infinity ? root(r, x, y, z) : smin(roots, root(r, x, y, z), 0.9);
  return smin(d, roots, 1.7);
}

const FOLD = 0.06;
const fold = (y: number) => (y < 0 ? y * FOLD : y);

function normals(pos: Float32Array, index: Uint32Array): Float32Array {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const p of [a, b, c]) {
      n[p] += nx;
      n[p + 1] += ny;
      n[p + 2] += nz;
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}

/** Naive surface nets over a regular grid. */
export function buildTooth(jaw: Jaw, position: number, cell = 0.5): ToothMesh {
  const s = SPECS[jaw][position];
  const deepest = Math.min(...s.roots.map((r) => r.to[1]));
  const x0 = -s.w / 2 - 1.6, y0 = deepest - 1.6, z0 = -s.d / 2 - 2.2;
  const nx = Math.ceil((s.w + 3.2) / cell) + 1;
  const ny = Math.ceil((s.h + 1.6 - y0) / cell) + 1;
  const nz = Math.ceil((s.d + 4.4) / cell) + 1;
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);

  const v = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) v[at(i, j, k)] = field(s, x0 + i * cell, y0 + j * cell, z0 + k * cell);

  const ids = new Int32Array(v.length).fill(-1);
  const pos: number[] = [];
  const index: number[] = [];
  const corner = new Float32Array(8);

  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = v[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
          if (corner[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let px = 0, py = 0, pz = 0, count = 0;
        for (let c = 0; c < 8; c++)
          for (const bit of [1, 2, 4]) {
            const o = c | bit;
            if (o === c || corner[c] < 0 === corner[o] < 0) continue;
            const t = corner[c] / (corner[c] - corner[o]);
            px += (c & 1) + (bit === 1 ? t : 0);
            py += ((c >> 1) & 1) + (bit === 2 ? t : 0);
            pz += (c >> 2) + (bit === 4 ? t : 0);
            count++;
          }
        ids[at(i, j, k)] = pos.length / 3;
        pos.push(x0 + (i + px / count) * cell, y0 + (j + py / count) * cell, z0 + (k + pz / count) * cell);
      }

  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (flip) index.push(a, c, b, b, c, d);
    else index.push(a, b, c, b, d, c);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const here = v[at(i, j, k)] < 0;
        if (here !== v[at(i + 1, j, k)] < 0)
          quad(ids[at(i, j - 1, k - 1)], ids[at(i, j, k - 1)], ids[at(i, j - 1, k)], ids[at(i, j, k)], !here);
        if (here !== v[at(i, j + 1, k)] < 0)
          quad(ids[at(i - 1, j, k - 1)], ids[at(i, j, k - 1)], ids[at(i - 1, j, k)], ids[at(i, j, k)], here);
        if (here !== v[at(i, j, k + 1)] < 0)
          quad(ids[at(i - 1, j - 1, k)], ids[at(i, j - 1, k)], ids[at(i - 1, j, k)], ids[at(i, j, k)], !here);
      }

  const full = new Float32Array(pos);
  const idx = new Uint32Array(index);
  const crownPos = full.slice();
  const colors = new Float32Array(full.length);
  for (let i = 0; i < full.length; i += 3) {
    const y = full[i + 1];
    // Fold the root into the neck, and pull it in so nothing peeks out behind.
    const tuck = mix(1, 0.45, smooth(0.3, -3.5, y));
    crownPos[i] = full[i] * tuck;
    crownPos[i + 1] = fold(y);
    crownPos[i + 2] = full[i + 2] * tuck;
    // Enamel, a touch warmer near the neck, then the ivory of the root.
    const neck = smooth(3.4, 0.4, y);
    const rootness = smooth(0.35, -0.5, y);
    colors[i] = mix(1, 0.94, rootness);
    colors[i + 1] = mix(mix(0.995, 0.965, neck), 0.76, rootness);
    colors[i + 2] = mix(mix(0.985, 0.91, neck), 0.5, rootness);
  }
  return { full, fullNormals: normals(full, idx), crown: crownPos, crownNormals: normals(crownPos, idx), colors, index: idx };
}
