import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type NotationProps = {
  /** Hero scroll progress 0..1 (written by useScrollProgress). */
  progress: { current: number };
  /** Pointer inside the hero, -1..1 on both axes. */
  pointer: { current: { x: number; y: number } };
  mobile: boolean;
  reduced: boolean;
  onReady: (triangles: number) => void;
};

/* ---------- Dimensions (scene units) ---------- */
const S = 0.1;          // gap between two staff lines
const LEN = 7.2;        // staff length
const SHEET = 0.62;     // half height of the sheet ribbon

/* ---------- Feel ---------- */
const SOFT = 0.07;      // width of the reveal edge along the engraving order
const REST = 0.5;       // share of the score engraved on load, before any scroll
const WRITE_END = 0.55; // hero progress at which everything is engraved
const TILT = { x: 0.022, y: 0.034, ease: 3 };
const WAVE = { length: 2.3, cycles: 9, amp: 0.085, rise: 0.06 };
const DOLLY = new THREE.Vector3(1.5, 0.45, -2.3);
/** The front stave runs behind the name: it is engraved fainter and with fewer notes so the name stays legible. */
const FRONT = { alpha: 0.5, thin: { e4: "e2", s4: "q" } as Partial<Record<Group, Group>> };

const INK = new THREE.Color("#0d0d12");
const BURGUNDY = new THREE.Color("#7a4458");
const LINE = new THREE.Color("#e6eaf1");
const Z = new THREE.Vector3(0, 0, 1);

type StaffDef = { pos: [number, number, number]; rot: [number, number, number]; ph: number; key: "sharp" | "flat" | null; keys: number[] };
const STAVES: StaffDef[] = [
  { pos: [-2.75, -0.42, 1.25], rot: [0.02, 0.42, 0.035], ph: 0.4, key: "sharp", keys: [4, 1] },
  { pos: [-2.3, 0.36, -0.5], rot: [0.05, 0.55, 0.06], ph: 2.1, key: "flat", keys: [0] },
  { pos: [-1.7, 1.02, -2.5], rot: [0.08, 0.66, 0.085], ph: 3.7, key: "sharp", keys: [4, 1, 5] },
  { pos: [-0.9, 1.55, -4.8], rot: [0.1, 0.76, 0.1], ph: 5.2, key: null, keys: [] },
];

/** Treble clef centre line, in staff-gap units around the middle line. */
const CLEF: [number, number][] = [
  [0.05, -0.9], [0.45, -0.6], [0.6, -1.2], [0.15, -1.9], [-0.55, -1.5], [-0.75, -0.6], [-0.35, 0.4], [0.25, 1.4],
  [0.5, 2.5], [0.25, 3.4], [-0.05, 2.8], [-0.1, 1.5], [0.1, -1.0], [0.3, -3.0], [0.15, -3.6], [-0.3, -3.7], [-0.45, -3.3],
];

type Group = "q" | "h" | "w" | "e2" | "e4" | "s4";
const MEASURES: Group[][] = [
  ["e4", "q", "q"], ["q", "e2", "h"], ["s4", "e4", "q"], ["h", "e4"], ["e2", "e2", "q", "q"], ["q", "s4", "h"],
];

type Frame = { p: THREE.Vector3; t: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3 };
type Inst = { p: THREE.Vector3; q: THREE.Quaternion; s: THREE.Vector3; o: number; c: THREE.Color; a: number };
type Stroke = { geo: THREE.BufferGeometry; t0: number; t1: number; segs: number; sides: number };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A sheet that bends and twists gently along its length; returns its local frame at x. */
function staffFrame(def: StaffDef) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...def.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...def.rot)), new THREE.Vector3(1, 1, 1));
  const centre = (x: number, out: THREE.Vector3) => out.set(x, 0.15 * Math.sin(x * 0.5 + def.ph), 0.3 * Math.sin(x * 0.36 + def.ph * 1.7));
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return (x: number): Frame => {
    const p = centre(x, new THREE.Vector3());
    centre(x + 0.01, a); centre(x - 0.01, b);
    const t = a.clone().sub(b).normalize();
    const u0 = new THREE.Vector3(0, 1, 0).addScaledVector(t, -t.y).normalize();
    const n0 = new THREE.Vector3().crossVectors(t, u0);
    const phi = 0.2 * Math.sin(x * 0.3 + def.ph * 2.3);
    const u = u0.multiplyScalar(Math.cos(phi)).addScaledVector(n0, Math.sin(phi));
    const n = new THREE.Vector3().crossVectors(t, u);
    return { p: p.applyMatrix4(m), t: t.transformDirection(m), u: u.transformDirection(m), n: n.transformDirection(m) };
  };
}

/** Sweeps a flat elliptical profile along points lying on a sheet (nrm = sheet normal at each point). */
function sweep(pts: THREE.Vector3[], nrm: THREE.Vector3[], rw: (t: number) => number, rd: number, sides: number) {
  const pos: number[] = [], idx: number[] = [];
  const tan = new THREE.Vector3(), side = new THREE.Vector3();
  const last = pts.length - 1;
  pts.forEach((p, i) => {
    const n = nrm[i] ?? Z, next = pts[Math.min(i + 1, last)] ?? p, prev = pts[Math.max(i - 1, 0)] ?? p;
    tan.subVectors(next, prev).normalize();
    side.crossVectors(n, tan).normalize();
    const w = rw(i / last);
    for (let k = 0; k < sides; k++) {
      const ang = (k / sides) * Math.PI * 2;
      const c = Math.cos(ang) * w, s = Math.sin(ang) * rd;
      pos.push(p.x + side.x * c + n.x * s, p.y + side.y * c + n.y * s, p.z + side.z * c + n.z * s);
    }
  });
  for (let i = 0; i < last; i++) for (let k = 0; k < sides; k++) {
    const a = i * sides + k, b = i * sides + ((k + 1) % sides), c = a + sides, d = b + sides;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function dustTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d");
  if (x) {
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  }
  return new THREE.CanvasTexture(c);
}

/** Builds the whole engraved score once: sheets, staff lines, instanced notation, drawn strokes, light particles. */
function buildScore(mobile: boolean) {
  const staves = mobile ? STAVES.slice(0, 2) : STAVES;
  const span = 0.12 * (staves.length - 1) + 0.64;
  const root = new THREE.Group();
  const heads: Inst[] = [], opens: Inst[] = [], boxes: Inst[] = [];
  const strokes: Stroke[] = [];
  const trash: { dispose: () => void }[] = [];
  const rand = mulberry(11);
  const keep = <T extends { dispose: () => void }>(v: T) => { trash.push(v); return v; };

  // Sheets read as faint frosted glass: cool, matte, no warm tint.
  const paper = keep(new THREE.MeshStandardMaterial({ color: "#e4ebf5", roughness: 0.55, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }));
  const lineMat = keep(new THREE.MeshStandardMaterial({ color: LINE, roughness: 0.4, metalness: 0.25 }));
  const lacquer = { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 };
  const inkStroke = keep(new THREE.MeshPhysicalMaterial({ color: INK, ...lacquer }));
  const burgundyStroke = keep(new THREE.MeshPhysicalMaterial({ color: BURGUNDY, ...lacquer }));
  // Instances carry their own colour and a revealed amount `aW` that also fades them in.
  const fadeIn = <M extends THREE.Material>(mat: M, key: string) => {
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float aW;\nvarying float vW;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = aW;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vW;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.a *= vW;");
    };
    mat.customProgramCacheKey = () => key;
    return keep(mat);
  };
  const inkInst = fadeIn(new THREE.MeshPhysicalMaterial({ color: "#ffffff", ...lacquer, transparent: true }), "notation-ink");
  // Stems, beams and barlines are flat faces: kept satin so they stay ink dark instead of mirroring the fill light.
  const ruleInst = fadeIn(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.62, transparent: true }), "notation-rule");

  const lineSegs = mobile ? 90 : 150;
  staves.forEach((def, s) => {
    const fr = staffFrame(def);
    const ord = (x: number) => (s * 0.12 + (x / LEN) * 0.64) / span;
    const at = (x: number, y: number, z: number) => { const f = fr(x); return { f, p: f.p.clone().addScaledVector(f.u, y).addScaledVector(f.n, z) }; };
    const inst = (list: Inst[], x: number, y: number, z: number, rz: number, sx: number, sy: number, sz: number, c: THREE.Color, o = ord(x)) => {
      const { f, p } = at(x, y, z);
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.t, f.u, f.n));
      if (rz) q.multiply(new THREE.Quaternion().setFromAxisAngle(Z, rz));
      list.push({ p, q, s: new THREE.Vector3(sx, sy, sz), o, c, a: s === 0 ? FRONT.alpha : 1 });
    };
    const stroke = (pts: [number, number][], rw: (t: number) => number, c: THREE.Color, segs = 30) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
      const P: THREE.Vector3[] = [], N: THREE.Vector3[] = [];
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= segs; i++) {
        const l = curve.getPoint(i / segs);
        const { f, p } = at(l.x, l.y, 0.018);
        P.push(p); N.push(f.n); lo = Math.min(lo, l.x); hi = Math.max(hi, l.x);
      }
      const geo = keep(sweep(P, N, rw, 0.006, 6));
      const mesh = new THREE.Mesh(geo, c === BURGUNDY ? burgundyStroke : inkStroke);
      mesh.frustumCulled = false; mesh.castShadow = true; mesh.renderOrder = 2;
      root.add(mesh);
      strokes.push({ geo, t0: ord(lo), t1: ord(hi), segs, sides: 6 });
    };

    // Sheet ribbon
    {
      const nx = mobile ? 48 : 96, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= nx; i++) {
        const x = -0.3 + (i / nx) * (LEN + 0.6);
        for (const y of [-SHEET, SHEET]) { const { p } = at(x, y, -0.014); pos.push(p.x, p.y, p.z); }
      }
      for (let i = 0; i < nx; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = keep(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, paper);
      mesh.receiveShadow = true; mesh.renderOrder = 0; mesh.frustumCulled = false;
      root.add(mesh);
    }
    // Five fine lines
    for (let l = -2; l <= 2; l++) {
      const P: THREE.Vector3[] = [], N: THREE.Vector3[] = [];
      for (let i = 0; i <= lineSegs; i++) { const { f, p } = at((i / lineSegs) * LEN, l * S, 0); P.push(p); N.push(f.n); }
      const mesh = new THREE.Mesh(keep(sweep(P, N, () => 0.0042, 0.003, 4)), lineMat);
      mesh.frustumCulled = false; mesh.renderOrder = 1;
      root.add(mesh);
    }

    const yOf = (p: number) => (p * S) / 2;
    const head = (x: number, p: number, c: THREE.Color) => inst(heads, x, yOf(p), 0.022, 0.35, 0.062, 0.044, 0.022, c);
    const open = (x: number, p: number, c: THREE.Color) => inst(opens, x, yOf(p), 0.022, 0.35, 0.05, 0.033, 0.03, c);
    const stem = (x: number, y0: number, y1: number, dir: number, c: THREE.Color) =>
      inst(boxes, x + dir * 0.053, (y0 + y1) / 2, 0.014, 0, 0.009, Math.abs(y1 - y0), 0.008, c, ord(x));
    const bar = (x: number) => inst(boxes, x, 0, 0.004, 0, 0.008, 4 * S + 0.008, 0.006, LINE);

    // Clef and key signature
    stroke(CLEF.map(([cx, cy]) => [0.3 + cx * S, cy * S]), (t) => 0.005 + 0.013 * Math.sin(Math.PI * t) ** 0.8, INK, 72);
    inst(heads, 0.3 - 0.45 * S, -3.3 * S, 0.02, 0, 0.028, 0.028, 0.016, INK, ord(0.34));
    def.keys.forEach((p, i) => {
      const x = 0.55 + i * 0.085, y = yOf(p);
      if (def.key === "sharp") {
        for (const dx of [-0.02, 0.02]) inst(boxes, x + dx, y + dx * 0.3, 0.014, 0, 0.007, 0.27, 0.007, INK, ord(x));
        for (const dy of [-0.042, 0.042]) inst(boxes, x, y + dy, 0.016, 0.28, 0.09, 0.026, 0.008, INK, ord(x));
      } else {
        inst(boxes, x - 0.025, y + 0.07, 0.014, 0, 0.007, 0.25, 0.007, INK, ord(x));
        stroke([[x - 0.025, y + 0.03], [x + 0.02, y + 0.055], [x + 0.043, y + 0.02], [x + 0.02, y - 0.035], [x - 0.025, y - 0.058]],
          (t) => 0.004 + 0.008 * Math.sin(Math.PI * t), INK, 14);
      }
    });

    // Phrases
    let x = 0.9, pitch = Math.round(rand() * 6 - 3), measure = 0, lastNote = { x: 0, p: 0 };
    const step = () => { pitch = Math.max(-4, Math.min(4, pitch + Math.round(rand() * 4 - 2))); return pitch; };
    const single = (g: "q" | "h" | "w", c: THREE.Color) => {
      const p = step(), y = yOf(p), dir = p >= 0 ? -1 : 1;
      if (g === "q") head(x, p, c); else open(x, p, c);
      if (g !== "w") stem(x, y, y + dir * 3.4 * S, dir, c);
      lastNote = { x, p };
      x += g === "q" ? 0.34 : g === "h" ? 0.5 : 0.56;
    };
    const beamed = (count: number, gap: number, double: boolean, c: THREE.Color, slur: boolean) => {
      const ps = Array.from({ length: count }, step);
      const dir = ps.reduce((a, b) => a + b, 0) >= 0 ? -1 : 1;
      const xs = ps.map((_, i) => x + i * gap), ys = ps.map(yOf);
      const x0 = xs[0] ?? x, xl = xs[count - 1] ?? x, y0 = ys[0] ?? 0, yl = ys[count - 1] ?? 0;
      const slope = Math.max(-0.22, Math.min(0.22, (yl - y0) / (xl - x0)));
      let base = y0 + dir * 3.3 * S;
      const tip = (xi: number) => base + slope * (xi - x0);
      base += dir * Math.max(0, ...xs.map((xi, i) => 2.7 * S - dir * (tip(xi) - (ys[i] ?? 0))));
      xs.forEach((xi, i) => { head(xi, ps[i] ?? 0, c); stem(xi, ys[i] ?? 0, tip(xi), dir, c); });
      const mid = (x0 + xl) / 2 + dir * 0.053, len = (xl - x0) / Math.cos(Math.atan(slope)) + 0.009;
      for (let b = 0; b < (double ? 2 : 1); b++)
        inst(boxes, mid, tip((x0 + xl) / 2) - dir * (0.024 + b * 0.075), 0.014, Math.atan(slope), len, 0.048, 0.012, c, ord(mid));
      if (slur) {
        const off = -dir * 0.09;
        stroke([[x0, y0 + off], [(x0 + xl) / 2, (y0 + yl) / 2 + off - dir * (0.07 + 0.06 * (xl - x0))], [xl, yl + off]],
          (t) => 0.003 + 0.011 * Math.sin(Math.PI * t), c);
      }
      lastNote = { x: xl, p: ps[count - 1] ?? 0 };
      x = xl + gap + 0.14;
    };
    for (;;) {
      const accent = s === 0 && measure === 1;
      const drawn = MEASURES[Math.floor(rand() * MEASURES.length)] ?? [];
      const groups = s === 0 && !accent ? drawn.map((g) => FRONT.thin[g] ?? g) : drawn;
      const width = groups.reduce((a, g) => a + ({ q: 0.34, h: 0.5, w: 0.56, e2: 0.58, e4: 0.94, s4: 0.82 })[g], 0);
      if (x + width > LEN - 0.75) break;
      const c = accent ? BURGUNDY : INK, from = x;
      for (const g of groups) {
        if (g === "e2") beamed(2, 0.22, false, c, !accent && rand() < 0.35);
        else if (g === "e4") beamed(4, 0.2, false, c, !accent && rand() < 0.6);
        else if (g === "s4") beamed(4, 0.17, true, c, !accent && rand() < 0.5);
        else single(g, c);
      }
      if (accent) {
        stroke([[from, 0.4], [(from + x) / 2 - 0.1, 0.62], [x - 0.24, 0.4]], (t) => 0.003 + 0.013 * Math.sin(Math.PI * t), BURGUNDY, 40);
        // The phrase runs on as a thin smooth sound wave: notation becoming electronics.
        const w0 = x - 0.24, w1 = Math.min(w0 + WAVE.length, LEN - 0.4), n = WAVE.cycles * 8;
        stroke(Array.from({ length: n + 1 }, (_, i): [number, number] => {
          const t = i / n;
          return [w0 + (w1 - w0) * t, 0.4 + WAVE.rise * smooth(Math.min(1, t * 4)) + WAVE.amp * Math.sin(Math.PI * t) ** 1.5 * Math.sin(t * WAVE.cycles * Math.PI * 2)];
        }), (t) => 0.0016 + 0.003 * Math.sin(Math.PI * t), BURGUNDY, n * 3);
      }
      bar(x - 0.02);
      x += 0.16; measure++;
    }
    single("w", INK);
    if (s === 1) {
      const fx = lastNote.x, fy = Math.max(2 * S, yOf(lastNote.p)) + 0.13, r = 0.13;
      stroke(Array.from({ length: 9 }, (_, i): [number, number] => [fx - r * Math.cos((i / 8) * Math.PI), fy + r * Math.sin((i / 8) * Math.PI)]),
        (t) => 0.004 + 0.015 * Math.sin(Math.PI * t), INK, 24);
      inst(heads, fx, fy + 0.035, 0.02, 0, 0.022, 0.022, 0.014, INK);
    }
    bar(LEN - 0.07);
    inst(boxes, LEN - 0.015, 0, 0.004, 0, 0.026, 4 * S + 0.008, 0.006, LINE);
  });

  const sets = ([
    [new THREE.SphereGeometry(1, mobile ? 12 : 16, mobile ? 8 : 10), heads, inkInst],
    [new THREE.TorusGeometry(1, 0.36, 8, mobile ? 14 : 20), opens, inkInst],
    [new THREE.BoxGeometry(1, 1, 1), boxes, ruleInst],
  ] as const).map(([geo, list, mat]) => {
    keep(geo);
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    const w = new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1);
    geo.setAttribute("aW", w);
    list.forEach((it, i) => mesh.setColorAt(i, it.c));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.renderOrder = 2;
    root.add(mesh);
    return { mesh, list, w };
  });

  // Fine light particles, cool and sparse
  const count = mobile ? 110 : 320;
  const dustPos = new Float32Array(count * 3), speed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    dustPos[i * 3] = -4.5 + rand() * 10; dustPos[i * 3 + 1] = -2.4 + rand() * 5.2; dustPos[i * 3 + 2] = -9 + rand() * 12.5;
    speed[i] = 0.02 + rand() * 0.04;
  }
  const dustGeo = keep(new THREE.BufferGeometry());
  const dustAttr = new THREE.BufferAttribute(dustPos, 3);
  dustGeo.setAttribute("position", dustAttr);
  const dustMat = keep(new THREE.PointsMaterial({ color: "#c3ccdb", size: 0.026, map: keep(dustTexture()), transparent: true, opacity: 0.4, depthWrite: false, sizeAttenuation: true }));
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false; dust.renderOrder = 3;
  root.add(dust);

  const m = new THREE.Matrix4(), sc = new THREE.Vector3();
  let written = -1;
  return {
    root,
    /** Reveals the notation up to `amount` (0..1) along its order: a precise scale and opacity reveal, no hand-drawn wobble. */
    engrave(amount: number) {
      if (Math.abs(amount - written) < 0.0005) return;
      written = amount;
      const W = amount * (1 + SOFT);
      for (const { mesh, list, w } of sets) {
        list.forEach((it, i) => {
          const k = smooth(clamp01((W - it.o) / SOFT));
          sc.copy(it.s).multiplyScalar(Math.max(k, 0.0001));
          mesh.setMatrixAt(i, m.compose(it.p, it.q, sc));
          w.setX(i, k * it.a);
        });
        mesh.instanceMatrix.needsUpdate = true; w.needsUpdate = true;
      }
      for (const st of strokes) {
        const f = clamp01((W - st.t0) / Math.max(st.t1 - st.t0, SOFT));
        st.geo.setDrawRange(0, Math.round(f * st.segs) * st.sides * 6);
      }
    },
    drift(dt: number) {
      if (!dt) return;
      for (let i = 0; i < count; i++) {
        let z = (dustPos[i * 3 + 2] ?? 0) + (speed[i] ?? 0) * dt;
        if (z > 3.5) z -= 12.5;
        dustPos[i * 3 + 2] = z;
      }
      dustAttr.needsUpdate = true;
    },
    dispose() { for (const t of trash) t.dispose(); },
  };
}

function EngravedScore({ progress, pointer, mobile, reduced, onReady }: NotationProps) {
  const { gl, invalidate, scene, camera } = useThree();
  const score = useMemo(() => buildScore(mobile), [mobile]);
  const visible = useRef(true);
  const frames = useRef(0);
  const tilt = useRef({ x: 0, y: 0 });
  const rig = useMemo(() => ({
    pos: mobile ? new THREE.Vector3(-0.5, 0.1, 5.3) : new THREE.Vector3(-0.25, 0.3, 6.1),
    look: mobile ? new THREE.Vector3(-0.5, -0.5, 0) : new THREE.Vector3(0.1, 0.42, 0),
    target: new THREE.Vector3(),
  }), [mobile]);

  useEffect(() => () => score.dispose(), [score]);

  // Render only while the hero is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      visible.current = Boolean(entry?.isIntersecting);
      if (visible.current) invalidate();
    });
    io.observe(gl.domElement);
    return () => io.disconnect();
  }, [gl, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05), t = state.clock.elapsedTime;
    let amount = 1, e = 0, bx = 0, by = 0;
    if (!reduced) {
      const p = clamp01(progress.current);
      amount = REST * smooth(clamp01((t - 0.5) / 3.6)) + (1 - REST) * smooth(clamp01(p / WRITE_END));
      e = smooth(p);
      bx = 0.07 * Math.sin(t * 0.21); by = 0.045 * Math.sin(t * 0.17 + 1);
      const k = 1 - Math.exp(-TILT.ease * dt);
      tilt.current.x += (pointer.current.y * TILT.x - tilt.current.x) * k;
      tilt.current.y += (pointer.current.x * TILT.y - tilt.current.y) * k;
      score.drift(dt);
    }
    score.engrave(amount);
    camera.position.copy(rig.pos).addScaledVector(DOLLY, e);
    camera.position.x += bx; camera.position.y += by;
    camera.lookAt(rig.target.copy(rig.look).addScaledVector(DOLLY, e * 1.1));
    camera.rotateY(-tilt.current.y); camera.rotateX(-tilt.current.x);
    frames.current++;
    if (frames.current === 4) {
      let tris = 0;
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const geo = mesh.geometry;
        const n = (geo.index ? geo.index.count : geo.getAttribute("position")?.count ?? 0) / 3;
        tris += n * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : 1);
      });
      onReady(Math.round(tris));
    }
    // A few settling frames for the environment, then loop only when moving and visible.
    if (frames.current < 30 || (!reduced && visible.current)) state.invalidate();
  });

  return <primitive object={score.root} />;
}

/** Reads a CSS colour token as sRGB, so the fog matches the page background exactly. */
function cssColor(name: string, fallback: string) {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const x = c.getContext("2d", { willReadFrequently: true });
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (!x || !v) return fallback;
    x.fillStyle = v; x.fillRect(0, 0, 1, 1);
    const d = x.getImageData(0, 0, 1, 1).data;
    return `rgb(${d[0] ?? 0},${d[1] ?? 0},${d[2] ?? 0})`;
  } catch { return fallback; }
}

export default function Notation3D(props: NotationProps) {
  const navy = useMemo(() => cssColor("--background", "#141a28"), []);
  return (
    <Canvas
      flat
      shadows={props.mobile ? false : "percentage"}
      frameloop="demand"
      dpr={[1, props.mobile ? 1.5 : 2]}
      camera={{ position: [0, 0.3, 6.1], fov: 34, near: 0.3, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); }}
      style={{ pointerEvents: "none" }}
    >
      <fog attach="fog" args={[navy, 5.2, 13.5]} />
      <ambientLight intensity={0.35} color="#8a9cc8" />
      {/* Warm key from upper left, cool navy fill from the right, rim from behind */}
      <directionalLight position={[-5, 6, 5]} intensity={2.7} color="#ffeedd" castShadow={!props.mobile}
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0008} shadow-radius={3}
        shadow-camera-left={-6} shadow-camera-right={7} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={1} shadow-camera-far={24} />
      <directionalLight position={[6, 1, 3]} intensity={0.7} color="#5f7cc0" />
      <directionalLight position={[3, 3, -6]} intensity={1.6} color="#b9ccff" />
      <Environment resolution={128} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={["#090b12"]} />
        <Lightformer form="rect" intensity={3.2} color="#fff0e2" position={[-4, 4, 4]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#f0eee9" position={[0, 6, 0]} scale={[8, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#8fb0ff" position={[5, 1, -4]} scale={[3, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#e9e4dc" position={[4, -1, 5]} scale={[2, 6, 1]} target={[0, 0, 0]} />
      </Environment>
      <EngravedScore {...props} />
    </Canvas>
  );
}
