/**
 * The dots from Vera's scrubs as loose discs: they pour out from behind her
 * portrait, pile up around it and can be pushed or thrown. The text and the
 * portrait are solid, so nothing ever covers them.
 */
type Dot = { el: HTMLElement; size: number; r: number; x: number; y: number; px: number; py: number; vx: number; vy: number; born: number; held: boolean };

const GRAVITY = 2100, STEPS = 4, BOUNCE = 0.32, TICK = 1 / 90;

export function pour(pit: HTMLElement, portrait: HTMLElement, text: HTMLElement) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dots: Dot[] = [...pit.querySelectorAll<HTMLElement>("[data-dot]")].map((el) => ({
    el, size: +el.dataset.dot!, r: 0, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, born: 0, held: false,
  }));
  let w = 0, h = 0, face = { x: 0, y: 0, r: 0 }, wall = { l: 0, t: 0, r: 0, b: 0 }, floor = 0, roof = 0;
  let clock = 0, last = 0, frame = 0, calm = 0, owed = 0, visible = true, laid = false;
  const hand = { x: 0, y: 0, vx: 0, vy: 0, at: 0, on: false };

  function measure() {
    const box = pit.getBoundingClientRect(), p = portrait.getBoundingClientRect(), t = text.getBoundingClientRect();
    const [ow, oh] = [w, h];
    [w, h] = [box.width, box.height];
    face = { x: p.x - box.x + p.width / 2, y: p.y - box.y + p.height / 2, r: p.width / 2 };
    // Nothing may settle on top of the text either, that is where the menu is.
    wall = { l: t.left - box.x - 14, t: -1e4, r: t.right - box.x + 14, b: t.bottom - box.y + 14 };
    floor = h - (parseFloat(getComputedStyle(pit).getPropertyValue("--floor")) || 0);
    roof = parseFloat(getComputedStyle(pit).getPropertyValue("--roof")) || 0;
    const unit = Math.min(11.4, Math.sqrt(w * h) / 100) * (w < 768 ? 0.78 : 1);
    for (const d of dots) {
      d.r = (d.size * unit) / 2;
      d.el.style.width = d.el.style.height = `${d.r * 2}px`;
      if (laid) {
        d.x *= w / ow;
        d.y *= h / oh;
      }
    }
    if (!laid) {
      laid = true;
      dots.forEach((d, i) => {
        // Big ones leave sideways, small ones downwards: nothing gets wedged under the portrait.
        const a = d.size > 11 ? (i % 3 ? Math.PI - 0.5 : 0.4) : 0.15 + ((i * 0.618) % 1) * (Math.PI - 0.3);
        Object.assign(d, { x: face.x + Math.cos(a) * face.r * 0.5, y: face.y + Math.sin(a) * face.r * 0.5, vx: Math.cos(a) * 900, vy: Math.sin(a) * 700 - 250, born: 0.15 + i * 0.055 });
      });
      if (still) for (let i = 0; i < 900; i++) advance(TICK);
    }
    wake();
  }

  function advance(dt: number) {
    clock += dt;
    const s = dt / STEPS;
    let fastest = 0;
    for (let n = 0; n < STEPS; n++) {
      for (const d of dots) {
        if (clock < d.born) continue;
        d.px = d.x;
        d.py = d.y;
        if (d.held) {
          d.x += (hand.x - d.x) * 0.35;
          d.y += (hand.y - d.y) * 0.35;
          continue;
        }
        d.vy += GRAVITY * s;
        d.x += d.vx * s;
        d.y += d.vy * s;
      }
      const hits: [Dot, number, number][] = [];
      const push = (d: Dot, nx: number, ny: number, depth: number) => {
        d.x += nx * depth;
        d.y += ny * depth;
        const into = d.vx * nx + d.vy * ny;
        if (into < -260) hits.push([d, nx * -into * BOUNCE, ny * -into * BOUNCE]);
      };
      for (let pass = 0; pass < 8; pass++) {
        for (let i = 0; i < dots.length; i++) {
          const a = dots[i];
          if (clock < a.born) continue;
          for (let j = i + 1; j < dots.length; j++) {
            const b = dots[j];
            if (clock < b.born) continue;
            const dx = b.x - a.x, dy = b.y - a.y, gap = Math.hypot(dx, dy) || 0.01, over = a.r + b.r + 2 - gap;
            if (over <= 0) continue;
            const ma = a.held ? 0 : b.r * b.r, mb = b.held ? 0 : a.r * a.r, m = ma + mb || 1;
            push(a, -dx / gap, -dy / gap, (over * ma) / m);
            push(b, dx / gap, dy / gap, (over * mb) / m);
          }
          // Newborn dots are still behind the portrait: let them out first.
          const fx = a.x - face.x, fy = a.y - face.y, fd = Math.hypot(fx, fy) || 0.01, out = face.r + a.r + 4 - fd;
          if (out > 0) {
            if (clock - a.born > 0.3 || still) push(a, fx / fd, fy / fd, Math.min(out, 26));
            else a.vy -= GRAVITY * s;
          }
          const cx = Math.max(wall.l, Math.min(wall.r, a.x)), cy = Math.max(wall.t, Math.min(wall.b, a.y));
          const tx = a.x - cx, ty = a.y - cy, td = Math.hypot(tx, ty);
          if (td === 0) {
            const down = wall.b - a.y, right = wall.r - a.x;
            if (right < down && wall.r + a.r * 2 < w) push(a, 1, 0, Math.min(right + a.r, 30));
            else push(a, 0, 1, Math.min(down + a.r, 30));
          } else if (td < a.r) push(a, tx / td, ty / td, a.r - td);
          if (a.x < a.r) push(a, 1, 0, a.r - a.x);
          if (a.x > w - a.r) push(a, -1, 0, a.x - w + a.r);
          if (a.y < roof + a.r) push(a, 0, 1, roof + a.r - a.y);
          if (a.y > floor - a.r) push(a, 0, -1, a.y - floor + a.r);
        }
      }
      for (const d of dots) {
        if (clock < d.born) continue;
        d.vx = ((d.x - d.px) / s) * 0.9975;
        d.vy = ((d.y - d.py) / s) * 0.9975;
      }
      for (const [d, x, y] of hits) {
        d.vx += x / 8;
        d.vy += y / 8;
      }
      for (const d of dots) {
        const v = Math.hypot(d.vx, d.vy);
        if (v > 2600) {
          d.vx *= 2600 / v;
          d.vy *= 2600 / v;
        } else if (v < 26) d.vx *= 0.9;
        fastest = Math.max(fastest, v);
      }
    }
    return fastest;
  }

  function draw() {
    for (const d of dots) {
      const grown = still ? 1 : Math.max(0, Math.min(1, (clock - d.born) / 0.3));
      d.el.style.transform = `translate(${(d.x - d.r).toFixed(1)}px, ${(d.y - d.r).toFixed(1)}px) scale(${grown.toFixed(3)})`;
    }
  }

  function loop(now: number) {
    frame = 0;
    if (!visible) return;
    // Fixed small steps, so the pile settles the same on a slow phone and a fast screen.
    owed = Math.min(owed + (now - last) / 1000, 0.05);
    last = now;
    let fastest = 1e3;
    for (; owed >= TICK; owed -= TICK) fastest = advance(TICK);
    draw();
    calm = fastest < 34 && clock > 3 && !dots.some((d) => d.held) ? calm + 1 : fastest === 1e3 ? calm : 0;
    if (calm < 40) frame = requestAnimationFrame(loop);
  }
  function wake() {
    if (still) return draw();
    calm = 0;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }

  const locate = (e: PointerEvent) => {
    const box = pit.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const dt = Math.max(8, e.timeStamp - hand.at) / 1000;
    if (hand.on) {
      hand.vx = hand.vx * 0.5 + ((x - hand.x) / dt) * 0.5;
      hand.vy = hand.vy * 0.5 + ((y - hand.y) / dt) * 0.5;
    }
    Object.assign(hand, { x, y, at: e.timeStamp, on: true });
  };
  if (!still) {
    pit.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      locate(e);
      let hit = false;
      if (!dots.some((d) => d.held))
        for (const d of dots) {
          const dx = d.x - hand.x, dy = d.y - hand.y, gap = Math.hypot(dx, dy) || 1;
          if (gap > d.r + 16) continue;
          // Brushing past nudges a dot; resting on it lets you grab it.
          d.vx += Math.max(-900, Math.min(900, hand.vx)) * 0.12;
          d.vy += Math.max(-900, Math.min(900, hand.vy)) * 0.12;
          hit = true;
        }
      if (hit || dots.some((d) => d.held)) wake();
    });
    pit.addEventListener("pointerleave", () => (hand.on = false));
    pit.addEventListener("pointerdown", (e) => {
      hand.on = false;
      locate(e);
      const d = dots.find((d) => Math.hypot(d.x - hand.x, d.y - hand.y) < d.r);
      if (!d) return;
      if (e.pointerType === "touch") {
        // A finger may be scrolling: a tap makes the dot hop instead.
        d.vy = -950;
        d.vx = (d.x - hand.x) * 9;
      } else {
        d.held = true;
        hand.vx = hand.vy = 0;
        pit.setPointerCapture(e.pointerId);
        pit.classList.add("holding");
      }
      wake();
    });
    const drop = () => {
      pit.classList.remove("holding");
      for (const d of dots)
        if (d.held) Object.assign(d, { held: false, vx: hand.vx, vy: hand.vy });
    };
    pit.addEventListener("pointerup", drop);
    pit.addEventListener("pointercancel", drop);
  }
  new ResizeObserver(measure).observe(pit);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(pit);
  // The headline changes size when its font arrives.
  document.fonts.ready.then(measure);
}
