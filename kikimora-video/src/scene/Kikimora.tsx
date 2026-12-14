import { interpolate } from "remotion";
import { OL } from "./theme";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Pt = [number, number];

/** Arm/hand geometry is exported so threads can start at the fingertips. */
export const kikiPose = (frame: number, anim: number = frame) => {
  const reach = interpolate(frame, [150, 245], [0, 1], { ...c, easing: (t) => t * t * (3 - 2 * t) });
  const pinned = interpolate(frame, [280, 300], [0, 1], c);
  const e = reach * (1 - pinned);
  const sway = Math.sin(anim / 22) * 6;
  const near = {
    shoulder: [292, 836] as Pt,
    wrist: [lerp(316, 520, e) + sway * e, lerp(1010, 1010, e) + Math.sin(anim / 15) * 6 * e] as Pt,
  };
  const far = {
    shoulder: [214, 846] as Pt,
    wrist: [lerp(196, 470, e) + sway * e, lerp(1020, 1120, e)] as Pt,
  };
  const fingers = (wrist: Pt, base: number, seed: number): Pt[] =>
    [0, 1, 2, 3].map((i) => {
      const a = ((base + (i - 1.5) * 14 + Math.sin(anim / 9 + i + seed) * 6 * e) * Math.PI) / 180;
      const L = 44 + 30 * e;
      return [wrist[0] + Math.cos(a) * L, wrist[1] + Math.sin(a) * L];
    });
  return {
    e,
    pinned,
    near: { ...near, tips: fingers(near.wrist, lerp(90, 18, e), 0) },
    far: { ...far, tips: fingers(far.wrist, lerp(95, 30, e), 2) },
  };
};

const Arm: React.FC<{ shoulder: Pt; wrist: Pt; tips: Pt[]; e: number; shade?: boolean }> = ({ shoulder, wrist, tips, e, shade }) => {
  const elbow: Pt = [lerp(shoulder[0] + 10, (shoulder[0] + wrist[0]) / 2, e), lerp(shoulder[1] + 110, (shoulder[1] + wrist[1]) / 2 - 40, e)];
  const d = `M${shoulder[0]} ${shoulder[1]} L${elbow[0]} ${elbow[1]} L${wrist[0]} ${wrist[1]}`;
  const skin = shade ? "#6e7f88" : "#8ea0a8";
  return (
    <g>
      <path d={d} stroke={OL} strokeWidth="26" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={skin} strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={elbow[0]} cy={elbow[1]} r="9" fill={skin} stroke={OL} strokeWidth="4" />
      {/* ragged sleeve */}
      <path
        d={`M${shoulder[0] - 22} ${shoulder[1] - 14} L${lerp(shoulder[0], elbow[0], 0.55) - 14} ${lerp(shoulder[1], elbow[1], 0.55)} l10 14 l8 -12 l10 14 l6 -16 L${shoulder[0] + 22} ${shoulder[1] - 10} Z`}
        fill={shade ? "#2c363d" : "#3c4a52"}
        stroke={OL}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {tips.map((t, i) => (
        <g key={i}>
          <path d={`M${wrist[0]} ${wrist[1]} L${t[0]} ${t[1]}`} stroke={OL} strokeWidth="11" strokeLinecap="round" />
          <path d={`M${wrist[0]} ${wrist[1]} L${t[0]} ${t[1]}`} stroke={skin} strokeWidth="5" strokeLinecap="round" />
          <circle cx={(wrist[0] + t[0]) / 2} cy={(wrist[1] + t[1]) / 2} r="4.5" fill={skin} stroke={OL} strokeWidth="2.5" />
          <circle cx={wrist[0] + (t[0] - wrist[0]) * 0.78} cy={wrist[1] + (t[1] - wrist[1]) * 0.78} r="3.5" fill={skin} stroke={OL} strokeWidth="2" />
          <path
            d={`M${t[0]} ${t[1]} L${t[0] + (t[0] - wrist[0]) * 0.16} ${t[1] + (t[1] - wrist[1]) * 0.16}`}
            stroke="#3a3f44"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      ))}
      <circle cx={wrist[0]} cy={wrist[1]} r="13" fill={skin} stroke={OL} strokeWidth="5" />
    </g>
  );
};

/** Wrap bands = Kikimora tied up with her own threads. */
const Bands: React.FC<{ frame: number }> = ({ frame }) => {
  const ys = [1300, 1230, 1160, 1090, 1020, 950, 880, 820];
  return (
    <g>
      {ys.map((y, i) => {
        const p = interpolate(frame, [280 + i * 5.5, 290 + i * 5.5], [0, 1], c);
        if (p <= 0) return null;
        const half = y < 900 ? 95 : 85 + (y - 900) / 9;
        const d = `M${232 - half} ${y + 12} Q232 ${y + 44} ${232 + half} ${y - 14}`;
        return (
          <g key={y}>
            <path d={d} stroke={OL} strokeWidth="13" fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" />
            <path d={d} stroke="#d4d9e2" strokeWidth="6" fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

type KikiProps = {
  /** Story time: drives appearance, reaching, tying up, exit. */
  frame: number;
  /** Idle-motion time (hair, breathing, sway). Defaults to `frame`. */
  anim?: number;
  /** 0..1 — sink her body into shadow so only the glowing eyes read. */
  dark?: number;
};

export const Kikimora: React.FC<KikiProps> = ({ frame, anim = frame, dark = 0 }) => {
  const appear = interpolate(frame, [108, 145], [0, 1], c);
  const lean = interpolate(frame, [110, 245], [0, 7], c);
  const pose = kikiPose(frame, anim);
  const tied = interpolate(frame, [280, 326], [0, 1], c);
  const struggle = tied * Math.sin(anim / 3.2) * 3.5;
  const exit = interpolate(frame, [368, 396], [0, 1], { ...c, easing: (t) => t * t });
  const breathe = Math.sin(anim / 20) * 4;
  const shadow = dark ? { filter: `brightness(${1 - dark})` } : undefined;
  const eyeBlink = Math.sin(anim / 47) > 0.985;

  // hair strands
  const strands = new Array(20).fill(0).map((_, i) => {
    const x0 = 208 + i * 6.2;
    const len = 300 + ((i * 53) % 110);
    const w = Math.sin(anim / 18 + i * 0.9) * 10;
    const x1 = x0 + 24 + w;
    return `M${x0} 700 C${x0 + 30} ${760 + w} ${x0 - 10 + w} ${860} ${x1} ${700 + len}`;
  });

  return (
    <g
      opacity={appear * (1 - exit)}
      transform={`translate(${-exit * 30} ${exit * 40}) rotate(${lean - exit * 10 + struggle} 232 1520)`}
    >
      <defs>
        <filter id="paleGlow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g style={shadow}>
        {/* far arm behind the body */}
        {pose.pinned < 1 && <Arm {...pose.far} e={pose.e} shade />}
        {/* thin tattered dress */}
        <path
          d={`M190 ${800 + breathe} C160 900 150 1150 130 1520 l22 -26 l18 30 l20 -34 l22 30 l18 -28 l24 32 l20 -30 l22 28 l18 -26 l20 24 C320 1200 314 940 300 ${812 + breathe} Z`}
          fill="#3c4a52"
          stroke={OL}
          strokeWidth="8"
          strokeLinejoin="round"
        />
        <path d="M270 860 C290 1000 300 1200 304 1480 L330 1500 C320 1200 314 960 300 820 Z" fill="#232c33" opacity="0.7" />
        {/* moonlit rim light */}
        <path d="M180 830 C164 940 156 1150 140 1480" stroke="#a9bfd6" strokeWidth="5" fill="none" opacity="0.45" strokeLinecap="round" />
        {/* hunched back */}
        <path d={`M176 ${820 + breathe} C170 760 220 720 290 744 C320 760 318 800 304 ${830 + breathe} Z`} fill="#3c4a52" stroke={OL} strokeWidth="8" />
        {/* head pushed forward */}
        <ellipse cx="270" cy="744" rx="46" ry="54" fill="#8ea0a8" stroke={OL} strokeWidth="7" />
        {/* tangled hair mass covering the face */}
        <path
          d="M214 712 C206 660 250 640 286 650 C322 660 330 700 326 740 C332 820 330 900 318 1000 l-12 -20 l-10 34 l-14 -30 l-12 40 l-14 -36 l-12 30 l-10 -40 l-12 26 C204 900 204 800 214 712 Z"
          fill="#9aa3ad"
          stroke={OL}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        {strands.map((d, i) => (
          <path key={i} d={d} stroke={i % 3 ? "#6d7580" : "#c3c9d0"} strokeWidth={i % 3 ? 3.5 : 2.5} fill="none" opacity="0.9" />
        ))}
      </g>
      {/* glowing pale eyes peeking through hair — never darkened */}
      <g filter="url(#paleGlow)" opacity={interpolate(frame, [125, 140], [0, 1], c) * (0.85 + 0.15 * Math.sin(anim / 6))}>
        <ellipse cx="256" cy="756" rx="12" ry={tied > 0.3 || eyeBlink ? 2 : 7} fill="#e9fbff" />
        <ellipse cx="292" cy="752" rx="12" ry={tied > 0.3 || eyeBlink ? 2 : 7} fill="#e9fbff" />
        <circle cx="256" cy="756" r="2.5" fill="#5a7a88" />
        <circle cx="292" cy="752" r="2.5" fill="#5a7a88" />
      </g>
      <g style={shadow}>
        <path d="M248 740 C252 800 246 840 252 900 M284 740 C290 790 280 830 290 880" stroke="#6d7580" strokeWidth="3" fill="none" />
        {/* near arm */}
        {pose.pinned < 1 ? (
          <Arm {...pose.near} e={pose.e} />
        ) : (
          <path d="M292 836 L300 960 L286 1040" stroke={OL} strokeWidth="26" fill="none" strokeLinecap="round" />
        )}
        {pose.pinned >= 1 && <path d="M292 836 L300 960 L286 1040" stroke="#8ea0a8" strokeWidth="13" fill="none" strokeLinecap="round" />}
        <Bands frame={frame} />
      </g>
      <Threads frame={frame} anim={anim} pose={pose} angle={lean + struggle} />
    </g>
  );
};

const rotPt = ([x, y]: Pt, deg: number, [cx, cy]: Pt): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** Grey threads stretching from her fingertips toward the kid. */
const Threads: React.FC<{ frame: number; anim: number; pose: ReturnType<typeof kikiPose>; angle: number }> = ({ frame, anim, pose, angle }) => {
  const grow = interpolate(frame, [165, 250], [0, 0.93], c);
  const retract = interpolate(frame, [278, 296], [1, 0], c);
  const p = grow * retract;
  if (p <= 0.001) return null;
  const targets: Pt[] = [
    [700, 1205],
    [730, 1250],
    [690, 1290],
    [770, 1300],
    [650, 1240],
    [720, 1170],
    [800, 1210],
    [680, 1320],
  ];
  const tips = [...pose.near.tips, ...pose.far.tips];
  return (
    <g>
      {tips.map((tip, i) => {
        const [tx, ty] = rotPt(targets[i], -angle, [232, 1520]);
        const w = Math.sin(anim / 12 + i * 1.3) * 26;
        const mx = (tip[0] + tx) / 2 + w;
        const my = (tip[1] + ty) / 2 + 70 + Math.cos(anim / 16 + i) * 18;
        const d = `M${tip[0]} ${tip[1]} Q${mx} ${my} ${tx} ${ty}`;
        return (
          <g key={i}>
            <path d={d} stroke="#0a0c1b" strokeWidth="7" fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" opacity="0.8" />
            <path d={d} stroke="#c8ced8" strokeWidth="3" fill="none" pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};
