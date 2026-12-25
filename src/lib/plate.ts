/**
 * The family's brass plate on the wall of the house, lit by the sun through the
 * tree that stands in front of it. The words are ordinary HTML; this reads where
 * each letter stands and engraves it there. Lines marked data-new are cut while
 * you watch. Without WebGL 2 the CSS plate underneath stays.
 */
const VERTEX = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

const NOISE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 37.7)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .5 + noise(p * 2.03 + 9.1) * .27 + noise(p * 4.1 + 3.7) * .15 + noise(p * 8.3 + 1.9) * .08; }`;

/** Once per size: the gravel render of the wall, as normal (rg), tone (b) and hollows (a). */
const WALL = `#version 300 es
precision highp float;
uniform float ratio; uniform vec2 size; out vec4 o;
${NOISE}
vec2 stones(vec2 p, float reach) {
  vec2 i = floor(p), f = fract(p); float h = 0., tone = .5;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = hash2(i + g); vec2 d = g + .2 + r * .6 - f;
    d *= mat2(1., r.x * .5 - .25, r.y * .5 - .25, 1.);
    float s = reach * (.55 + .45 * hash(i + g + 5.)), k = 1. - dot(d, d) / (s * s);
    if (k > 0. && sqrt(k) * s > h) { h = sqrt(k) * s; tone = hash(i + g + 11.); }
  }
  return vec2(h, tone);
}
vec2 wall(vec2 p) {
  p += (vec2(noise(p * .11), noise(p * .11 + 31.)) - .5) * 5.;
  vec2 a = stones(p / 6.2, .66), b = stones(p / 3.4 + 40., .62);
  float h = max(a.x * 1.5, b.x * .85);
  return vec2(h + noise(p * .9) * .12 + fbm(p * .012) * 1.2, a.x * 1.5 > b.x * .85 ? a.y : b.y);
}
void main() {
  vec2 p = gl_FragCoord.xy / ratio;
  vec2 c = wall(p); float e = .7;
  vec2 n = vec2(c.x - wall(p + vec2(e, 0.)).x, c.x - wall(p + vec2(0., e)).x);
  o = vec4(clamp(n * .42 + .5, 0., 1.), c.y, clamp((c.x - fbm(p * .012) * 1.2) * .8, 0., 1.));
}`;

const LIGHT = `#version 300 es
precision highp float;
uniform sampler2D wall, words; uniform float ratio, time, cut, lines; uniform vec2 size, sun; uniform vec4 plate, rough; uniform vec4 fresh[3];
out vec4 o;
${NOISE}
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
/** Sunlight left over by the leaves. */
float leaves(vec2 p) {
  vec2 sway = vec2(sin(time * .7) * 7. + sin(time * 1.9) * 2., cos(time * .55) * 5.);
  vec2 q = (p + sway) * mat2(.92, -.39, .39, .92);
  float big = noise(q * .0052 + 3.) * .62 + noise(q * .0125 + 8.) * .38;
  float fine = noise((q + sway * .8) * .036 + 20.) * .6 + noise((q + sway) * .071) * .4;
  float side = smoothstep(.28, 1.05, p.x / size.x * .8 + p.y / size.y * .42);
  return 1. - smoothstep(.5, .68, big * .6 + fine * .34 + side * .24) * .8;
}
/** What the polished metal sees: sky, the houses across, the street. */
vec3 street(float y, float x) {
  vec3 c = mix(vec3(.33, .21, .08), vec3(.86, .60, .24), smoothstep(-.75, .1, y));
  c = mix(c, vec3(1.32, 1.08, .66), smoothstep(.05, .42, y));
  c = mix(c, vec3(.92, .68, .32), smoothstep(.5, 1., y));
  c *= 1. - .32 * smoothstep(.35, .6, noise(vec2(x * 3.2 + 4., y * 1.2))) * smoothstep(-.4, .1, y) * smoothstep(.5, .1, y);
  return c;
}
float ink(vec2 uv, float lod) {
  vec4 t = textureLod(words, uv, lod);
  float fromNew = 0.;
  for (int i = 0; i < 3; i++) {
    vec4 f = fresh[i];
    if (float(i) < lines && uv.y > f.y && uv.y < f.w) fromNew = step((uv.x - f.x) / (f.z - f.x), clamp(cut * lines - float(i), -.01, 1.01));
  }
  return max(t.r, t.g * fromNew);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec3 L = normalize(vec3(-.55 + sun.x * .35, .62 - sun.y * .3, .62));
  float shade = leaves(px);
  // wall
  vec4 w = texture(wall, gl_FragCoord.xy / (size * ratio));
  vec3 n = normalize(vec3((w.xy - .5) * 2.4, .85));
  vec3 stone = mix(vec3(.78, .52, .19), vec3(.90, .67, .31), smoothstep(.05, .9, w.z));
  stone = mix(stone, vec3(.95, .80, .52), step(.93, w.z));
  stone = mix(stone, vec3(.58, .37, .15), step(w.z, .05));
  stone *= mix(vec3(.93, .9, .86), vec3(1.05), fbm(px * .006 + 2.));
  float lit = max(dot(n, L), 0.);
  vec3 c = stone * (vec3(1.34, 1.2, .98) * lit * mix(.32, 1., shade) + vec3(.30, .33, .40)) * mix(.62, 1., w.a);
  // smooth plaster around the rough field, a finger thicker
  vec2 edge = min(px - rough.xy, rough.xy + rough.zw - px);
  edge += (noise(px * .05) - .5) * 1.6;
  float inside = min(edge.x, edge.y);
  c *= mix(.42, 1., smoothstep(-1., 9., edge.y + (px.y > rough.y + rough.w * .5 ? 30. : 0.))) * mix(.62, 1., smoothstep(-1., 7., edge.x + (px.x > rough.x + rough.z * .5 ? 30. : 0.)));
  float trowel = fbm(px * vec2(.012, .02) + 4.) - .5, tooth = noise(px * .8) - .5;
  vec3 plaster = vec3(.985, .935, .835) * (1. + trowel * .07 + tooth * .018) * mix(vec3(.875, .875, .90), vec3(1.03, 1.02, 1.), shade);
  plaster += vec3(.10, .09, .07) * smoothstep(-3.5, -.5, inside);
  c = mix(plaster, c, smoothstep(-.6, .6, inside));
  // plate
  vec2 mid = plate.xy + plate.zw * .5, half_ = plate.zw * .5; vec2 q = px - mid;
  float rim = clamp(plate.z * .034, 11., 30.);
  float frame = box(q, half_, 3.), inner = box(q, half_ - rim, 1.5);
  vec2 thrown = vec2(-L.x, L.y) * rim * 1.15;
  float drop = smoothstep(rim * .5, -rim * .6, box(q - thrown, half_, 5.));
  c *= 1. - drop * .72 * mix(.45, 1., shade);
  c *= 1. - .5 * smoothstep(9., 0., frame);
  float aa = .8 / ratio;
  if (frame < aa) {
    // black lacquered wood, bevelled
    vec2 a = abs(q) - (half_ - rim); vec2 dir = a.x > a.y ? vec2(sign(q.x), 0.) : vec2(0., sign(q.y));
    float across = clamp(-frame / rim, 0., 1.);
    float tip = mix(.95, -.75, smoothstep(.32, .62, across));
    vec3 fn = normalize(vec3(dir.x * tip, -dir.y * tip, 1.));
    fn.xy += (vec2(noise(px * .35), noise(px * .35 + 9.)) - .5) * .12;
    float grain = noise(vec2(dot(px, abs(dir.yx)) * .03, dot(px, abs(dir)) * 1.4));
    vec3 wood = vec3(.028, .024, .021) * (1. + grain * .6);
    float glow = pow(max(dot(normalize(fn), normalize(L + vec3(0, 0, 1))), 0.), 26.);
    vec3 f = wood * (1.2 + 1.6 * max(dot(fn, L), 0.)) + vec3(1., .93, .8) * (glow * .55 * mix(.3, 1., shade) + .035 * smoothstep(.2, .9, fn.y));
    float worn = smoothstep(.62, .74, noise(px * .09)) * smoothstep(.12, 0., abs(across - .06));
    f = mix(f, vec3(.20, .18, .15), worn * .35);
    // brass
    if (inner < aa) {
      vec2 uv = (px - plate.xy) / plate.zw; vec2 texel = 1. / vec2(textureSize(words, 0));
      float brush = noise(vec2(px.x * .013, px.y * 1.9)) * .6 + noise(vec2(px.x * .05 + 7., px.y * 3.7)) * .4 - .5;
      vec2 dent = vec2(fbm(px * .0045) - .5, fbm(px * .0045 + 17.) - .5);
      vec3 bn = vec3(dent.x * .16 + q.x / plate.z * .10, dent.y * .24 - q.y / plate.w * .20 + brush * .075, 1.);
      float cutAt = ink(uv, 0.);
      float l = ink(uv - vec2(texel.x * 1.6, 0.), 1.2), r = ink(uv + vec2(texel.x * 1.6, 0.), 1.2);
      float u = ink(uv - vec2(0., texel.y * 1.6), 1.2), d = ink(uv + vec2(0., texel.y * 1.6), 1.2);
      vec2 slope = vec2(l - r, d - u);
      vec2 screw = abs(q) - (half_ - rim * 2.15); float sr = clamp(plate.z * .0085, 3.6, 7.5), sd = length(screw) - sr;
      vec3 N = normalize(bn);
      vec3 R = reflect(vec3(q / vec2(plate.z, -plate.z) * .55, -1.), N);
      float glide = sun.x * .30 - sun.y * .22;
      vec3 metal = street(R.y * 1.5 + .13 + glide + q.x / plate.z * .34, R.x + sun.x * .4);
      float tarnish = fbm(px * .011 + 5.) * .8 + fbm(px * .05) * .35;
      metal *= mix(vec3(1.05), vec3(.66, .54, .40), smoothstep(.45, .95, tarnish) * .55);
      metal *= mix(vec3(.58, .47, .36), vec3(1.), smoothstep(0., rim * 1.4, -inner));
      metal *= .92 + brush * .22;
      vec3 H = normalize(L + vec3(0, 0, 1)); float along = dot(N.yz, H.yz);
      metal += vec3(1., .86, .56) * pow(max(along, 0.), 90.) * .30 * smoothstep(.62, .0, abs(q.x / plate.z - sun.x * .25 + .12)) * shade;
      metal *= mix(vec3(.60, .60, .66), vec3(1.06), shade);
      metal = mix(vec3(dot(metal, vec3(.3, .6, .1))), metal, .84);
      // the cut: black wax in the groove, light on its far edge
      float wear = .84 + .16 * noise(px * .21);
      metal = mix(metal, vec3(.075, .048, .022), cutAt * wear);
      metal += dot(slope, normalize(vec2(-L.x, L.y)) * vec2(1., -1.)) * vec3(1., .84, .5) * .55 * (1. - cutAt * .7) * mix(.4, 1., shade);
      // a glint where the graver is at work
      if (cut > 0. && cut < 1.) {
        int now = int(floor(cut * lines)); vec4 f = fresh[min(now, 2)];
        vec2 tip = vec2(mix(f.x, f.z, fract(cut * lines)), (f.y + f.w) * .5);
        metal += vec3(1., .78, .4) * exp(-dot((uv - tip) * plate.zw, (uv - tip) * plate.zw) / (plate.z * plate.z * .0006)) * .55;
      }
      metal *= 1. - .55 * smoothstep(3.2, 0., abs(sd)) * step(0., sd);
      if (sd < 0.) {
        vec2 sq = (px - mid - sign(q) * (half_ - rim * 2.15)) / sr; float turn = hash(sign(q) + 3.) * 3.1;
        vec3 sn = normalize(vec3(sq.x, -sq.y, 1.1));
        metal = street(reflect(vec3(0, 0, -1), sn).y + glide, sq.x) * .86 * mix(.6, 1., shade);
        metal *= 1. - .8 * smoothstep(.2, .1, abs(sq.x * cos(turn) + sq.y * sin(turn)));
      }
      float lip = smoothstep(rim * .42, 0., box(q - vec2(-L.x, L.y) * -rim * .0, half_ - rim, 1.) + rim * .42);
      metal *= 1. - .62 * smoothstep(rim * .5, 0., min(q.x + half_.x - rim, q.y + half_.y - rim)) * mix(.4, 1., shade);
      f = mix(f, metal, smoothstep(aa, -aa, inner));
    }
    c = mix(c, f, smoothstep(aa, -aa, frame));
  }
  c = c / (1. + max(c - .82, 0.) * .55);
  o = vec4(pow(clamp(c, 0., 1.), vec3(.94)), 1.);
}`;

function program(gl: WebGL2RenderingContext, fragment: string) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "p");
  gl.linkProgram(p);
  return { p, at: (name: string) => gl.getUniformLocation(p, name) };
}

export async function hangPlate(stage: HTMLElement, canvas: HTMLCanvasElement, plate: HTMLElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bake = program(gl, WALL), light = program(gl, LIGHT);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const [wall, words] = [gl.createTexture(), gl.createTexture()];
  const frame = gl.createFramebuffer();
  const paper = document.createElement("canvas"), pen = paper.getContext("2d")!;

  let width = 0, height = 0, ratio = 1, box = [0, 0, 1, 1], field = [0, 0, 1, 1], fresh = new Float32Array(12), lines = 0;
  let queued = 0, visible = true, drawn = 0, awake = 0, time = 0, cutFrom = 0;
  const sun = { x: 0, y: 0, tx: 0, ty: 0 };

  /** Copy the letters from the page, each where the browser put it. */
  function engrave(at: DOMRect) {
    const fine = Math.min(2.5, 2600 / at.width) , w = (paper.width = Math.round(at.width * fine)), h = (paper.height = Math.round(at.height * fine));
    pen.fillStyle = "#000";
    pen.fillRect(0, 0, w, h);
    pen.globalCompositeOperation = "lighter";
    pen.textBaseline = "alphabetic";
    lines = 0;
    fresh = new Float32Array(12);
    for (const el of plate.querySelectorAll<HTMLElement>("[data-line]")) {
      const isNew = "new" in el.dataset, edge = el.getBoundingClientRect();
      if (isNew && lines < 3) fresh.set([(edge.left - at.left) / at.width - 0.01, (edge.top - at.top) / at.height - 0.01, (edge.right - at.left) / at.width + 0.01, (edge.bottom - at.top) / at.height + 0.01], lines++ * 4);
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const node = walk.currentNode as Text, style = getComputedStyle(node.parentElement!), size = parseFloat(style.fontSize) * fine;
        const upper = style.textTransform === "uppercase";
        pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
        pen.fillStyle = isNew ? "#0f0" : "#f00";
        const rise = pen.measureText("H").fontBoundingBoxAscent;
        const range = document.createRange();
        for (let i = 0; i < node.data.length; i++) {
          if (!node.data[i].trim()) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect(), letter = node.data[i];
          pen.fillText(upper ? letter.toLocaleUpperCase("hu") : letter, (r.left - at.left) * fine, (r.top - at.top) * fine + rise);
        }
      }
    }
    pen.globalCompositeOperation = "source-over";
    gl!.bindTexture(gl!.TEXTURE_2D, words);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, paper);
    gl!.generateMipmap(gl!.TEXTURE_2D);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T]) gl!.texParameteri(gl!.TEXTURE_2D, side, gl!.CLAMP_TO_EDGE);
  }

  function layout() {
    const s = stage.getBoundingClientRect(), at = plate.getBoundingClientRect();
    const next = Math.min(devicePixelRatio, 2, Math.sqrt(3.2e6 / (s.width * s.height))); // at most 3.2 million pixels
    if (s.width !== width || s.height !== height || next !== ratio) {
      [width, height, ratio] = [s.width, s.height, next];
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl!.bindTexture(gl!.TEXTURE_2D, wall);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, canvas.width, canvas.height, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      for (const filter of [gl!.TEXTURE_MIN_FILTER, gl!.TEXTURE_MAG_FILTER]) gl!.texParameteri(gl!.TEXTURE_2D, filter, gl!.NEAREST);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, wall, 0);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.useProgram(bake.p);
      gl!.uniform1f(bake.at("ratio"), ratio);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    }
    box = [at.left - s.left, at.top - s.top, at.width, at.height];
    const r = plate.parentElement!.getBoundingClientRect();
    field = [r.left - s.left, r.top - s.top, r.width, r.height];
    engrave(at);
    wake(500);
  }

  function draw(now: number) {
    queued = 0;
    if (!visible) return;
    // A calm picture: thirty frames a second are plenty.
    if (now - drawn < 30) return next();
    const dt = Math.min((now - drawn) / 1000, 0.1);
    drawn = now;
    // The leaves come to rest instead of stopping dead.
    time += dt * Math.min(1, Math.max(0, (awake - now) / 2500));
    sun.x += (sun.tx - sun.x) * Math.min(1, dt * 4);
    sun.y += (sun.ty - sun.y) * Math.min(1, dt * 4);
    const cut = still ? 1 : Math.max(0, Math.min(1, (now - cutFrom) / 3400));
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.useProgram(light.p);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, wall);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, words);
    gl!.uniform1i(light.at("wall"), 0);
    gl!.uniform1i(light.at("words"), 1);
    gl!.uniform1f(light.at("ratio"), ratio);
    gl!.uniform1f(light.at("time"), time);
    gl!.uniform1f(light.at("cut"), cut);
    gl!.uniform1f(light.at("lines"), lines);
    gl!.uniform2f(light.at("size"), width, height);
    gl!.uniform2f(light.at("sun"), sun.x, sun.y);
    gl!.uniform4f(light.at("plate"), box[0], box[1], box[2], box[3]);
    gl!.uniform4f(light.at("rough"), field[0], field[1], field[2], field[3]);
    gl!.uniform4fv(light.at("fresh"), fresh);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    gl!.activeTexture(gl!.TEXTURE0);
    if (now < awake || cut < 1 || Math.abs(sun.tx - sun.x) + Math.abs(sun.ty - sun.y) > 0.004) next();
  }
  const next = () => {
    if (!queued) queued = requestAnimationFrame(draw);
  };
  const wake = (ms: number) => {
    awake = Math.max(awake, performance.now() + (still ? 0 : ms));
    next();
  };

  await document.fonts.ready;
  cutFrom = performance.now() + 900;
  new ResizeObserver(layout).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake(3000);
  }).observe(stage);
  if (!still) {
    wake(8000);
    // The light follows the pointer; on a phone, the scroll.
    stage.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const s = stage.getBoundingClientRect();
      sun.tx = ((e.clientX - s.left) / width) * 2 - 1;
      sun.ty = ((e.clientY - s.top) / height) * 2 - 1;
      wake(3500);
    });
    addEventListener("scroll", () => {
      if (!visible || matchMedia("(pointer: fine)").matches) return;
      sun.ty = Math.min(1, (scrollY / height) * 2.4);
      sun.tx = -sun.ty * 0.8;
      wake(2500);
    }, { passive: true });
  }
  canvas.addEventListener("webglcontextlost", () => stage.classList.remove("ready"));
  stage.classList.add("ready");
}
