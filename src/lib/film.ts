/**
 * The same 32 teeth as a panoramic X-ray. The picture is computed the way film
 * works: every ray adds up how much tooth it passes through (back faces add
 * their depth, front faces take theirs away), the pulp and root canals let more
 * light through, and a second pass develops the sum into a plate.
 * One scene unit is one CSS pixel. Left and right are mirrored like in mouth.ts.
 */
import {
  AddEquation, BufferAttribute, CustomBlending, DoubleSide, Group, HalfFloatType, Matrix4, Mesh, NearestFilter, OneFactor,
  OrthographicCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, TubeGeometry, CatmullRomCurve3, Vector2, Vector3,
  WebGLRenderer, WebGLRenderTarget, Euler, BufferGeometry, SphereGeometry,
} from "three";
import { SPECS } from "./tooth-shape";
import { loadTeeth } from "./tooth-geometry";
import { TEETH, type Tooth } from "./teeth";
import type { Mouth, Options } from "./mouth";

type Piece = {
  tooth: Tooth;
  node: Group;
  material: ShaderMaterial;
  canal: ShaderMaterial;
  home: { p: Vector3; q: Quaternion };
  p: Vector3;
  q: Quaternion;
  s: number;
  gain: number;
  box: { x: number; y: number; w: number; h: number };
};

/** Millimetres between neighbours; film shows the contacts slightly overlapped. */
const TIGHT = 0.985;
/** How strongly the bite curves up at the sides, and how the roots fan out. */
const CURVE = 0.0021;

const density = (amount: number, enamel: number) =>
  new ShaderMaterial({
    side: DoubleSide, transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor,
    uniforms: { gain: { value: 1 }, unit: { value: 1 }, amount: { value: amount }, enamel: { value: enamel }, centre: { value: 0 } },
    vertexShader: /* glsl */ `
      varying float depth; varying float along; varying vec3 n;
      uniform float centre;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        depth = world.z - centre; along = position.y;
        n = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      varying float depth; varying float along; varying vec3 n;
      uniform float gain, unit, amount, enamel;
      void main() {
        float face = gl_FrontFacing ? 1.0 : -1.0;
        float crown = smoothstep(-0.6, 1.6, along) * enamel;
        float mm = depth / unit;
        float edge = pow(1.0 - min(1.0, abs(n.z)), 1.6);
        gl_FragColor = vec4(face * mm * amount * gain, edge * crown * gain, edge * (1.0 - crown) * enamel * gain, 1.0);
      }`,
  });

export function createFilm({ canvas, stage, slot, onPick, onHover, onReady }: Options): Mouth {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  if (!renderer.extensions.has("EXT_color_buffer_float") && !renderer.extensions.has("EXT_color_buffer_half_float")) {
    renderer.dispose();
    throw new Error("no float render targets");
  }
  const sum = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, samples: 4, minFilter: NearestFilter, magFilter: NearestFilter });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -4000, 4000);
  const plate = new Scene();
  const develop = new ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      sum: { value: sum.texture }, size: { value: new Vector2() }, lamp: { value: new Vector3(0, 0, 0) },
      shift: { value: 0 }, unit: { value: 8 }, middle: { value: 0 }, curve: { value: CURVE }, on: { value: 0 }, dim: { value: 0 },
    },
    vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec2 at;
      uniform sampler2D sum; uniform vec2 size; uniform vec3 lamp; uniform float shift, unit, middle, curve, on, dim;
      float hash(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.2; }
      void main() {
        vec3 film = texture2D(sum, at).rgb;
        vec2 px = at * size - size * 0.5;
        // Millimetres on the plate, measured from the bite line.
        vec2 mm = vec2(px.x - shift, px.y - middle) / unit;
        float y = mm.y - curve * mm.x * mm.x;
        float tooth = 1.0 - exp(-max(film.r, 0.0) * 0.17);
        float grain = fbm(mm * vec2(1.25, 0.8)) - 0.5;
        // Jaw bone sits around the roots and thins out towards the edge of the plate.
        float bone = smoothstep(6.0, 11.0, abs(y)) * smoothstep(36.0, 17.0, abs(y)) * smoothstep(74.0, 50.0, abs(mm.x));
        float trabeculae = 0.5 + 0.9 * (abs(fbm(mm * vec2(1.7, 1.15) + 11.0) - 0.5) - 0.08);
        float v = 0.055 + bone * (0.15 + 0.16 * trabeculae * trabeculae + 0.1 * grain);
        v *= 1.0 - 0.45 * dim;
        v = mix(v, 0.12 + tooth * 0.86, smoothstep(0.0, 0.12, tooth));
        v += film.g * 0.2 * (0.35 + tooth) + film.b * 0.05;
        v = mix(v, v * 0.9 + grain * 0.05, 0.6);
        // A lamp behind the plate follows the pointer.
        float spot = exp(-dot(px - lamp.xy, px - lamp.xy) / (lamp.z * lamp.z)) * on;
        v *= 0.86 + 0.42 * spot;
        v += spot * 0.045;
        v *= smoothstep(0.0, 0.14, at.y) * smoothstep(1.0, 0.72, at.y) * 0.92 + 0.08;
        v += (hash(at * size + 0.5) - 0.5) * 0.022;
        vec3 c = mix(vec3(0.016, 0.062, 0.088), vec3(0.075, 0.30, 0.40), smoothstep(0.0, 0.42, v));
        c = mix(c, vec3(0.52, 0.82, 0.90), smoothstep(0.34, 0.74, v));
        c = mix(c, vec3(0.96, 0.995, 1.0), smoothstep(0.7, 1.0, v));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sheet = new Mesh(new PlaneGeometry(2, 2), develop);
  sheet.frustumCulled = false;
  plate.add(sheet);

  const pieces: Piece[] = [];
  let width = 0, height = 0, unit = 8, middle = 0, span = 0, pan = 0, wantPan = 0, reach = 0;
  let picked: number | null = null, hovered: Piece | null = null, frame = 0, last = 0, visible = true, gone = false, pickedAt = 0, shownAt = 0;
  const pointer = { x: 0, y: 0, on: false };
  const lamp = { x: 0, y: 0, on: 0 };

  function layout() {
    const box = stage.getBoundingClientRect();
    [width, height] = [box.width, box.height];
    const ratio = Math.min(devicePixelRatio, coarse ? 2 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    sum.setSize(Math.round(width * ratio), Math.round(height * ratio));
    Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
    camera.updateProjectionMatrix();

    const half = SPECS.upper.reduce((n, s) => n + s.w, 0) * TIGHT;
    const style = getComputedStyle(stage);
    const px = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
    const top = px("--film-top"), bottom = px("--film-bottom");
    // Fit the height of the plate, then the width if there is room for all of it.
    unit = (height - top - bottom) / 52;
    if (width >= 768) unit = Math.min(unit, (width - 2 * px("--film-side")) / (half * 2));
    middle = (bottom - top) / 2 - 3 * unit;
    span = half * unit;
    reach = Math.max(0, span + 24 - width / 2);
    wantPan = Math.max(-reach, Math.min(reach, wantPan));

    for (const piece of pieces) {
      const { jaw, side, position } = piece.tooth;
      const dir = side === "right" ? 1 : -1, up = jaw === "upper" ? 1 : -1;
      const spec = SPECS[jaw][position];
      const fit = half / (SPECS[jaw].reduce((n, s) => n + s.w, 0) * TIGHT);
      let x = 0;
      for (let i = 0; i < position; i++) x += SPECS[jaw][i].w * TIGHT;
      x = (x + (spec.w * TIGHT) / 2) * (jaw === "lower" ? fit * 0.985 : 1);
      const y = CURVE * x * x;
      // The bite edges almost touch; roots lean back towards the hinge of the jaw.
      const lean = Math.atan(2 * CURVE * x) * 0.7 + (up < 0 ? 0.012 : 0.004) * position;
      piece.home.p.set(x * dir * unit, middle + (y + up * (spec.h + 0.35)) * unit, 0);
      const Y = new Vector3(0, -up, 0), Z = new Vector3(0, 0, 1), X = new Vector3().crossVectors(Y, Z);
      piece.home.q.setFromRotationMatrix(new Matrix4().makeBasis(X, Y, Z));
      piece.home.q.premultiply(new Quaternion().setFromAxisAngle(Z, (up > 0 ? -1 : 1) * dir * lean * (up > 0 ? 1 : 1)));
      const root = -Math.min(...spec.roots.map((r) => r.to[1]));
      piece.box = { x: piece.home.p.x, y: middle + (y + (up * (spec.h + root)) / 2) * unit, w: spec.w * unit, h: (spec.h + root) * unit };
    }
    wake();
  }

  const goalP = new Vector3(), goalQ = new Quaternion(), spin = new Quaternion(), euler = new Euler();

  function step(now: number) {
    frame = 0;
    if (gone || !visible) return;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.2);
    last = now;
    const ease = (rate: number) => (still.matches ? 1 : 1 - Math.exp(-rate * dt));
    let moving = false;
    const go = (from: number, to: number, rate: number, near: number) => {
      if (Math.abs(to - from) > near) moving = true;
      return from + (to - from) * ease(rate);
    };

    pan = go(pan, wantPan, 9, 0.3);
    // Until someone points at it, the lamp sweeps once across the plate.
    const t = still.matches ? 1 : Math.min(1, (now - shownAt) / 2600);
    if (!pointer.on && t < 1) {
      moving = true;
      lamp.x = -width * 0.6 + width * 1.2 * t;
      lamp.y = middle;
      lamp.on = Math.sin(Math.PI * t);
    } else {
      lamp.on = go(lamp.on, pointer.on ? 1 : 0.7, 5, 0.01);
      lamp.x = go(lamp.x, pointer.on ? pointer.x - width / 2 : 0, 12, 0.5);
      lamp.y = go(lamp.y, pointer.on ? height / 2 - pointer.y : middle, 12, 0.5);
    }

    for (const piece of pieces) {
      const isPicked = piece.tooth.fdi === picked;
      let goalS = unit, gain = picked === null ? 1 : 0.16;
      goalP.copy(piece.home.p);
      goalP.x += pan;
      goalQ.copy(piece.home.q);
      if (isPicked) {
        const box = stage.getBoundingClientRect(), s = slot();
        const spec = SPECS[piece.tooth.jaw][piece.tooth.position];
        const root = -Math.min(...spec.roots.map((r) => r.to[1]));
        const up = piece.tooth.jaw === "upper" ? -1 : 1;
        goalS = Math.min(s.height / (spec.h + root + 1), s.width / (Math.max(spec.w, spec.d) + 1.5));
        goalP.set(s.x + s.width / 2 - box.left - width / 2, height / 2 - (s.y + s.height / 2 - box.top) - ((spec.h - root) / 2) * goalS * up, 0);
        const turned = still.matches ? 1 : Math.min(1, (now - pickedAt) / 2600);
        const turn = (1 - (1 - turned) ** 3) * Math.PI * 2 + (pointer.on ? ((pointer.x / width) * 2 - 1) * 0.6 : 0);
        goalQ.setFromEuler(euler.set(0, 0, up < 0 ? Math.PI : 0));
        goalQ.premultiply(spin.setFromEuler(euler.set(0, turn, 0)));
        gain = 1;
        if (turned < 1) moving = true;
      } else if (piece === hovered && picked === null) gain = 1.7;

      const k = ease(7);
      // While dragging, the plate moves as one piece.
      piece.p.lerp(goalP, picked === null && piece.s === unit ? 1 : k);
      piece.q.slerp(goalQ, isPicked ? ease(10) : k);
      piece.s = Math.abs(goalS - piece.s) < 0.02 ? goalS : piece.s + (goalS - piece.s) * k;
      piece.gain = go(piece.gain, gain, 9, 0.004);
      if (piece.p.distanceToSquared(goalP) > 0.05 || piece.s !== goalS || piece.q.angleTo(goalQ) > 0.002) moving = true;
      const mirror = (piece.tooth.jaw === "upper") === (piece.tooth.side === "right") ? -1 : 1;
      piece.node.position.copy(piece.p);
      piece.node.quaternion.copy(piece.q);
      piece.node.scale.set(piece.s * mirror, piece.s, piece.s);
      for (const m of [piece.material, piece.canal]) {
        m.uniforms.gain.value = piece.gain;
        m.uniforms.unit.value = piece.s;
      }
    }

    const u = develop.uniforms;
    u.size.value.set(width, height);
    u.lamp.value.set(lamp.x, lamp.y, Math.min(420, Math.max(190, width * 0.24)));
    u.on.value = lamp.on;
    u.unit.value = unit;
    u.middle.value = middle;
    u.shift.value = pan;
    u.dim.value = go(u.dim.value, picked === null ? 0 : 1, 7, 0.01);
    renderer.setRenderTarget(sum);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(plate, camera);
    if (moving) wake();
  }

  function wake() {
    if (!frame && !gone) {
      if (performance.now() - last > 100) last = performance.now() - 16;
      frame = requestAnimationFrame(step);
    }
  }

  const under = () => {
    const x = pointer.x - width / 2 - pan, y = height / 2 - pointer.y;
    let best: Piece | null = null, near = Infinity;
    for (const piece of pieces) {
      const dx = Math.abs(x - piece.box.x) / (piece.box.w / 2), dy = Math.abs(y - piece.box.y) / (piece.box.h / 2);
      if (dy < 1.12 && dx < 1.4 && dx + dy * 0.2 < near) [best, near] = [piece, dx + dy * 0.2];
    }
    return best;
  };
  const track = (e: MouseEvent) => {
    const box = stage.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
  };
  const interactive = (e: Event) => (e.target as Element).closest("a, button, select, label, [data-solid]");

  // On a phone the plate is wider than the screen: drag it sideways.
  let drag: { x: number; from: number; far: boolean } | null = null;
  const down = (e: PointerEvent) => {
    if (reach > 0 && picked === null && !interactive(e)) drag = { x: e.clientX, from: wantPan, far: false };
  };
  const move = (e: PointerEvent) => {
    if (drag) {
      const by = e.clientX - drag.x;
      if (Math.abs(by) > 6) drag.far = true;
      wantPan = Math.max(-reach, Math.min(reach, drag.from + by * 1.15));
      wake();
    }
    if (e.pointerType === "touch") return;
    track(e);
    pointer.on = true;
    const next = interactive(e) || picked !== null || drag?.far ? null : under();
    if (next !== hovered) {
      hovered = next;
      stage.style.cursor = next ? "pointer" : "";
      onHover(next?.tooth ?? null);
    }
    wake();
  };
  const leave = () => {
    pointer.on = false;
    hovered = null;
    stage.style.cursor = "";
    onHover(null);
    wake();
  };
  let dragged = false;
  const up = () => {
    dragged = !!drag?.far;
    drag = null;
  };
  const click = (e: MouseEvent) => {
    if (dragged) return void (dragged = false);
    if (interactive(e) || picked !== null) return;
    track(e);
    const hit = under();
    if (hit) onPick(hit.tooth);
  };
  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerleave", leave);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  stage.addEventListener("click", click);
  const resized = new ResizeObserver(layout);
  resized.observe(stage);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  seen.observe(stage);

  const stopLoading = loadTeeth(coarse ? 0.58 : 0.46, (shapes) => {
    for (const tooth of TEETH) {
      const shape = shapes.get(tooth.jaw + tooth.position)!;
      const body = new BufferGeometry();
      body.setIndex(shape.index);
      body.setAttribute("position", shape.morphAttributes.position![0] as BufferAttribute);
      body.setAttribute("normal", shape.morphAttributes.normal![0] as BufferAttribute);
      const node = new Group(), material = density(1, 1), canal = density(-1.15, 0);
      const add = (g: BufferGeometry, m: ShaderMaterial) => {
        const mesh = new Mesh(g, m);
        mesh.frustumCulled = false;
        node.add(mesh);
        return mesh;
      };
      add(body, material);
      // The pulp: a chamber in the crown and one canal down each root.
      const spec = SPECS[tooth.jaw][tooth.position];
      const wide = spec.kind === "molar" ? 0.2 : 0.13;
      add(new SphereGeometry(1, 20, 14), canal).scale.set(spec.w * wide, spec.h * 0.24, spec.d * 0.17);
      node.children[1].position.y = spec.h * 0.2;
      for (const r of spec.roots) {
        const from = new Vector3(r.from[0] * 0.7, spec.h * 0.16, r.from[2] * 0.7), to = new Vector3(...r.to);
        const path = new CatmullRomCurve3([from, new Vector3(...r.from).lerp(to, 0.3), new Vector3(...r.from).lerp(to, 0.9)]);
        const tube = new TubeGeometry(path, 14, 0.62, 8, false), at = tube.attributes.position as BufferAttribute;
        // Taper it towards the tip of the root.
        for (let i = 0; i <= 14; i++) {
          const c = path.getPointAt(i / 14), k = 1 - 0.72 * (i / 14);
          for (let j = 0; j <= 8; j++) {
            const n = i * 9 + j;
            at.setXYZ(n, c.x + (at.getX(n) - c.x) * k, c.y + (at.getY(n) - c.y) * k, c.z + (at.getZ(n) - c.z) * k);
          }
        }
        add(tube, canal);
      }
      scene.add(node);
      pieces.push({
        tooth, node, material, canal, home: { p: new Vector3(), q: new Quaternion() }, p: new Vector3(), q: new Quaternion(), s: 0, gain: 0,
        box: { x: 0, y: 0, w: 0, h: 0 },
      });
    }
    layout();
    for (const piece of pieces) {
      piece.p.copy(piece.home.p);
      piece.q.copy(piece.home.q);
      piece.s = unit;
    }
    // On phones it slides from the back teeth to the front, so the rest is not a surprise.
    if (!still.matches) pan = -reach * 0.8;
    shownAt = performance.now();
    onReady();
    wake();
  });

  return {
    pick(fdi) {
      if (fdi === picked) return;
      picked = fdi;
      pickedAt = performance.now();
      wake();
    },
    follow: wake,
    destroy() {
      gone = true;
      cancelAnimationFrame(frame);
      stopLoading();
      resized.disconnect();
      seen.disconnect();
      for (const [name, fn] of [["pointerdown", down], ["pointermove", move], ["pointerleave", leave], ["click", click]] as const)
        stage.removeEventListener(name, fn as EventListener);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      sum.dispose();
      renderer.dispose();
    },
  };
}
