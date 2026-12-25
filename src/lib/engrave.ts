import { buildTooth, type Jaw } from "./tooth-shape";

/**
 * Draws a tooth the way the old dental plates were cut: lines that follow the
 * form and swell where it turns away from the light. Runs at build time only,
 * from the same generated teeth as the 3D mouth. Millimetres in, one SVG path out.
 */
const CELL = 0.12;
/** Path units per millimetre; whole numbers keep the page small. */
export const UNIT = 20;

type Point = [number, number];
type Field = Float32Array;

/** Seen from the cheek: depth, light and enamel for every cell of a small grid. */
function look(jaw: Jaw, position: number) {
  const mesh = buildTooth(jaw, position, 0.42);
  const v = mesh.full, n = mesh.fullNormals, flip = jaw === "upper" ? 1 : -1;
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < v.length; i += 3) {
    x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]);
    y0 = Math.min(y0, v[i + 1] * flip); y1 = Math.max(y1, v[i + 1] * flip);
  }
  x0 -= 0.6; y0 -= 0.6;
  const w = Math.ceil((x1 + 0.6 - x0) / CELL), h = Math.ceil((y1 + 0.6 - y0) / CELL);
  const depth = new Float32Array(w * h).fill(-99), dark = new Float32Array(w * h), root = new Float32Array(w * h);
  const light = [-0.46, -0.52, 0.72];
  for (let t = 0; t < mesh.index.length; t += 3) {
    const c = [0, 1, 2].map((k) => mesh.index[t + k] * 3);
    const px = c.map((i) => (v[i] - x0) / CELL), py = c.map((i) => (v[i + 1] * flip - y0) / CELL);
    const area = (px[1] - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (py[1] - py[0]);
    if (Math.abs(area) < 1e-6) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(...py))); y <= Math.min(h - 1, Math.max(...py)); y++)
      for (let x = Math.max(0, Math.ceil(Math.min(...px))); x <= Math.min(w - 1, Math.max(...px)); x++) {
        const b = ((x - px[0]) * (py[2] - py[0]) - (px[2] - px[0]) * (y - py[0])) / area;
        const g = ((px[1] - px[0]) * (y - py[0]) - (x - px[0]) * (py[1] - py[0])) / area;
        const a = 1 - b - g;
        if (a < -1e-4 || b < -1e-4 || g < -1e-4) continue;
        const z = a * v[c[0] + 2] + b * v[c[1] + 2] + g * v[c[2] + 2], at = y * w + x;
        if (z <= depth[at]) continue;
        depth[at] = z;
        const m = [0, 1, 2].map((k) => (a * n[c[0] + k] + b * n[c[1] + k] + g * n[c[2] + k]) * (k === 1 ? flip : 1));
        const size = Math.hypot(...m) || 1;
        dark[at] = 1 - Math.max(0, (m[0] * light[0] + m[1] * light[1] + m[2] * light[2]) / size);
        // The enamel ends in a gentle curve, higher between the teeth.
        const px_ = x0 + x * CELL, py_ = (y0 + y * CELL) * flip;
        root[at] = 0.35 - 0.05 * px_ * px_ - py_ + 0.9;
      }
  }
  return { w, h, x0, y0, depth, dark, root };
}

/** Lines where the field crosses a level, joined end to end. */
function contour(f: Field, w: number, h: number, level: number, inside?: Field): Point[][] {
  const links = new Map<number, number[]>(), at = new Map<number, Point>();
  const edge = (x: number, y: number, down: number): number => {
    const key = (y * w + x) * 2 + down, a = f[y * w + x], b = f[(y + down) * w + x + 1 - down], t = (level - a) / (b - a);
    if (!at.has(key)) at.set(key, [x + (down ? 0 : t), y + (down ? t : 0)]);
    return key;
  };
  const join = (a: number, b: number) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };
  for (let y = 0; y < h - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x, corners = [i, i + 1, i + w + 1, i + w];
      if (inside && corners.some((c) => inside[c] < -90)) continue;
      const up = corners.map((c) => f[c] > level);
      const cut: number[] = [];
      if (up[0] !== up[1]) cut.push(edge(x, y, 0));
      if (up[1] !== up[2]) cut.push(edge(x + 1, y, 1));
      if (up[3] !== up[2]) cut.push(edge(x, y + 1, 0));
      if (up[0] !== up[3]) cut.push(edge(x, y, 1));
      for (let k = 0; k + 1 < cut.length; k += 2) join(cut[k], cut[k + 1]);
    }
  const lines: Point[][] = [], used = new Set<number>();
  const walk = (start: number) => {
    const line: Point[] = [];
    let now: number | undefined = start;
    while (now !== undefined && !used.has(now)) {
      used.add(now);
      line.push(at.get(now)!);
      now = links.get(now)!.find((k) => !used.has(k));
    }
    if (line.length > 2) lines.push(line);
  };
  for (const [key, next] of links) if (next.length === 1 && !used.has(key)) walk(key);
  for (const key of links.keys()) if (!used.has(key)) { walk(key); const last = lines.at(-1); if (last) last.push(last[0]); }
  return lines;
}

/** Takes the grid's steps out of a closed line. */
const soften = (line: Point[]) => {
  let ring = line.slice(0, -1);
  for (let k = 0; k < 6; k++)
    ring = ring.map((p, i) => {
      const a = ring.at(i - 1)!, b = ring[(i + 1) % ring.length];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  return ring;
};

const every = (line: Point[], step: number) => {
  const out: Point[] = [line[0]];
  for (const p of line) if (Math.hypot(p[0] - out.at(-1)![0], p[1] - out.at(-1)![1]) >= step) out.push(p);
  if (out.at(-1) !== line.at(-1)) out.push(line.at(-1)!);
  return out;
};

function path(points: Point[], x0: number, y0: number, close: boolean) {
  let [lx, ly] = [0, 0], d = "";
  points.forEach(([x, y], i) => {
    const nx = Math.round((x * CELL + x0) * UNIT), ny = Math.round((y * CELL + y0) * UNIT);
    if (i === 0) d += `M${nx} ${ny}l`;
    else if (nx !== lx || ny !== ly) d += `${d.endsWith("l") ? "" : " "}${nx - lx} ${ny - ly}`;
    [lx, ly] = [nx, ny];
  });
  return d + (close ? "z" : "");
}

/** A line of changing thickness, as a filled shape; it breaks off where the light takes it. */
function swell(line: Point[], width: (x: number, y: number) => number, x0: number, y0: number) {
  const points = every(line, 3.2);
  let d = "", left: Point[] = [], right: Point[] = [];
  const flush = () => {
    if (left.length > 2) d += path([...left, ...right.reverse()], x0, y0, true);
    left = []; right = [];
  };
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const wide = width(p[0], p[1]) / CELL / 2, size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (wide * CELL < 0.024) return flush();
    const nx = (-(b[1] - a[1]) / size) * wide, ny = ((b[0] - a[0]) / size) * wide;
    left.push([p[0] + nx, p[1] + ny]);
    right.push([p[0] - nx, p[1] - ny]);
  });
  flush();
  return d;
}

export type Engraving = { cut: string; outline: string; neck: string; box: [number, number, number, number] };

export function engrave(jaw: Jaw, position: number): Engraving {
  const { w, h, x0, y0, depth, dark, root } = look(jaw, position);
  const sample = (f: Field, x: number, y: number) => f[Math.min(h - 1, Math.round(y)) * w + Math.min(w - 1, Math.round(x))];
  const deepest = Math.max(...depth);
  const tone = (x: number, y: number) => {
    const at = sample(depth, x, y) < -90 ? 0.8 : sample(dark, x, y);
    const isRoot = sample(root, x, y) > 0;
    // Roots behind the others lie in their shadow.
    const back = isRoot ? Math.max(0, deepest - sample(depth, x, y) - 3) * 0.05 : 0;
    return isRoot ? at * 0.95 + 0.1 + Math.min(0.4, back) : at * 0.86 - 0.16;
  };
  const round = new Float32Array(w * h), slant = new Float32Array(w * h), mask = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x, z = depth[i];
      mask[i] = z > -90 ? 1 : 0;
      round[i] = y * CELL + (jaw === "upper" ? 0.34 : -0.34) * z;
      slant[i] = (x * 0.8 + y * 0.6) * CELL + 0.2 * z;
    }
  let cut = "";
  const gap = 0.46;
  for (let level = -12; level < h * CELL + 12; level += gap)
    for (const line of contour(round, w, h, level, depth)) cut += swell(line, (x, y) => gap * Math.min(0.74, Math.max(0, tone(x, y) - 0.12) * 0.95), x0, y0);
  for (let level = -12; level < (w + h) * CELL + 12; level += 0.6)
    for (const line of contour(slant, w, h, level, depth)) cut += swell(line, (x, y) => 0.6 * Math.min(0.42, Math.max(0, tone(x, y) - 0.56) * 0.95), x0, y0);
  const outline = contour(mask, w, h, 0.5).map((line) => path(every(soften(line), 1.9), x0, y0, true)).join("");
  const neck = contour(root, w, h, 0, depth).map((line) => path(every(line, 3), x0, y0, false)).join("");
  return { cut, outline, neck, box: [x0, y0, w * CELL, h * CELL] };
}
