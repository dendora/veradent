import { buildTooth, type Jaw } from "./tooth-shape";

/** Builds the 16 shapes (left and right are mirrored) off the main thread. */
addEventListener("message", (event: MessageEvent<{ cell: number }>) => {
  for (let position = 0; position < 8; position++) {
    for (const jaw of ["upper", "lower"] satisfies Jaw[]) {
      const mesh = buildTooth(jaw, position, event.data.cell);
      const buffers = Object.values(mesh).map((a) => a.buffer as ArrayBuffer);
      postMessage({ jaw, position, mesh }, { transfer: buffers });
    }
  }
});
