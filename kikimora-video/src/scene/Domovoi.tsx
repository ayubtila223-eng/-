import { interpolate } from "remotion";
import { OL } from "./theme";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const AmberEye: React.FC<{ x: number; y: number; r: number; closed?: boolean }> = ({ x, y, r, closed }) =>
  closed ? (
    <path d={`M${x - r} ${y} Q${x} ${y + r} ${x + r} ${y}`} stroke={OL} strokeWidth="4" fill="none" strokeLinecap="round" />
  ) : (
    <g>
      <circle cx={x} cy={y} r={r * 2.4} fill="#ffb347" opacity="0.25" filter="url(#amberGlow)" />
      <circle cx={x} cy={y} r={r} fill="#ffc35a" stroke={OL} strokeWidth="3" />
      <ellipse cx={x} cy={y} rx={r * 0.3} ry={r * 0.7} fill="#5a2a00" />
    </g>
  );

export const AmberGlowDefs: React.FC = () => (
  <defs>
    <filter id="amberGlow" x="-300%" y="-300%" width="700%" height="700%">
      <feGaussianBlur stdDeviation="8" />
    </filter>
  </defs>
);

/** Two amber eyes lighting up in the dark gap behind the stove. */
export const PeekingEyes: React.FC<{ frame: number }> = ({ frame }) => {
  const on = interpolate(frame, [222, 236], [0, 1], c);
  if (on <= 0 || frame >= 258) return null;
  const blink = frame > 244 && frame < 249;
  return (
    <g opacity={on} transform="translate(782 930)">
      <circle r="70" fill="#ff9a2e" opacity={0.12 * on} filter="url(#amberGlow)" />
      <AmberEye x={-16} y={0} r={10} closed={blink} />
      <AmberEye x={16} y={0} r={10} closed={blink} />
    </g>
  );
};

export type Pose = "leap" | "spin" | "hips";

/** Domovoi: cat-sized old man, grey beard, red belted shirt, bast shoes. Origin = feet. */
export const DomovoiFigure: React.FC<{ frame: number; pose: Pose; wink?: boolean }> = ({ frame, pose, wink }) => {
  const beardSway = Math.sin(frame / 6) * 3;
  const armL =
    pose === "hips" ? "M-30 -92 L-52 -70 L-34 -56" : pose === "leap" ? "M-30 -92 L-56 -120 L-62 -150" : "M-30 -92 L-70 -96 L-92 -88";
  const armR =
    pose === "hips" ? "M30 -92 L52 -70 L34 -56" : pose === "leap" ? "M30 -92 L56 -120 L62 -150" : "M30 -92 L70 -96 L92 -88";
  const handL = pose === "hips" ? [-34, -56] : pose === "leap" ? [-62, -150] : [-92, -88];
  const handR = pose === "hips" ? [34, -56] : pose === "leap" ? [62, -150] : [92, -88];
  const legs = pose === "leap" ? ["M-12 -40 L-26 -14", "M12 -40 L30 -22"] : ["M-12 -40 L-14 -10", "M12 -40 L14 -10"];
  return (
    <g>
      {/* legs with leg-wraps */}
      {legs.map((d, i) => (
        <g key={i}>
          <path d={d} stroke={OL} strokeWidth="22" strokeLinecap="round" />
          <path d={d} stroke="#d8cfb6" strokeWidth="12" strokeLinecap="round" />
        </g>
      ))}
      {/* bast shoes */}
      {(pose === "leap" ? [[-30, -10], [34, -18]] : [[-18, -6], [18, -6]]).map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx="19" ry="11" fill="#d9b45a" stroke={OL} strokeWidth="5" />
          <path d={`M${x - 10} ${y - 6} l20 12 M${x - 10} ${y + 6} l20 -12 M${x} ${y - 10} v20`} stroke="#9a7a30" strokeWidth="2.5" />
        </g>
      ))}
      {/* arms (red sleeves) */}
      {[armL, armR].map((d, i) => (
        <g key={i}>
          <path d={d} stroke={OL} strokeWidth="22" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} stroke="#c0392b" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <circle cx={handL[0]} cy={handL[1]} r="9" fill="#f0c9a0" stroke={OL} strokeWidth="4" />
      <circle cx={handR[0]} cy={handR[1]} r="9" fill="#f0c9a0" stroke={OL} strokeWidth="4" />
      {/* red shirt */}
      <path d="M-36 -36 L-28 -104 Q0 -114 28 -104 L36 -36 Q0 -28 -36 -36 Z" fill="#c0392b" stroke={OL} strokeWidth="6" strokeLinejoin="round" />
      <path d="M8 -108 Q28 -104 28 -104 L36 -36 Q20 -32 8 -32 Z" fill="#8e2a20" opacity="0.6" />
      {/* belt with tassel */}
      <rect x="-37" y="-58" width="74" height="10" rx="3" fill="#2f3b78" stroke={OL} strokeWidth="4" />
      <path d={`M22 -50 l${4 + beardSway} 22 M28 -50 l${8 + beardSway} 20`} stroke="#d9b45a" strokeWidth="4" strokeLinecap="round" />
      {/* head */}
      <circle cx="0" cy="-138" r="34" fill="#f0c9a0" stroke={OL} strokeWidth="6" />
      {/* grey hair tufts */}
      <path d="M-34 -146 C-48 -160 -40 -180 -24 -172 C-20 -186 -2 -184 0 -172 C6 -186 26 -184 24 -170 C40 -176 48 -158 34 -146 C24 -160 -24 -160 -34 -146 Z" fill="#c9cdd6" stroke={OL} strokeWidth="5" />
      {/* long grey beard */}
      <path
        d={`M-32 -132 C-40 -96 -30 -60 ${-8 + beardSway} -34 L${beardSway} -18 L${8 + beardSway} -34 C30 -60 40 -96 32 -132 C20 -116 -20 -116 -32 -132 Z`}
        fill="#d4d8e0"
        stroke={OL}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d={`M-14 -110 Q-12 -80 ${-4 + beardSway} -50 M10 -110 Q12 -80 ${6 + beardSway} -54`} stroke="#9ea4b2" strokeWidth="3" fill="none" />
      {/* mustache */}
      <path d="M-26 -118 Q-12 -128 0 -120 Q12 -128 26 -118 Q12 -112 0 -116 Q-12 -112 -26 -118 Z" fill="#bfc4ce" stroke={OL} strokeWidth="4" />
      {/* nose */}
      <circle cx="0" cy="-128" r="9" fill="#e8988a" stroke={OL} strokeWidth="4" />
      {/* bushy brows */}
      <path d="M-26 -154 Q-14 -162 -4 -152" stroke="#c9cdd6" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M26 -154 Q14 -162 4 -152" stroke="#c9cdd6" strokeWidth="8" strokeLinecap="round" fill="none" />
      <AmberEye x={-12} y={-142} r={7} />
      <AmberEye x={12} y={-142} r={7} closed={wink} />
    </g>
  );
};

/** Where Domovoi is and how he's drawn at a given frame (after the leap starts). */
export const domovoiState = (frame: number) => {
  if (frame < 258) return null;
  if (frame < 276) {
    const t = interpolate(frame, [258, 276], [0, 1], c);
    const x = 790 + (340 - 790) * t;
    const y = 990 + (1090 - 990) * t - Math.sin(Math.PI * t) * 260;
    return { x, y, rot: -t * 360, scale: 1.35, pose: "leap" as Pose, front: true };
  }
  if (frame < 326) {
    // spiral around Kikimora from her knees up to her shoulders
    const t = interpolate(frame, [276, 326], [0, 1], c);
    const th = t * Math.PI * 2 * 4;
    const x = 232 + Math.cos(th) * 150;
    const y = 1340 - t * 500 + Math.sin(th) * 20;
    const front = Math.sin(th) > 0;
    return { x, y, rot: Math.cos(th) * 20, scale: front ? 1.3 : 1.05, pose: "spin" as Pose, front, flip: Math.sin(th) < 0 };
  }
  // hop down onto the footboard and stand proud
  const t = interpolate(frame, [326, 342], [0, 1], c);
  const x = 382 + (358 - 382) * t;
  const y = 840 + (1216 - 840) * t - Math.sin(Math.PI * t) * 80;
  return { x, y, rot: 0, scale: 1.45, pose: (t < 1 ? "leap" : "hips") as Pose, front: true };
};

export const Domovoi: React.FC<{ frame: number; layer: "front" | "back" }> = ({ frame, layer }) => {
  const s = domovoiState(frame);
  if (!s) return null;
  if ((layer === "front") !== s.front) return null;
  const wink = frame > 420 && frame < 436;
  const bob = s.pose === "hips" ? Math.sin(frame / 10) * 2 : 0;
  return (
    <g style={{ filter: s.front ? undefined : "brightness(0.5)" }} transform={`translate(${s.x} ${s.y + bob}) rotate(${s.rot} 0 -90) scale(${(s as { flip?: boolean }).flip ? -s.scale : s.scale} ${s.scale})`}>
      {s.pose !== "hips" && (
        <g opacity="0.5">
          <path d="M-60 -60 h-70 M-50 -110 h-90 M-60 -150 h-60" stroke="#ffd28a" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      <DomovoiFigure frame={frame} pose={s.pose} wink={wink} />
    </g>
  );
};
