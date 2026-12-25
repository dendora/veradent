import { BufferAttribute, BufferGeometry } from "three";
import type { Jaw, ToothMesh } from "./tooth-shape";

/**
 * The 16 tooth shapes, keyed by jaw + position ("upper0"), built off the main thread.
 * `position` is the crown alone; the first morph target grows the roots.
 * Returns a function that gives up.
 */
export function loadTeeth(cell: number, done: (shapes: Map<string, BufferGeometry>) => void) {
  const worker = new Worker(new URL("./tooth-worker.ts", import.meta.url), { type: "module" });
  const shapes = new Map<string, BufferGeometry>();
  worker.onmessage = ({ data }: MessageEvent<{ jaw: Jaw; position: number; mesh: ToothMesh }>) => {
    const { mesh } = data;
    const g = new BufferGeometry();
    g.setIndex(new BufferAttribute(mesh.index, 1));
    g.setAttribute("position", new BufferAttribute(mesh.crown, 3));
    g.setAttribute("normal", new BufferAttribute(mesh.crownNormals, 3));
    g.setAttribute("color", new BufferAttribute(mesh.colors, 3));
    g.morphAttributes.position = [new BufferAttribute(mesh.full, 3)];
    g.morphAttributes.normal = [new BufferAttribute(mesh.fullNormals, 3)];
    shapes.set(data.jaw + data.position, g);
    if (shapes.size === 16) {
      worker.terminate();
      done(shapes);
    }
  };
  worker.postMessage({ cell });
  return () => worker.terminate();
}
