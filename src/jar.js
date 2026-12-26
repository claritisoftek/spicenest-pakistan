// SPDX-License-Identifier: GPL-3.0-or-later
import * as T from "three";
const tau = Math.PI * 2;
function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
async function picture(src) {
  let im = new Image();
  im.src = window.spiceAsset?.(src) || src;
  await im.decode();
  return im;
}
async function label(p, name) {
  const tex = canvas(2048, 608),
    x = tex.getContext("2d"),
    n = p.tile;
  const [img, symbol] = await Promise.all([
    picture(p.image || "/art/g" + Math.floor(n / 18) + ".webp"),
    picture("/mark.svg"),
  ]);
  const crop = p.image
    ? [0, 0, img.width, img.height]
    : [(n % 6) * 224, Math.floor((n % 18) / 6) * 224, 224, 224];
  x.drawImage(img, ...crop, 0, 0, 40, 40);
  const raw = x.getImageData(9, 9, 22, 22).data;
  let sums = [0, 0, 0],
    cnt = 0;
  for (let i = 0; i < raw.length; i += 4) {
    if (raw[i + 3] && Math.min(raw[i], raw[i + 1], raw[i + 2]) < 228) {
      cnt++;
      for (let j = 0; j < 3; j++) sums[j] += raw[i + j];
    }
  }
  let tone = cnt
    ? "rgb(" + sums.map((s) => Math.round(s / cnt)).join(",") + ")"
    : "#a75029";
  let cap =
    { 18: "#f39213", 19: "#c51813", 20: "#81932c", 36: "#9b3162" }[n] ||
    ["#a13f28", "#c05616", "#bd3c18", "#4f7621", "#a2315f", "#86552b"][
      Math.floor(n / 18)
    ];
  x.fillStyle = "#fff1d4";
  x.fillRect(0, 0, 2048, 608);
  x.fillStyle = cap;
  [0, 597].forEach((y) => x.fillRect(0, y, 2048, 11));
  x.fillStyle = "#e69b37";
  [19, 585].forEach((y) => x.fillRect(0, y, 2048, 4));
  function put(s, size, y, limit = 525, at = 1024, color = "#411a0d") {
    x.textAlign = "center";
    x.fillStyle = color;
    x.font = "1000 " + size + "px Nunito, sans-serif";
    x.fillText(s, at, y, limit);
  }
  x.drawImage(symbol, 987, 37, 74, 74);
  put(name, 43, 149, 440);
  let words = p.title.split(" "),
    lines =
      words.length > 1 ? [words.slice(0, -1).join(" "), words.at(-1)] : words;
  lines.forEach((line, k) =>
    put(line, 85, (lines.length === 1 ? 286 : 247) + k * 82, 533),
  );
  x.globalCompositeOperation = "multiply";
  x.drawImage(img, ...crop, 918, lines.length === 1 ? 295 : 338, 212, 212);
  x.globalCompositeOperation = "source-over";
  put(p.weight + " g", 32, 572);
  for (let pos of [0, 2048]) {
    x.drawImage(symbol, pos - 55, 81, 110, 110);
    put(name, 55, 253, 500, pos);
    put(p.local, 56, 344, 520, pos, cap);
    put(p.urdu, 57, 428, 500, pos);
    put(p.weight + " g   •   Pakistan", 35, 516, 520, pos);
  }
  for (let pos of [512, 1536]) {
    x.drawImage(symbol, pos - 49, 245, 98, 98);
    put(p.group, 30, 390, 305, pos);
  }
  return { tex, tone, cap };
}
function mesh(view, pack, gl) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    canvas: view,
    context: gl,
    antialias: true,
  });
  renderer.setSize(660, 660, false);
  const scene = new T.Scene(),
    jar = new T.Group(),
    cam = new T.PerspectiveCamera(32, 1, 0.1, 40);
  cam.position.set(0, 1.55, 7.45);
  cam.lookAt(0, 0.08, 0);
  scene.add(jar, new T.HemisphereLight(0xfffffa, 0xffddbd, 1.52));
  function light(color, intensity, x, y, z) {
    let l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xfff5df, 2.12, -4, 6, 5);
  light(0xffefe6, 1, 6, 3, 4);
  light(0xfffffa, 3, 1, 3, -3);
  function mat(color, r = 0.32, map = null) {
    return new T.MeshStandardMaterial({ color, roughness: r, map });
  }
  function shape(g, m, y = 0) {
    let o = new T.Mesh(g, m);
    o.position.y = y;
    jar.add(o);
    return o;
  }
  function bottle(points, material) {
    shape(
      new T.LatheGeometry(
        points.map((a) => new T.Vector2(...a)),
        96,
      ),
      material,
    );
  }
  const tint = mat(pack.tone, 0.22),
    lid = mat(pack.cap, 0.29),
    gold = mat("#ffc15b", 0.26);
  bottle(
    [
      [0, -1.76],
      [0.92, -1.76],
      [1, -1.75],
      [1.075, -1.71],
      [1.118, -1.63],
      [1.13, -1.52],
      [1.13, 0.98],
      [1.115, 1.09],
      [1.065, 1.18],
      [0.997, 1.235],
      [0.95, 1.29],
      [0.945, 1.41],
      [0, 1.41],
    ],
    tint,
  );
  bottle(
    [
      [0, 1.35],
      [1.02, 1.35],
      [1.07, 1.38],
      [1.086, 1.425],
      [1.086, 1.765],
      [1.077, 1.805],
      [1.04, 1.84],
      [1, 1.85],
      [0, 1.85],
    ],
    lid,
  );
  function ring(rad, y, m, r = 0.025) {
    const o = shape(new T.TorusGeometry(rad, r, 10, 100), m, y);
    o.rotation.x = Math.PI / 2;
  }
  ring(1.066, 1.355, gold);
  ring(1.055, 1.786, lid);
  ring(1.071, -1.68, tint, 0.04);
  ring(0.95, 1.31, tint, 0.032);
  let ribs = new T.InstancedMesh(
    new T.CylinderGeometry(0.024, 0.024, 0.29, 8),
    lid,
    84,
  );
  for (let i = 0; i < 84; i++) {
    let a = (i * tau) / 84;
    ribs.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(
        1.08 * Math.cos(a),
        1.6,
        1.08 * Math.sin(a),
      ),
    );
  }
  jar.add(ribs);
  const map = new T.CanvasTexture(pack.tex);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  shape(
    new T.CylinderGeometry(1.136, 1.136, 2.23, 112, 1, true, -Math.PI),
    mat("#ffffff", 0.68, map),
    -0.25,
  );
  return {
    draw(a, tilt) {
      jar.rotation.set(tilt, a, 0);
      renderer.render(scene, cam);
    },
    destroy() {
      jar.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
        o.dispose?.();
      });
      map.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
function basic(view, { tex, tone, cap }) {
  const x = view.getContext("2d");
  const draw = (a) => {
    x.clearRect(0, 0, 660, 660);
    function rect(l, t, w, h, r, c) {
      x.fillStyle = c;
      x.beginPath();
      x.roundRect(l, t, w, h, r);
      x.fill();
    }
    const gloss = x.createLinearGradient(134, 0, 526, 0);
    for (const [n, c] of [
      [0, "#32160092"],
      [0.12, "#fff3"],
      [0.32, "#fff1"],
      [0.64, "#541f0008"],
      [1, "#3410028f"],
    ])
      gloss.addColorStop(n, c);
    rect(134, 143, 392, 463, 46, tone);
    rect(152, 79, 356, 104, 18, tone);
    rect(134, 54, 392, 103, 19, cap);
    for (let i = 0; i < 80; i++) {
      let b = (i * tau) / 80 + a;
      if (Math.cos(b) > 0)
        rect(328 + 194 * Math.sin(b), 62, 4, 78, 2, "#fffae039");
    }
    for (let i = -196; i < 196; i++) {
      const t = Math.asin(i / 196),
        u = (((0.5 + (t - a) / tau) % 1) + 1) % 1;
      x.drawImage(
        tex,
        Math.floor(u * 2048),
        0,
        1,
        608,
        i + 330,
        193 + 10 * Math.cos(t),
        1,
        350,
      );
    }
    rect(134, 143, 392, 463, 46, gloss);
    rect(134, 54, 392, 103, 19, gloss);
  };
  return { draw, destroy() {} };
}
export async function mount(host, p, name, D) {
  const pack = await label(p, name),
    view = canvas(660, 660);
  let gl = view.getContext("webgl2", { alpha: true, antialias: true }),
    renderer = gl ? mesh(view, pack, gl) : basic(view, pack);
  view.tabIndex = 0;
  view.setAttribute("role", "img");
  view.setAttribute(
    "aria-label",
    p.title + " jar. Drag or use arrow keys to turn.",
  );
  const animate =
    D.motion &&
    D.spinSpeed &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame,
    last,
    drag = false,
    angle = 0,
    tilt = 0,
    paused = false,
    s = 0;
  function paint() {
    renderer.draw(angle, tilt);
  }
  function loop(t) {
    if (!host.isConnected) return;
    if (!document.hidden && t - last > 32 && !drag && !paused) {
      s += (t - last) * 0.000023 * D.spinSpeed;
      angle = 0.4 * Math.sin(s);
      paint();
      last = t;
    }
    frame = requestAnimationFrame(loop);
  }
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, angle, tilt];
    paused = true;
  };
  view.onpointermove = (e) => {
    if (!drag) return;
    angle = drag[2] + ((e.clientX - drag[0]) / view.clientWidth) * 5;
    tilt = Math.max(
      -0.48,
      Math.min(0.42, drag[3] + (e.clientY - drag[1]) * 0.008),
    );
    paint();
  };
  view.onlostpointercapture = () => {
    drag = false;
  };
  view.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      paused = true;
      angle += e.key === "ArrowRight" ? 0.3 : -0.3;
      paint();
    }
  };
  host.replaceChildren(view);
  last = performance.now();
  paint();
  if (animate) frame = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(frame);
    renderer.destroy();
  };
}
