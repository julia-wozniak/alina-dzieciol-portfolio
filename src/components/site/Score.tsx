import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Decorative graphic score for the home page. Every mark carries a threshold `--f`
 * (0..1 along the playhead's path); CSS ignites it once the scroll-driven `--q` passes it.
 */
type F = (x: number) => number;
const S = "currentColor";
const LINES = [0, 10, 20, 30, 40];
const at = (f: F, x: number) => ({ "--f": f(x).toFixed(4) }) as CSSProperties;

function M({ f, x, k, n, children }: { f: F; x: number; k?: boolean | undefined; n?: boolean; children: ReactNode }) {
  return <g className={cn("mk", n && "mk-n", k && "mk-key")} style={at(f, x)}>{children}</g>;
}

function N({ f, x, y, stem, k, open }: { f: F; x: number; y: number; stem?: "up" | "down" | undefined; k?: boolean | undefined; open?: boolean | undefined }) {
  return (
    <M f={f} x={x} k={k} n>
      <ellipse cx={x} cy={y} rx="6.2" ry="4.4" transform={`rotate(-18 ${x} ${y})`} fill={open ? "none" : S} stroke={S} strokeWidth={open ? 1.6 : 0} />
      {stem === "up" && <rect x={x + 4.9} y={y - 33} width="1.4" height="32" />}
      {stem === "down" && <rect x={x - 6.3} y={y + 1} width="1.4" height="32" />}
    </M>
  );
}

/** A long line split into pieces so the playhead "plays" it progressively. */
function Run({ f, x1, y1, x2, y2, n = 8, w = 1.6, k }: { f: F; x1: number; y1: number; x2: number; y2: number; n?: number; w?: number; k?: boolean | undefined }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = i / n, b = (i + 1) / n;
        const xa = x1 + (x2 - x1) * a, xb = x1 + (x2 - x1) * b;
        return (
          <M key={i} f={f} x={xa} k={k}>
            <line x1={xa} y1={y1 + (y2 - y1) * a} x2={xb} y2={y1 + (y2 - y1) * b} stroke={S} strokeWidth={w} strokeLinecap="round" />
          </M>
        );
      })}
    </>
  );
}

/** Measured tremolo: a row of repeated slashes under one bracket, stroke by stroke. */
function Tremolo({ f, x1, x2, y, amp = 7, step = 9, k }: { f: F; x1: number; x2: number; y: number; amp?: number; step?: number; k?: boolean | undefined }) {
  const strokes = Math.floor((x2 - x1) / step);
  return (
    <>
      {Array.from({ length: strokes }, (_, i) => {
        const x = x1 + i * step;
        return (
          <M key={i} f={f} x={x} k={k}>
            <line x1={x} y1={y + amp} x2={x + step * 0.55} y2={y - amp} stroke={S} strokeWidth="2.2" strokeLinecap="round" />
            <line x1={x} y1={y - amp - 6} x2={x + step} y2={y - amp - 6} stroke={S} strokeWidth="1" />
          </M>
        );
      })}
    </>
  );
}

function Txt({ f, x, y, k, children }: { f: F; x: number; y: number; k?: boolean | undefined; children: string }) {
  return (
    <M f={f} x={x} k={k}>
      <text x={x} y={y} className="font-display italic" fontSize="26">{children}</text>
    </M>
  );
}

function Fermata({ f, x, y, k }: { f: F; x: number; y: number; k?: boolean | undefined }) {
  return (
    <M f={f} x={x} k={k} n>
      <path d={`M${x - 15} ${y}a15 14 0 0 1 30 0`} fill="none" stroke={S} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={x} cy={y - 4} r="2.6" />
    </M>
  );
}

function Trem({ f, x, y }: { f: F; x: number; y: number }) {
  return (
    <M f={f} x={x}>
      {[0, 6, 12].map((o) => <line key={o} x1={x - 7} y1={y + o + 2.5} x2={x + 7} y2={y + o - 2.5} stroke={S} strokeWidth="2.4" />)}
    </M>
  );
}

function Bar({ f, x }: { f: F; x: number }) {
  return <M f={f} x={x}><rect x={x} y="0" width="1.2" height="40" /></M>;
}

/** Classical opening. */
function SegA({ f }: { f: F }) {
  return (
    <>
      <Txt f={f} x={6} y={74}>pp</Txt>
      <N f={f} x={42} y={30} stem="up" />
      <N f={f} x={80} y={20} stem="up" />
      <M f={f} x={126}><polygon points="130.9,-8 222.3,-23 222.3,-18 130.9,-3" /></M>
      <N f={f} x={126} y={25} stem="up" />
      <N f={f} x={156} y={20} stem="up" />
      <N f={f} x={186} y={15} stem="up" />
      <N f={f} x={216} y={10} stem="up" k />
      <N f={f} x={262} y={30} stem="up" open />
      <N f={f} x={302} y={25} stem="up" />
      <Trem f={f} x={307.6} y={-2} />
      <N f={f} x={350} y={20} open k />
      <Fermata f={f} x={350} y={-12} k />
      <Bar f={f} x={390} />
    </>
  );
}

/** Notation starts to bend: cluster, glissando, measured tremolo. */
function SegB({ f }: { f: F }) {
  return (
    <>
      <Txt f={f} x={2} y={76} k>sfz</Txt>
      <M f={f} x={22} k n><rect x="22" y="4" width="50" height="32" /></M>
      <N f={f} x={88} y={34} />
      <Run f={f} x1={96} y1={32} x2={236} y2={-8} n={10} />
      <M f={f} x={232}><line x1="232" y1="-10" x2="252" y2="-10" stroke={S} strokeWidth="1" /></M>
      <N f={f} x={242} y={-10} k />
      <Tremolo f={f} x1={140} x2={338} y={64} />
      <M f={f} x={264}><path d="M264 -36L352 -46M264 -36L352 -26" fill="none" stroke={S} strokeWidth="1.3" /></M>
      <N f={f} x={278} y={20} stem="down" />
      <N f={f} x={308} y={25} stem="down" />
      <N f={f} x={340} y={10} stem="down" />
      <Trem f={f} x={334.4} y={26} />
      <Bar f={f} x={390} />
    </>
  );
}

/** Pure graphic score. */
function SegC({ f }: { f: F }) {
  return (
    <>
      <M f={f} x={26}><circle cx="60" cy="20" r="34" fill="none" stroke={S} strokeWidth="1.4" /></M>
      <M f={f} x={60} k n><circle cx="60" cy="20" r="5.5" /></M>
      <M f={f} x={112}><polygon points="112,50 200,-20 207,-12 119,58" /></M>
      <M f={f} x={150}>
        {[-34, -20, -6, 8].map((y) => <line key={y} x1="126" y1="20" x2="236" y2={y} stroke={S} strokeWidth="1" />)}
      </M>
      <N f={f} x={240} y={5} />
      <N f={f} x={256} y={35} />
      <N f={f} x={272} y={15} />
      <N f={f} x={288} y={45} k />
      <N f={f} x={304} y={-5} />
      <M f={f} x={252}><path d="M252 -34Q312 -78 372 -26" fill="none" stroke={S} strokeWidth="1.4" /></M>
      <Fermata f={f} x={318} y={-64} k />
      {[8, 16, 26, 14, 34, 20, 44, 28].map((h, i) => {
        const x = 330 + i * 8;
        return <M key={i} f={f} x={x}><rect x={x} y={20 - h / 2} width="1.6" height={h} /></M>;
      })}
      <Txt f={f} x={338} y={78}>pp</Txt>
    </>
  );
}

/** Densest passage, already leaning towards electronics. */
function SegD({ f }: { f: F }) {
  const xs = [22, 47, 72, 97, 122, 147];
  return (
    <>
      <M f={f} x={22}><polygon points="15.7,39 142.1,64 142.1,69 15.7,44" /></M>
      {xs.map((x, i) => <N key={x} f={f} x={x} y={5 + i * 5} stem="down" k={i === 0} />)}
      <Txt f={f} x={166} y={78} k>sfz</Txt>
      <M f={f} x={176} k n><rect x="176" y="-6" width="30" height="32" /></M>
      <M f={f} x={212} n><rect x="212" y="14" width="14" height="32" /></M>
      <Tremolo f={f} x1={236} x2={330} y={-30} />
      <Run f={f} x1={236} y1={0} x2={332} y2={44} n={8} />
      <N f={f} x={342} y={45} />
      <Fermata f={f} x={300} y={-52} />
      {[[352, 10], [360, 28], [366, 2], [374, 36], [380, 18], [388, 44], [394, 8]].map(([x, y]) => (
        <M key={x} f={f} x={x as number} n><circle cx={x} cy={y} r="2.4" /></M>
      ))}
    </>
  );
}

/** Where notation dissolves into a waveform. */
function Dissolve({ f, width }: { f: F; width: number }) {
  const n = Math.floor(width / 8);
  const ghosts: [number, number][] = [[30, 10], [72, 30], [124, 20], [182, 5], [244, 35], [312, 15], [384, 25], [430, 10]];
  return (
    <>
      <g className="ghost">
        {ghosts.filter(([x]) => x < width - 10).map(([x, y]) => (
          <g key={x}>
            <ellipse cx={x} cy={y} rx="6.2" ry="4.4" transform={`rotate(-18 ${x} ${y})`} />
            <rect x={x + 4.9} y={y - 33} width="1.4" height="32" />
          </g>
        ))}
      </g>
      {Array.from({ length: n }, (_, i) => {
        const u = i / (n - 1);
        const h = +(10 + 84 * Math.abs(Math.sin(i * 0.83) * Math.sin(i * 0.21 + 0.7)) * (0.5 + 0.5 * Math.sin(u * Math.PI))).toFixed(1);
        const x = i * 8 + 3;
        return (
          <rect key={i} className={cn("bar", i % 9 === 4 && "mk-key")} x={x} y={+(20 - h / 2).toFixed(1)} width="2.2" height={h}
            style={{ "--u": u.toFixed(3), "--f": f(x).toFixed(4) } as CSSProperties} />
        );
      })}
    </>
  );
}

function StaffLines({ x1, x2, y0 }: { x1: number; x2: number; y0: number }) {
  return <>{LINES.map((y) => <line key={y} x1={x1} y1={y0 + y} x2={x2} y2={y0 + y} stroke="var(--foreground)" strokeOpacity="0.3" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}</>;
}

const W = 2200;
const TAIL = 1740;

/** One long system, wider than the viewport. */
export function ScoreDesktop({ className }: { className?: string }) {
  const seg = (x0: number): F => (x) => (x0 + x) / W;
  const y0 = 125;
  return (
    <svg viewBox={`0 0 ${W} 300`} aria-hidden fill="currentColor" className={cn("block h-auto w-full text-foreground", className)}>
      <g className="score-staff">
        <StaffLines x1={0} x2={TAIL} y0={y0} />
        <g className="staff-tail"><StaffLines x1={TAIL} x2={W} y0={y0} /></g>
      </g>
      <g className="score-marks">
        <g transform={`translate(70 ${y0})`}><SegA f={seg(70)} /></g>
        <g transform={`translate(490 ${y0})`}><SegB f={seg(490)} /></g>
        <g transform={`translate(910 ${y0})`}><SegC f={seg(910)} /></g>
        <g transform={`translate(1330 ${y0})`}><SegD f={seg(1330)} /></g>
        <g transform={`translate(${TAIL} ${y0})`}><Dissolve f={seg(TAIL)} width={W - TAIL} /></g>
      </g>
      <rect className="ph ph-wide" x="-1" y="24" width="2" height="250" fill="var(--burgundy-light)" />
    </svg>
  );
}

/** Tall narrow system: two stacked staves, waveform underneath. */
export function ScoreMobile({ className }: { className?: string }) {
  const f1: F = (x) => (x / 400) * 0.38;
  const f2: F = (x) => 0.38 + (x / 400) * 0.38;
  const f3: F = (x) => 0.78 + (x / 400) * 0.22;
  return (
    <svg viewBox="0 0 400 590" aria-hidden fill="currentColor" className={cn("block text-foreground", className)}>
      <g className="score-staff">
        <StaffLines x1={0} x2={400} y0={95} />
        <StaffLines x1={0} x2={400} y0={285} />
        <g className="staff-tail"><StaffLines x1={0} x2={400} y0={480} /></g>
      </g>
      <g className="score-marks">
        <g transform="translate(0 95)"><SegA f={f1} /></g>
        <g transform="translate(0 285)"><SegD f={f2} /></g>
        <g transform="translate(0 480)"><Dissolve f={f3} width={400} /></g>
      </g>
      <rect className="ph ph-1" x="-1" y="40" width="2" height="150" fill="var(--burgundy-light)" />
      <rect className="ph ph-2" x="-1" y="225" width="2" height="150" fill="var(--burgundy-light)" />
      <rect className="ph ph-3" x="-1" y="430" width="2" height="140" fill="var(--burgundy-light)" />
    </svg>
  );
}

export function FermataGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden className={className} fill="currentColor">
      <path d="M4 36a28 28 0 0 1 56 0" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="32" cy="29" r="4.2" />
    </svg>
  );
}
