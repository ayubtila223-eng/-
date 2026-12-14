import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { OL } from "../scene/theme";
import { Camera, Vignette } from "./Camera";
import { Snow } from "./Snow";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const KITCHEN_DURATION = 210;

const WOOD = "#6a4a3a";
const WOOD_DARK = "#4a3228";

const Stick: React.FC<{ d: string; w: number; color?: string }> = ({ d, w, color = WOOD }) => (
  <>
    <path d={d} stroke={OL} strokeWidth={w + 8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Old wooden spinning wheel turning by itself. Origin = floor under its middle. */
const SpinningWheelBig: React.FC<{ frame: number }> = ({ frame }) => {
  const angle = frame * 2.6;
  const rad = (angle * Math.PI) / 180;
  const W = { x: -45, y: -300 }; // wheel axle
  const R = 125;
  const crank = { x: W.x + Math.cos(rad) * 22, y: W.y + Math.sin(rad) * 22 };
  const treadleEnd = { x: 20, y: -34 + Math.sin(rad) * 12 };
  const flyerOpen = Math.cos(rad * 3.2);
  return (
    <g>
      {/* treadle + footman rod */}
      <Stick d={`M-150 -14 L${treadleEnd.x} ${treadleEnd.y}`} w={12} color={WOOD_DARK} />
      <Stick d={`M${treadleEnd.x - 10} ${treadleEnd.y} L${crank.x} ${crank.y}`} w={5} />
      {/* legs */}
      <Stick d="M-130 -112 L-170 0 M-108 -114 L-84 0 M132 -140 L168 0" w={12} />
      {/* wheel uprights */}
      <Stick d={`M-75 -118 L${W.x - 12} ${W.y} M-15 -124 L${W.x + 12} ${W.y}`} w={10} />
      {/* drive band behind */}
      <path d={`M${W.x} ${W.y - R} L120 -262 M${W.x} ${W.y + R} L120 -238`} stroke="#b9b2a2" strokeWidth="2.5" />
      {/* wheel */}
      <g transform={`translate(${W.x} ${W.y}) rotate(${angle})`}>
        <circle r={R} fill="none" stroke={OL} strokeWidth="26" />
        <circle r={R} fill="none" stroke={WOOD} strokeWidth="16" />
        <circle r={R - 5} fill="none" stroke="#8a6a52" strokeWidth="3" />
        {new Array(10).fill(0).map((_, i) => (
          <g key={i} transform={`rotate(${i * 36})`}>
            <path d={`M0 -14 L0 ${-R + 8}`} stroke={OL} strokeWidth="11" />
            <path d={`M0 -14 L0 ${-R + 8}`} stroke={WOOD} strokeWidth="5" />
          </g>
        ))}
        <circle r="18" fill={WOOD} stroke={OL} strokeWidth="5" />
      </g>
      <circle cx={crank.x} cy={crank.y} r="6" fill={WOOD_DARK} stroke={OL} strokeWidth="3" />
      {/* slanted bench */}
      <path d="M-170 -104 L160 -150 L164 -128 L-166 -84 Z" fill={WOOD} stroke={OL} strokeWidth="6" strokeLinejoin="round" />
      {/* mother-of-all + maidens */}
      <Stick d="M92 -146 L92 -280 M152 -150 L152 -280" w={10} />
      <rect x="80" y="-170" width="86" height="20" rx="5" fill={WOOD} stroke={OL} strokeWidth="5" />
      {/* flyer + bobbin spinning */}
      <g transform="translate(122 -250)">
        <rect x="-26" y="-9" width="52" height="18" rx="6" fill="#c9bfa8" stroke={OL} strokeWidth="4" />
        <path d={`M-26 0 Q-26 ${-26 * flyerOpen} 0 ${-26 * flyerOpen} Q26 ${-26 * flyerOpen} 26 0`} stroke={OL} strokeWidth="9" fill="none" />
        <path d={`M-26 0 Q-26 ${-26 * flyerOpen} 0 ${-26 * flyerOpen} Q26 ${-26 * flyerOpen} 26 0`} stroke={WOOD} strokeWidth="4" fill="none" />
        <circle cx="34" cy="0" r="9" fill={WOOD_DARK} stroke={OL} strokeWidth="4" />
      </g>
      {/* distaff with a bundle of grey fibre */}
      <Stick d="M160 -150 L196 -470" w={9} />
      <path d="M170 -380 C140 -420 168 -520 196 -520 C226 -520 248 -430 220 -380 C210 -362 184 -362 170 -380 Z" fill="#9aa3ad" stroke={OL} strokeWidth="5" />
      <path d="M182 -400 C176 -440 190 -480 200 -500 M206 -390 C214 -430 210 -470 204 -500" stroke="#c3c9d0" strokeWidth="3" fill="none" />
      {/* yarn feeding the flyer */}
      <path d="M190 -372 Q170 -300 158 -252" stroke="#d4d9e2" strokeWidth="2.5" fill="none" />
    </g>
  );
};

/** Grey threads drifting up out of the fibre bundle, floating through the moonlight. */
const FloatingThreads: React.FC<{ frame: number; from: { x: number; y: number } }> = ({ frame, from }) => (
  <g>
    <defs>
      <filter id="threadGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {new Array(9).fill(0).map((_, i) => {
      const len = 0.55 + random(`tl${i}`) * 0.45;
      const dirX = (random(`tx${i}`) - 0.45) * 900;
      const dirY = -200 - random(`ty${i}`) * 700 + (i % 3) * 260;
      const ph = frame / (26 + i * 3) + i;
      const pts = new Array(6).fill(0).map((__, k) => {
        const t = (k / 5) * len;
        const wave = Math.sin(ph + k * 1.1) * 60 * t;
        return [from.x + dirX * t + wave, from.y + dirY * t + Math.cos(ph * 0.8 + k) * 40 * t];
      });
      // smooth curve through the points (quadratic segments via midpoints)
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let k = 1; k < pts.length - 1; k++) {
        const mx = (pts[k][0] + pts[k + 1][0]) / 2;
        const my = (pts[k][1] + pts[k + 1][1]) / 2;
        d += ` Q${pts[k][0]} ${pts[k][1]} ${mx} ${my}`;
      }
      d += ` L${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
      const grow = interpolate(frame, [i * 8, i * 8 + 70], [0, 1], c);
      return (
        <path
          key={i}
          d={d}
          stroke="#dfe5ee"
          strokeWidth={2 + (i % 3)}
          fill="none"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${grow} 1`}
          opacity={0.55 + 0.35 * Math.sin(frame / 14 + i)}
          filter="url(#threadGlow)"
        />
      );
    })}
    {/* loose fibres hanging in the air */}
    {new Array(26).fill(0).map((_, i) => {
      const x = from.x - 380 + random(`fx${i}`) * 760 + Math.sin(frame / 30 + i) * 20;
      const y = from.y - 700 + ((random(`fy${i}`) * 900 - frame * (0.3 + random(`fv${i}`) * 0.4) + 2000) % 900);
      const a = Math.sin(frame / 20 + i) * 40;
      return <path key={i} d={`M${x} ${y} q8 -6 16 ${a / 10}`} stroke="#d7dde6" strokeWidth="2" fill="none" opacity={0.25 + 0.3 * Math.abs(Math.sin(frame / 17 + i))} />;
    })}
  </g>
);

const KitchenStage: React.FC<{ frame: number }> = ({ frame }) => {
  const wheel = { x: 540, y: 1395, s: 0.78 };
  const tow = { x: wheel.x + 200 * wheel.s, y: wheel.y - 450 * wheel.s };
  return (
    <>
      <defs>
        <linearGradient id="kWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141b3a" />
          <stop offset="1" stopColor="#0c1128" />
        </linearGradient>
        <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c6d8ff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#c6d8ff" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="hall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#05060e" />
          <stop offset="1" stopColor="#0b0f22" />
        </linearGradient>
        <pattern id="hallPaper" width="70" height="70" patternUnits="userSpaceOnUse">
          <rect width="70" height="70" fill="#0e1330" />
          <path d="M35 8 q14 14 0 28 q-14 -14 0 -28 M35 36 v30" stroke="#151c42" strokeWidth="4" fill="none" />
        </pattern>
        <pattern id="lino" width="60" height="60" patternUnits="userSpaceOnUse">
          <rect width="60" height="60" fill="#262a4a" />
          <rect width="30" height="30" fill="#2e3358" />
          <rect x="30" y="30" width="30" height="30" fill="#2e3358" />
        </pattern>
      </defs>

      {/* ── kitchen beyond the doorway ── */}
      <rect x="300" y="520" width="480" height="940" fill="url(#kWall)" />
      {/* kitchen window with moon + snow */}
      <rect x="452" y="640" width="176" height="230" fill="#0c1636" />
      <circle cx="590" cy="690" r="70" fill="#dfe8ff" opacity="0.18" />
      <circle cx="590" cy="690" r="26" fill="#f3f1dc" stroke={OL} strokeWidth="4" />
      <g clipPath="url(#kwin)">
        <Snow frame={frame} seed="kw" count={26} rMin={1.5} rMax={3} speed={1.4} area={{ x: 452, y: 640, w: 176, h: 230 }} />
      </g>
      <clipPath id="kwin">
        <rect x="452" y="640" width="176" height="230" />
      </clipPath>
      <path d="M540 640 V870 M452 740 H628" stroke="#4a4060" strokeWidth="10" />
      <rect x="452" y="640" width="176" height="230" fill="none" stroke={OL} strokeWidth="6" />
      {/* frost in the corners */}
      <path d="M452 870 q30 -40 70 -6 q-30 -20 -70 -44 Z M628 870 q-24 -30 -60 -4 q30 -14 60 -40 Z" fill="#cfe0ff" opacity="0.35" />
      <rect x="440" y="866" width="200" height="14" rx="4" fill="#3a3352" stroke={OL} strokeWidth="5" />
      {/* hanging onion braid + herbs */}
      <path d="M680 600 V700" stroke="#7a6a50" strokeWidth="4" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={680 + (i % 2 ? 8 : -8)} cy={700 + i * 24} r="13" fill="#8a6a3e" stroke={OL} strokeWidth="4" />
      ))}
      <path d="M400 600 v60 M392 660 l8 50 l8 -50 Z" stroke="#4d5a3a" strokeWidth="4" fill="#3f4a30" />
      {/* cupboard (left) + table with kettle (right) */}
      <rect x="306" y="760" width="110" height="560" fill="#1c1830" stroke={OL} strokeWidth="6" />
      <rect x="318" y="780" width="86" height="200" fill="#232043" stroke={OL} strokeWidth="4" />
      <path d="M326 830 h70 M326 900 h70" stroke="#3a3a64" strokeWidth="4" />
      <rect x="318" y="1010" width="86" height="290" fill="#1f1b38" stroke={OL} strokeWidth="4" />
      <rect x="650" y="1110" width="140" height="22" fill="#33305a" stroke={OL} strokeWidth="5" />
      <path d="M668 1132 V1330 M776 1132 V1330" stroke={OL} strokeWidth="12" />
      <path d="M690 1110 q0 -50 34 -50 q34 0 34 50 Z" fill="#4a5584" stroke={OL} strokeWidth="5" />
      <path d="M758 1086 q26 -10 30 -30" stroke={OL} strokeWidth="7" fill="none" />
      {/* kitchen floor */}
      <rect x="300" y="1300" width="480" height="160" fill="url(#lino)" />
      <line x1="300" y1="1300" x2="780" y2="1300" stroke={OL} strokeWidth="6" />
      {/* moonlight shaft + window shape on the floor */}
      <path d="M452 870 L628 870 L720 1440 L380 1440 Z" fill="url(#shaft)" style={{ mixBlendMode: "screen" }} />
      <path d="M400 1340 L700 1340 L740 1440 L360 1440 Z" fill="#c6d8ff" opacity="0.12" />
      <path d="M550 1340 L550 1440 M380 1390 H720" stroke="#0c1128" strokeWidth="10" opacity="0.5" />

      {/* the wheel */}
      <g transform={`translate(${wheel.x} ${wheel.y}) scale(${wheel.s})`}>
        <ellipse cx="0" cy="0" rx="210" ry="18" fill="#05060d" opacity="0.5" />
        <SpinningWheelBig frame={frame} />
      </g>

      {/* ── dark hallway around the doorway (one-point perspective) ── */}
      <path d="M0 0 H1080 V1920 H0 Z M300 520 V1460 H780 V520 Z" fill="url(#hallPaper)" fillRule="evenodd" />
      <path d="M0 0 L300 520 L300 1460 L0 1920 Z" fill="url(#hall)" />
      <path d="M1080 0 L780 520 L780 1460 L1080 1920 Z" fill="#070914" />
      <path d="M0 0 H1080 L780 520 H300 Z" fill="#05060c" />
      <path d="M0 1920 L300 1460 H780 L1080 1920 Z" fill="#0b0d1c" />
      {/* light spilling out onto the hallway floor + runner rug */}
      <path d="M380 1460 L720 1460 L900 1920 L180 1920 Z" fill="#9fb6ea" opacity="0.1" />
      <path d="M430 1460 L650 1460 L760 1920 L320 1920 Z" fill="#3a1a28" stroke={OL} strokeWidth="5" />
      <path d="M450 1500 L630 1500 M470 1600 L640 1600 M440 1720 L680 1720" stroke="#5a2a38" strokeWidth="6" />
      <path d="M430 1460 L650 1460 L760 1920 L320 1920 Z" fill="#9fb6ea" opacity="0.08" />
      {/* doorway casing */}
      <path d="M286 1470 V506 H794 V1470" fill="none" stroke="#2b2140" strokeWidth="26" />
      <path d="M272 1470 V492 H808 V1470 M300 1470 V520 H780 V1470" fill="none" stroke={OL} strokeWidth="6" />
      {/* open door folded into the kitchen */}
      <path d="M300 520 L356 560 L356 1420 L300 1460 Z" fill="#241b30" stroke={OL} strokeWidth="5" />
      {/* coats on hooks along the left wall */}
      <path d="M110 520 l30 40" stroke={OL} strokeWidth="8" />
      <path d="M86 560 q40 -20 70 10 q30 160 10 340 q-60 20 -100 -10 q-10 -180 20 -340 Z" fill="#10132a" stroke={OL} strokeWidth="5" />
      <path d="M190 640 q30 -14 54 10 q20 130 6 270 q-46 14 -76 -8 q-8 -150 16 -272 Z" fill="#0d1024" stroke={OL} strokeWidth="5" />
      {/* floating threads in the moonlight */}
      <FloatingThreads frame={frame} from={tow} />
    </>
  );
};

export const KitchenWheel: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, KITCHEN_DURATION], [1.15, 1.55], { easing: Easing.inOut(Easing.cubic) });
  const fy = interpolate(frame, [0, KITCHEN_DURATION], [1010, 1130], { easing: Easing.inOut(Easing.cubic) });
  const drift = Math.sin(frame / 40) * 6;
  const fade = Math.max(interpolate(frame, [0, 15], [1, 0], c), interpolate(frame, [KITCHEN_DURATION - 12, KITCHEN_DURATION], [0, 1], c));
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060d" }}>
      <Camera fx={540 + drift} fy={fy} zoom={zoom}>
        <KitchenStage frame={frame} />
      </Camera>
      <Vignette strength={0.9} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("wheel.wav")} volume={(f) => interpolate(f, [0, 15, KITCHEN_DURATION - 15, KITCHEN_DURATION], [0, 0.8, 0.8, 0], c)} />
      <Audio src={staticFile("ambience.wav")} volume={0.5} />
      <Audio src={staticFile("whispers.wav")} volume={(f) => interpolate(f, [60, 120], [0, 0.22], c)} />
    </AbsoluteFill>
  );
};
