import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { OL } from "../scene/theme";
import { Snow } from "./Snow";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const WINTER_DURATION = 240;

// facade layout
const COLS = [250, 410, 670, 830];
const STAIR_X = 540;
const FLOOR_TOP = [560, 760, 960, 1160, 1360]; // 5th floor ... 1st floor
const WIN_W = 112;
const WIN_H = 128;
const GLOW = { col: 670, floor: 2 }; // 3rd floor
const GX = GLOW.col;
const GY = FLOOR_TOP[GLOW.floor] + 40 + WIN_H / 2;
const BALCONIES = [
  [830, 1],
  [830, 2],
  [830, 3],
  [250, 1],
  [250, 3],
  [410, 2],
];

const DarkWindow: React.FC<{ x: number; y: number; w: number; h: number; seed: string }> = ({ x, y, w, h, seed }) => {
  const curtain = random(seed) > 0.45;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#0e1736" />
      {curtain && <path d={`M${x} ${y} h${w * 0.3} q-10 ${h / 2} 4 ${h} h${-w * 0.3 - 4} Z`} fill="#18224a" />}
      <path d={`M${x + w * 0.55} ${y} l${w * 0.25} 0 l${-w * 0.45} ${h} l${-w * 0.25} 0 Z`} fill="#5a74b8" opacity="0.18" />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.36} H${x + w / 2}`} stroke="#8b97b8" strokeWidth="7" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#8b97b8" strokeWidth="8" />
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill="none" stroke={OL} strokeWidth="5" />
      {/* snow on the sill */}
      <path d={`M${x - 12} ${y + h + 4} q${(w + 24) / 2} -16 ${w + 24} 0 v10 h${-w - 24} Z`} fill="#dfe8fb" stroke={OL} strokeWidth="4" />
    </g>
  );
};

const GlowWindow: React.FC<{ frame: number }> = ({ frame }) => {
  const x = GX - WIN_W / 2;
  const y = FLOOR_TOP[GLOW.floor] + 40;
  const w = WIN_W;
  const h = WIN_H;
  const tail = Math.sin(frame / 9) * 10;
  return (
    <g>
      <defs>
        <linearGradient id="warmGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6a3" />
          <stop offset="1" stopColor="#f2a446" />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill="url(#warmGlass)" />
      {/* lampshade */}
      <path d={`M${GX - 6} ${y} v18 M${GX - 26} ${y + 40} q20 -26 40 0 Z`} stroke="#9a5a22" strokeWidth="3" fill="#c46a2a" />
      {/* tulle curtains */}
      <path d={`M${x} ${y} h${w * 0.26} q-8 ${h * 0.5} 6 ${h} h${-w * 0.26 - 6} Z`} fill="#e7a95a" opacity="0.9" />
      <path d={`M${x + w} ${y} h${-w * 0.22} q10 ${h * 0.5} -4 ${h} h${w * 0.22 + 4} Z`} fill="#e7a95a" opacity="0.9" />
      {/* cat silhouette on the sill */}
      <g transform={`translate(${x + w - 34} ${y + h})`} fill="#5a2f14">
        <ellipse cx="0" cy="-16" rx="16" ry="16" />
        <circle cx="-4" cy="-38" r="10" />
        <path d="M-12 -44 l3 -10 l6 7 Z M2 -44 l3 -10 l3 9 Z" />
        <path d={`M14 -6 q16 -4 ${12 + tail} -24`} stroke="#5a2f14" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      {/* plant on the sill */}
      <g transform={`translate(${x + 26} ${y + h})`} fill="#6a3a18">
        <rect x="-10" y="-18" width="20" height="18" />
        <path d="M0 -18 q-16 -20 -6 -38 q6 18 6 38 q4 -24 18 -30 q-6 20 -18 30" />
      </g>
      <path d={`M${GX} ${y} V${y + h} M${x} ${y + h * 0.36} H${GX}`} stroke="#f5d9a2" strokeWidth="7" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#f5d9a2" strokeWidth="8" />
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill="none" stroke={OL} strokeWidth="5" />
      <path d={`M${x - 12} ${y + h + 4} q${(w + 24) / 2} -16 ${w + 24} 0 v10 h${-w - 24} Z`} fill="#ffe2b0" stroke={OL} strokeWidth="4" />
    </g>
  );
};

const Balcony: React.FC<{ x: number; floor: number }> = ({ x, floor }) => {
  const y = FLOOR_TOP[floor] + 40 + WIN_H - 34;
  return (
    <g>
      <rect x={x - 86} y={y + 64} width={172} height={14} fill="#2b3558" stroke={OL} strokeWidth="5" />
      <rect x={x - 80} y={y} width={160} height={64} fill="#24304f" stroke={OL} strokeWidth="5" />
      {new Array(9).fill(0).map((_, i) => (
        <line key={i} x1={x - 64 + i * 16} y1={y + 4} x2={x - 64 + i * 16} y2={y + 60} stroke="#3a4670" strokeWidth="4" />
      ))}
      <path d={`M${x - 90} ${y + 2} q20 -16 44 -6 q30 -10 56 -2 q30 -12 60 4 q14 -4 20 4 v8 h-180 Z`} fill="#e3ebfb" stroke={OL} strokeWidth="4" />
    </g>
  );
};

const Building: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <pattern id="bricks" width="56" height="28" patternUnits="userSpaceOnUse">
        <rect width="56" height="28" fill="#36446f" />
        <path d="M0 27 H56 M28 0 V14 M0 14 H56 M14 14 V28 M42 14 V28" stroke="#2c3860" strokeWidth="2" />
      </pattern>
      <linearGradient id="facadeShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8aa6e8" stopOpacity="0.12" />
        <stop offset="1" stopColor="#000" stopOpacity="0.25" />
      </linearGradient>
    </defs>
    {/* side face for depth */}
    <path d="M930 548 L1010 590 L1010 1630 L930 1600 Z" fill="#1d2644" stroke={OL} strokeWidth="7" />
    {/* front facade */}
    <rect x="150" y="548" width="780" height="1052" fill="url(#bricks)" stroke={OL} strokeWidth="8" />
    <rect x="150" y="548" width="780" height="1052" fill="url(#facadeShade)" />
    {/* floor bands */}
    {FLOOR_TOP.slice(1).map((y) => (
      <line key={y} x1="152" y1={y} x2="928" y2={y} stroke="#2a355c" strokeWidth="6" />
    ))}
    {/* windows */}
    {FLOOR_TOP.map((fy, fi) =>
      COLS.map((cx) =>
        cx === GLOW.col && fi === GLOW.floor ? null : (
          <DarkWindow key={`${fi}-${cx}`} x={cx - WIN_W / 2} y={fy + 40} w={WIN_W} h={WIN_H} seed={`w${fi}${cx}`} />
        ),
      ),
    )}
    {/* stairwell windows (half-floor offset) */}
    {FLOOR_TOP.slice(0, 4).map((fy) => (
      <DarkWindow key={`s${fy}`} x={STAIR_X - 34} y={fy + 110} w={68} h={104} seed={`s${fy}`} />
    ))}
    <GlowWindow frame={frame} />
    {BALCONIES.map(([x, f]) => (
      <Balcony key={`${x}-${f}`} x={x} floor={f} />
    ))}
    {/* entrance */}
    <rect x="486" y="1430" width="108" height="170" fill="#1a1426" stroke={OL} strokeWidth="6" />
    <path d="M540 1430 V1600" stroke={OL} strokeWidth="4" />
    <circle cx="530" cy="1520" r="4" fill="#6a6f86" />
    <rect x="456" y="1400" width="168" height="22" fill="#2b3558" stroke={OL} strokeWidth="5" />
    <path d="M450 1402 q30 -22 70 -10 q40 -14 110 6 v6 h-180 Z" fill="#e3ebfb" stroke={OL} strokeWidth="4" />
    <circle cx="540" cy="1388" r="9" fill="#2a2f44" stroke={OL} strokeWidth="3" />
    {/* roof parapet + snow cap, antennas, vent */}
    <rect x="138" y="520" width="804" height="34" fill="#232c4c" stroke={OL} strokeWidth="7" />
    <path d="M300 520 V430 M270 450 H330 M280 470 H320 M720 520 V400 M684 420 H756 M694 444 H746" stroke={OL} strokeWidth="6" />
    <rect x="800" y="470" width="80" height="54" fill="#2b3558" stroke={OL} strokeWidth="6" />
    <path d="M790 474 q40 -24 100 0 v8 h-100 Z" fill="#e3ebfb" stroke={OL} strokeWidth="4" />
    <path
      d="M128 528 Q160 494 220 506 Q300 486 380 506 Q470 490 560 508 Q660 488 740 506 Q830 492 952 520 L952 534 Q944 552 934 536 Q900 548 870 534 Q800 550 760 534 Q700 552 640 536 Q560 550 500 534 Q420 552 360 536 Q280 552 220 534 Q170 552 128 536 Z"
      fill="#e9effc"
      stroke={OL}
      strokeWidth="6"
      strokeLinejoin="round"
    />
    {/* icicles */}
    {[200, 330, 470, 610, 780, 900].map((x, i) => (
      <path key={x} d={`M${x} 546 l6 ${20 + (i % 3) * 12} l6 ${-(20 + (i % 3) * 12)}`} fill="#cfe0ff" stroke={OL} strokeWidth="3" />
    ))}
  </g>
);

const Sky: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070c22" />
        <stop offset="0.6" stopColor="#16224d" />
        <stop offset="1" stopColor="#2a3c74" />
      </linearGradient>
      <radialGradient id="moonHalo">
        <stop offset="0" stopColor="#e9f0ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#e9f0ff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#nightSky)" />
    {new Array(40).fill(0).map((_, i) => (
      <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * 520} r={1 + random(`sr${i}`) * 2} fill="#dfe8ff" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 20 + i))} />
    ))}
    <circle cx="250" cy="250" r="190" fill="url(#moonHalo)" />
    <circle cx="250" cy="250" r="64" fill="#f3f1dc" stroke={OL} strokeWidth="6" />
    <circle cx="232" cy="236" r="12" fill="#d9d5b8" />
    <circle cx="270" cy="270" r="8" fill="#d9d5b8" />
    {/* drifting clouds */}
    {[
      { x: -200, y: 300, s: 1.2, v: 0.5 },
      { x: 500, y: 180, s: 0.9, v: 0.35 },
      { x: 700, y: 380, s: 1.1, v: 0.45 },
    ].map((cl, i) => (
      <path
        key={i}
        transform={`translate(${cl.x + frame * cl.v} ${cl.y}) scale(${cl.s})`}
        d="M0 40 q10 -40 60 -30 q20 -34 70 -14 q40 -16 60 20 q40 4 30 34 Z"
        fill="#1b2650"
        stroke="#4a5d9a"
        strokeWidth="4"
        opacity="0.9"
      />
    ))}
  </g>
);

const Ground: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {/* bare trees behind */}
    <path d="M1040 1620 V900 M1040 1100 L980 980 M1040 1000 L1080 900 M1040 1250 L990 1160" stroke={OL} strokeWidth="18" strokeLinecap="round" />
    <path d="M1040 1620 V900 M1040 1100 L980 980 M1040 1000 L1080 900 M1040 1250 L990 1160" stroke="#1c2340" strokeWidth="9" strokeLinecap="round" />
    {/* snow field */}
    <path d="M-20 1610 Q120 1570 300 1596 Q540 1580 760 1598 Q960 1574 1100 1600 V1940 H-20 Z" fill="#c4d2f0" stroke={OL} strokeWidth="7" />
    <path d="M-20 1740 Q300 1700 600 1760 Q860 1800 1100 1740 V1940 H-20 Z" fill="#a9b9e0" opacity="0.6" />
    {/* warm spill from the window on the snow */}
    <ellipse cx={GX + 40} cy="1680" rx="220" ry="40" fill="#ffc36b" opacity={0.12 + Math.sin(frame / 11) * 0.01} />
    {/* footprints to the entrance */}
    {new Array(12).fill(0).map((_, i) => {
      const t = i / 11;
      const x = 540 - t * 170 + (i % 2 ? 14 : -14);
      const y = 1612 + t * 300;
      return <ellipse key={i} cx={x} cy={y} rx={6 + t * 8} ry={3 + t * 4} fill="#7f90bd" />;
    })}
    {/* bench with snow */}
    <g transform="translate(220 1650)">
      <rect x="-80" y="0" width="160" height="14" fill="#3a2c45" stroke={OL} strokeWidth="5" />
      <path d="M-70 14 V50 M70 14 V50" stroke={OL} strokeWidth="8" />
      <path d="M-86 2 q40 -18 86 -6 q50 -12 86 6 v4 h-172 Z" fill="#e9effc" stroke={OL} strokeWidth="4" />
    </g>
    {/* birch in the foreground */}
    <g>
      <path d="M60 1940 C50 1500 70 1100 40 0" stroke={OL} strokeWidth="44" fill="none" />
      <path d="M60 1940 C50 1500 70 1100 40 0" stroke="#cfd6e6" strokeWidth="30" fill="none" />
      {[300, 520, 760, 980, 1240, 1500, 1720].map((y, i) => (
        <path key={y} d={`M${42 + (i % 2) * 8} ${y} h${18 + (i % 3) * 6}`} stroke={OL} strokeWidth="7" strokeLinecap="round" />
      ))}
      <path d="M50 600 Q140 520 230 540 M48 800 Q120 760 170 700 M52 420 Q130 360 180 300" stroke={OL} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M50 600 Q140 520 230 540 M48 800 Q120 760 170 700 M52 420 Q130 360 180 300" stroke="#9aa3c0" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  </g>
);

export const WinterBuilding: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, WINTER_DURATION], [1, 1.7], { easing: Easing.inOut(Easing.cubic) });
  const flicker = 0.92 + 0.05 * Math.sin(frame / 3.7) + 0.03 * Math.sin(frame / 1.3);
  const fade = Math.max(interpolate(frame, [0, 20], [1, 0], c), interpolate(frame, [WINTER_DURATION - 12, WINTER_DURATION], [0, 1], c));
  const warm = { x: GX, y: GY, radius: 230, color: "#ffc76e" };
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060d" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${(GX / 1080) * 100}% ${(GY / 1920) * 100}%` }}>
        <svg viewBox="0 0 1080 1920" width="1080" height="1920">
          <defs>
            <radialGradient id="windowHalo">
              <stop offset="0" stopColor="#ffbe5c" stopOpacity="0.6" />
              <stop offset="0.4" stopColor="#ff9f3a" stopOpacity="0.18" />
              <stop offset="1" stopColor="#ff9f3a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <Sky frame={frame} />
          <Snow frame={frame} seed="far" count={140} rMin={1.2} rMax={2.6} speed={1.1} drift={0.4} opacity={0.6} />
          <Building frame={frame} />
          <circle cx={GX} cy={GY} r={260} fill="url(#windowHalo)" opacity={flicker} style={{ mixBlendMode: "screen" }} />
          <Ground frame={frame} />
          <Snow frame={frame} seed="mid" count={90} rMin={3} rMax={5.5} speed={2.2} drift={0.8} warm={warm} />
        </svg>
      </AbsoluteFill>
      {/* near flakes stay outside the camera move for parallax */}
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920" width="1080" height="1920">
          <Snow frame={frame} seed="near" count={22} rMin={8} rMax={14} speed={4.5} drift={1.4} opacity={0.75} blur={3} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 52%, rgba(0,0,0,0) 40%, rgba(2,3,14,0.8) 100%)" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("winter_wind.wav")} volume={(f) => interpolate(f, [0, 20, WINTER_DURATION - 15, WINTER_DURATION], [0, 0.8, 0.8, 0], c)} />
      <Audio src={staticFile("warm_pad.wav")} volume={(f) => interpolate(f, [60, 200], [0, 0.35], c)} />
    </AbsoluteFill>
  );
};
