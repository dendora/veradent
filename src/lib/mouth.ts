/**
 * The mouth in the hero: 32 teeth standing around the headline as an open
 * mouth seen in a mirror (your right is on the right). One scene unit is one
 * CSS pixel, so the DOM can say where the picked tooth should land.
 */
import {
  AmbientLight, type BufferGeometry, Color, DirectionalLight, Group, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  Quaternion, Scene, ShadowMaterial, SphereGeometry, BackSide, Vector3, WebGLRenderer, Euler,
} from "three";
import { SPECS, type Jaw } from "./tooth-shape";
import { loadTeeth } from "./tooth-geometry";
import { TEETH, type Tooth } from "./teeth";

type Pose = { p: Vector3; q: Quaternion; s: number };
type Piece = {
  tooth: Tooth;
  mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  home: Pose;
  /** Outward direction in the screen plane. */
  out: Vector3;
  reach: number;
  p: Vector3;
  q: Quaternion;
  s: number;
  lift: number;
  morph: number;
  delay: number;
};
export type Slot = { x: number; y: number; width: number; height: number };
export type Mouth = {
  pick(fdi: number | null): void;
  /** The slot moved: bring the picked tooth after it. */
  follow(): void;
  destroy(): void;
};
export type Options = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  /** Where the picked tooth goes, in viewport coordinates. */
  slot(): Slot;
  onPick(tooth: Tooth): void;
  onHover(tooth: Tooth | null): void;
  onReady(): void;
};

/** How far each tooth leans into the smile (front) or shows its chewing side (back). */
const LEAN = [64, 62, 56, 44, 38, 29, 25, 22].map((d) => (d * Math.PI) / 180);
const FOV = 24;
const SIDE = { upper: 0, lower: 0 } as Record<Jaw, number>;
for (const jaw of ["upper", "lower"] as const) SIDE[jaw] = SPECS[jaw].reduce((sum, s) => sum + s.w, 0);

function softboxes(renderer: WebGLRenderer) {
  const room = new Scene();
  const panel = (color: number, power: number, x: number, y: number, z: number, w: number, h: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.add(new Mesh(new SphereGeometry(20), new MeshBasicMaterial({ color: new Color(0xfff0e6).multiplyScalar(0.85), side: BackSide })));
  panel(0xffffff, 7, -5, 7, 7, 5, 3.4);
  panel(0xffffff, 3, 8, 2, 5, 2, 6);
  panel(0xbfe9e4, 1.6, 0, -8, 4, 9, 3);
  const pmrem = new PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return map;
}

export function createMouth({ canvas, stage, slot, onPick, onHover, onReady }: Options): Mouth {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)").matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.environment = softboxes(renderer);
  scene.environmentIntensity = 0.7;
  scene.add(new AmbientLight(0xffffff, 0.45));
  const sun = new DirectionalLight(0xffffff, 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);
  const camera = new PerspectiveCamera(FOV, 1, 10, 9000);
  const wall = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ color: 0x7a2c12, opacity: 0.3 }));
  wall.receiveShadow = true;
  scene.add(wall);
  const ring = new Group();
  scene.add(ring);

  const pieces: Piece[] = [];
  let width = 0, height = 0, scale = 8, picked: number | null = null, hovered: Piece | null = null;
  let frame = 0, last = 0, started = 0, visible = true, gone = false, pickedAt = 0;
  const pointer = { x: 0, y: 0, on: false };
  const tilt = { x: 0, y: 0 };

  /** Walk a superellipse by arc length and stand the teeth on it. */
  function layout() {
    const box = stage.getBoundingClientRect();
    width = box.width;
    height = box.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 2 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.far = camera.position.z + 1500;
    camera.updateProjectionMatrix();

    const style = getComputedStyle(stage);
    const px = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
    const a = Math.min(width / 2 - px("--ring-x"), 860);
    const top = px("--ring-top"), bottom = px("--ring-bottom");
    const b = (height - top - bottom) / 2;
    const cy = (bottom - top) / 2;
    const n = 2.35;
    const at = (t: number) => {
      const c = Math.cos(t), s = Math.sin(t);
      return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)];
    };
    // Quarter arc from the front teeth (90°) to the hinge of the jaw (0°).
    const steps = 400;
    const arc: [number, number, number][] = [[0, 0, b]];
    for (let i = 1; i <= steps; i++) {
      const [x, y] = at(Math.PI / 2 - (i / steps) * (Math.PI / 2));
      const [l, ox, oy] = arc[i - 1];
      arc.push([l + Math.hypot(x - ox, y - oy), x, y]);
    }
    const length = arc[steps][0];
    scale = length / (Math.max(SIDE.upper, SIDE.lower) + 4.2);
    const point = (l: number) => {
      let i = arc.findIndex((p) => p[0] >= l);
      if (i < 1) i = i === 0 ? 1 : steps;
      const p = arc[i - 1], q = arc[i];
      const t = (l - p[0]) / (q[0] - p[0] || 1);
      return { x: p[1] + (q[1] - p[1]) * t, y: p[2] + (q[2] - p[2]) * t };
    };

    for (const piece of pieces) {
      const { jaw, side, position } = piece.tooth;
      const spread = length / (SIDE[jaw] + 4.2);
      let l = 0;
      for (let i = 0; i < position; i++) l += SPECS[jaw][i].w;
      l = (l + SPECS[jaw][position].w / 2 + 0.25) * spread;
      const here = point(l), before = point(Math.max(0, l - 6)), after = point(Math.min(length, l + 6));
      const sx = side === "right" ? 1 : -1, sy = jaw === "upper" ? 1 : -1;
      // The normal of the curve, pointing out of the mouth.
      const N = new Vector3(-(after.y - before.y) * sx, (after.x - before.x) * sy, 0).normalize();
      const lean = LEAN[position];
      const Y = N.clone().multiplyScalar(-Math.sin(lean)).setZ(Math.cos(lean));
      const Z = N.clone().multiplyScalar(Math.cos(lean)).setZ(Math.sin(lean));
      const X = new Vector3().crossVectors(Y, Z);
      piece.home.p.set(here.x * sx, here.y * sy + cy, 0);
      piece.home.q.setFromRotationMatrix(new Matrix4().makeBasis(X, Y, Z));
      piece.home.s = scale;
      piece.out.copy(N);
      piece.reach = Math.max(24, SPECS[jaw][position].w * scale * 0.75);
    }

    wall.scale.set(width * 1.6, height * 1.6, 1);
    wall.position.z = -scale * 5;
    const r = Math.max(width, height) * 0.62;
    sun.position.set(-r * 0.45, r * 0.75, r * 1.25);
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 4 });
    sun.shadow.camera.updateProjectionMatrix();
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

    const wantX = pointer.on && !picked ? (-(pointer.y / height) * 2 + 1) * -0.045 : 0;
    const wantY = pointer.on && !picked ? ((pointer.x / width) * 2 - 1) * 0.055 : 0;
    tilt.x += (wantX - tilt.x) * ease(5);
    tilt.y += (wantY - tilt.y) * ease(5);
    ring.rotation.set(tilt.x, tilt.y, 0);
    if (Math.abs(wantX - tilt.x) + Math.abs(wantY - tilt.y) > 0.0004) moving = true;

    for (const piece of pieces) {
      const isPicked = piece.tooth.fdi === picked;
      const age = now - started - piece.delay;
      if (age < 0 && !still.matches) {
        moving = true;
        continue;
      }
      piece.mesh.visible = true;
      // On phones the prices sit right below the tooth: keep its shadow off them.
      piece.mesh.castShadow = !(isPicked && width < 768);
      let goalS = piece.home.s, goalMorph = 0, goalLift = 0;
      goalP.copy(piece.home.p);
      goalQ.copy(piece.home.q);

      if (isPicked) {
        const box = stage.getBoundingClientRect(), s = slot();
        const spec = SPECS[piece.tooth.jaw][piece.tooth.position];
        const root = -Math.min(...spec.roots.map((r) => r.to[1]));
        const up = piece.tooth.jaw === "upper" ? -1 : 1;
        goalS = Math.min(s.height / (spec.h + root + 2.5), s.width / (Math.max(spec.w, spec.d) + 3));
        // Upper teeth hang, lower teeth stand, both centred in the slot.
        const mid = ((spec.h - root) / 2) * goalS * up;
        const z = 160;
        const nearer = (camera.position.z - z) / camera.position.z;
        goalP.set(
          (s.x + s.width / 2 - box.left - width / 2) * nearer,
          (height / 2 - (s.y + s.height / 2 - box.top)) * nearer - mid,
          z,
        );
        const t = still.matches ? 1 : Math.min(1, (now - pickedAt) / 1500);
        const turn = (1 - (1 - t) ** 3) * Math.PI * 2 + 0.55 + (pointer.on ? ((pointer.x / width) * 2 - 1) * 0.5 : 0);
        goalQ.setFromEuler(euler.set(up < 0 ? Math.PI : 0, 0, 0));
        spin.setFromEuler(euler.set(0.16, turn * (piece.tooth.side === "right" ? -1 : 1), 0));
        goalQ.premultiply(spin);
        goalMorph = 1;
        if (t < 1) moving = true;
      } else if (picked === null && pointer.on) {
        // Teeth near the pointer rise towards it, the touched one most.
        const d = Math.hypot(piece.p.x + width / 2 - pointer.x, height / 2 - piece.p.y - pointer.y);
        goalLift = Math.max(0, 1 - d / (piece.reach * 2.6)) ** 2 * 0.45 + (piece === hovered ? 0.55 : 0);
      }

      if (picked !== null && !isPicked) {
        // The mouth opens wider to make room for the answer.
        goalP.addScaledVector(piece.out, width < 768 ? 54 : width < 1024 ? 34 : height < 860 ? 44 : 20);
      }

      piece.lift += (goalLift - piece.lift) * ease(11);
      goalP.addScaledVector(piece.out, -piece.lift * scale * 1.6);
      goalP.z += piece.lift * scale * 5;
      goalS *= 1 + piece.lift * 0.1;

      const k = ease(isPicked ? 6.5 : 7.5);
      piece.p.lerp(goalP, k);
      piece.q.slerp(goalQ, isPicked ? ease(9) : k);
      piece.s += (goalS - piece.s) * k;
      piece.morph += (goalMorph - piece.morph) * ease(isPicked ? 4 : 10);
      if (piece.p.distanceToSquared(goalP) > 0.04 || Math.abs(piece.s - goalS) > 0.01 || Math.abs(goalMorph - piece.morph) > 0.002 || Math.abs(goalLift - piece.lift) > 0.002 || piece.q.angleTo(goalQ) > 0.002) moving = true;

      piece.mesh.position.copy(piece.p);
      piece.mesh.quaternion.copy(piece.q);
      const mirror = (piece.tooth.jaw === "upper") === (piece.tooth.side === "right") ? -1 : 1;
      piece.mesh.scale.set(piece.s * mirror, piece.s, piece.s);
      piece.mesh.morphTargetInfluences![0] = piece.morph;
    }
    renderer.render(scene, camera);
    if (moving) wake();
  }

  function wake() {
    if (!frame && !gone) {
      if (performance.now() - last > 100) last = performance.now() - 16;
      frame = requestAnimationFrame(step);
    }
  }

  const nearest = () => {
    let best: Piece | null = null, bestD = Infinity;
    for (const piece of pieces) {
      if (piece.tooth.fdi === picked) continue;
      const d = Math.hypot(piece.home.p.x + width / 2 - pointer.x, height / 2 - piece.home.p.y - pointer.y) / piece.reach;
      if (d < 1.15 && d < bestD) [best, bestD] = [piece, d];
    }
    return best;
  };
  const track = (e: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
  };
  const interactive = (e: Event) => (e.target as Element).closest("a, button, select, label, [data-solid]");
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    track(e);
    pointer.on = true;
    const next = interactive(e) ? null : nearest();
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
  const click = (e: MouseEvent) => {
    if (interactive(e)) return;
    track(e as PointerEvent);
    const hit = nearest();
    if (hit) onPick(hit.tooth);
  };
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerleave", leave);
  stage.addEventListener("click", click);
  const resized = new ResizeObserver(layout);
  resized.observe(stage);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  seen.observe(stage);

  const stopLoading = loadTeeth(coarse ? 0.58 : 0.46, assemble);

  function assemble(shapes: Map<string, BufferGeometry>) {
    const enamel = new MeshPhysicalMaterial({
      color: 0xffffff, vertexColors: true, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.16, ior: 1.6,
    });
    for (const tooth of TEETH) {
      const mesh = new Mesh(shapes.get(tooth.jaw + tooth.position)!, enamel);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.visible = false;
      mesh.frustumCulled = false;
      ring.add(mesh);
      pieces.push({
        tooth, mesh, home: { p: new Vector3(), q: new Quaternion(), s: 1 }, out: new Vector3(), reach: 40,
        p: new Vector3(), q: new Quaternion(), s: 1, lift: 0, morph: 0, delay: tooth.position * 55 + (tooth.jaw === "lower" ? 90 : 0),
      });
    }
    layout();
    // They close in from outside the frame, front teeth first.
    for (const piece of pieces) {
      piece.p.copy(piece.home.p).addScaledVector(piece.out, Math.max(width, height) * 0.45);
      piece.p.z = 260;
      piece.q.copy(piece.home.q);
      piece.s = scale * 1.25;
    }
    started = performance.now();
    onReady();
    wake();
  }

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
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("click", click);
      renderer.dispose();
    },
  };
}
