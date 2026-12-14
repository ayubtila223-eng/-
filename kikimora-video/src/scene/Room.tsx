import { interpolate, random } from "remotion";
import { OL } from "./theme";

const Stars: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {new Array(14).fill(0).map((_, i) => {
      const x = 430 + random(`sx${i}`) * 240;
      const y = 150 + random(`sy${i}`) * 260;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 18 + i));
      return <circle key={i} cx={x} cy={y} r={2 + random(`sr${i}`) * 2} fill="#dfe8ff" opacity={tw} />;
    })}
  </>
);

/** Back wall, ceiling, floor, window with moon, wall clock, rug on the wall. */
export const RoomBack: React.FC<{ frame: number; analogClock?: boolean; morning?: boolean }> = ({ frame, analogClock = true, morning = false }) => {
  const sec = (frame / 30) * 6; // seconds hand degrees
  return (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2449" />
          <stop offset="1" stopColor="#121834" />
        </linearGradient>
        <radialGradient id="moonGlow">
          <stop offset="0" stopColor="#fff8d8" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#bcd3ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#bcd3ff" stopOpacity="0" />
        </radialGradient>
        <pattern id="wallpaper" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M30 8 L38 30 L30 52 L22 30 Z" fill="#232d58" opacity="0.55" />
        </pattern>
        <pattern id="rugPattern" width="90" height="90" patternUnits="userSpaceOnUse">
          <rect width="90" height="90" fill="#5a2235" />
          <path d="M45 6 L84 45 L45 84 L6 45 Z" fill="#7a3146" stroke={OL} strokeWidth="3" />
          <path d="M45 22 L68 45 L45 68 L22 45 Z" fill="#2d3c6e" stroke={OL} strokeWidth="3" />
          <path d="M45 34 L56 45 L45 56 L34 45 Z" fill="#c9a25a" />
          <circle cx="0" cy="0" r="8" fill="#c9a25a" />
          <circle cx="90" cy="0" r="8" fill="#c9a25a" />
          <circle cx="0" cy="90" r="8" fill="#c9a25a" />
          <circle cx="90" cy="90" r="8" fill="#c9a25a" />
        </pattern>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241d36" />
          <stop offset="1" stopColor="#120e1e" />
        </linearGradient>
      </defs>

      {/* wall */}
      <rect x="0" y="0" width="1080" height="1920" fill="url(#wall)" />
      <rect x="0" y="80" width="1080" height="1480" fill="url(#wallpaper)" />

      {/* window: moon at night, low winter sun in the morning */}
      {morning ? (
        <>
          <defs>
            <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9fd0ff" />
              <stop offset="1" stopColor="#ffe2b0" />
            </linearGradient>
          </defs>
          <rect x="410" y="120" width="280" height="320" fill="url(#dawn)" />
          <circle cx="470" cy="380" r="120" fill="#fff3c4" opacity="0.6" />
          <circle cx="470" cy="380" r="40" fill="#fff8dc" />
          <path d="M410 410 Q480 380 560 400 T690 392 V440 H410 Z" fill="#e9effc" />
        </>
      ) : (
        <>
          <rect x="410" y="120" width="280" height="320" fill="#0a1331" />
          <Stars frame={frame} />
          <circle cx="590" cy="215" r="150" fill="url(#moonGlow)" />
          <circle cx="590" cy="215" r="52" fill="#f6f1d2" stroke={OL} strokeWidth="5" />
          <circle cx="575" cy="205" r="10" fill="#ddd6b4" />
          <circle cx="605" cy="232" r="7" fill="#ddd6b4" />
        </>
      )}
      <path d="M410 120 h280 v320 h-280 Z M550 120 v320 M410 280 h280" fill="none" stroke="#3b2c3f" strokeWidth="16" />
      <rect x="410" y="120" width="280" height="320" fill="none" stroke={OL} strokeWidth="7" />
      <rect x="390" y="436" width="320" height="22" rx="6" fill="#3b2c3f" stroke={OL} strokeWidth="6" />
      {/* curtains */}
      <path d="M392 104 C420 220 380 340 404 470 L360 470 C350 330 370 210 352 104 Z" fill="#3a4f8a" stroke={OL} strokeWidth="6" />
      <path d="M708 104 C680 220 720 340 696 470 L740 470 C750 330 730 210 748 104 Z" fill="#3a4f8a" stroke={OL} strokeWidth="6" />

      {/* rug on the wall */}
      <g>
        <rect x="392" y="520" width="410" height="560" rx="10" fill="url(#rugPattern)" stroke={OL} strokeWidth="8" />
        <rect x="412" y="540" width="370" height="520" fill="none" stroke="#c9a25a" strokeWidth="6" opacity="0.8" />
        {new Array(14).fill(0).map((_, i) => (
          <line key={i} x1={400 + i * 29} y1={1080} x2={400 + i * 29} y2={1100} stroke="#c9a25a" strokeWidth="4" />
        ))}
        {/* moonlit soft shading */}
        <rect x="392" y="520" width="410" height="560" fill="#0b1030" opacity="0.35" />
      </g>

      {/* wall clock showing 3:07 */}
      <g transform="translate(205 330)" opacity={analogClock ? 1 : 0}>
        <circle r="78" fill="#3a2c45" stroke={OL} strokeWidth="7" />
        <circle r="62" fill="#d8dcea" stroke={OL} strokeWidth="5" />
        <path d="M-62 0 A62 62 0 0 1 62 0 A62 62 0 0 1 -62 0" fill="#9fa8c8" opacity="0.25" />
        {new Array(12).fill(0).map((_, i) => (
          <line key={i} x1="0" y1="-52" x2="0" y2="-44" stroke={OL} strokeWidth="4" transform={`rotate(${i * 30})`} />
        ))}
        <line x1="0" y1="0" x2="0" y2="-46" stroke={OL} strokeWidth="6" strokeLinecap="round" transform="rotate(42)" />
        <line x1="0" y1="0" x2="0" y2="-32" stroke={OL} strokeWidth="8" strokeLinecap="round" transform="rotate(93.5)" />
        <line x1="0" y1="8" x2="0" y2="-50" stroke="#a33" strokeWidth="2.5" transform={`rotate(${Math.floor(sec / 6) * 6})`} />
        <circle r="6" fill={OL} />
      </g>

      {/* ceiling beam */}
      <rect x="-10" y="0" width="1100" height="80" fill="#1a1426" stroke={OL} strokeWidth="7" />
      <path d="M0 40 H1080" stroke="#2a2036" strokeWidth="6" />

      {/* floor */}
      <rect x="-10" y="1550" width="1100" height="380" fill="url(#floor)" stroke={OL} strokeWidth="7" />
      {[1610, 1690, 1790, 1900].map((y) => (
        <line key={y} x1="0" y1={y} x2="1080" y2={y} stroke={OL} strokeWidth="4" opacity="0.6" />
      ))}
      <rect x="-10" y="1536" width="1100" height="22" fill="#2b2140" stroke={OL} strokeWidth="6" />
    </g>
  );
};

/** Moonbeam + floating dust, drawn above most of the scene. */
export const Moonbeam: React.FC<{ frame: number }> = ({ frame }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bcd3ff" stopOpacity="0.22" />
        <stop offset="1" stopColor="#bcd3ff" stopOpacity="0.02" />
      </linearGradient>
    </defs>
    <path d="M410 440 L690 440 L900 1560 L380 1560 Z" fill="url(#beam)" />
    {new Array(22).fill(0).map((_, i) => {
      const x = 420 + random(`dx${i}`) * 400 + Math.sin(frame / 40 + i) * 18;
      const y = 500 + ((random(`dy${i}`) * 1000 + frame * (0.4 + random(`dv${i}`) * 0.5)) % 1000);
      return <circle key={i} cx={x} cy={y} r={1.5 + random(`dr${i}`) * 2.5} fill="#e6eeff" opacity={0.25 + 0.35 * Math.abs(Math.sin(frame / 25 + i))} />;
    })}
  </g>
);

/** Doorway (dark opening) — the door panel is drawn separately on top of Kikimora. */
export const Doorway: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="corridor" cx="0.5" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#141a30" />
        <stop offset="1" stopColor="#03040b" />
      </radialGradient>
    </defs>
    <rect x="60" y="560" width="290" height="980" fill="url(#corridor)" />
  </g>
);

export const DoorPanel: React.FC<{ frame: number }> = ({ frame }) => {
  const open = interpolate(frame, [100, 140], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const close = interpolate(frame, [384, 404], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const o = open * (1 - close);
  const w = 290 - o * 225; // panel swings toward the wall
  return (
    <g>
      <g transform={`translate(60 560) scale(${w / 290} 1)`}>
        <rect x="0" y="0" width="290" height="980" fill="#3a2c45" stroke={OL} strokeWidth={7 / Math.max(0.25, w / 290)} />
        <rect x="40" y="60" width="210" height="370" rx="8" fill="#33263e" stroke={OL} strokeWidth={5 / Math.max(0.25, w / 290)} />
        <rect x="40" y="520" width="210" height="380" rx="8" fill="#33263e" stroke={OL} strokeWidth={5 / Math.max(0.25, w / 290)} />
        <rect x="0" y="0" width="290" height="980" fill="#000" opacity={0.15 + o * 0.35} />
      </g>
      {o < 0.4 && <circle cx={60 + w - 36} cy="1060" r="12" fill="#c9a25a" stroke={OL} strokeWidth="4" />}
      {/* frame */}
      <path d="M48 1540 V548 H362 V1540" fill="none" stroke="#2b2140" strokeWidth="26" />
      <path d="M34 1540 V534 H376 V1540 M62 1540 V562 H348 V1540" fill="none" stroke={OL} strokeWidth="6" />
    </g>
  );
};

/** Old whitewashed brick stove on the right, with its dark gap ("behind the stove"). */
export const StoveGap: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="gap" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0d1228" stopOpacity="0" />
        <stop offset="0.5" stopColor="#03040a" />
        <stop offset="1" stopColor="#03040a" />
      </linearGradient>
    </defs>
    <rect x="720" y="600" width="110" height="560" fill="url(#gap)" />
  </g>
);

export const Stove: React.FC = () => {
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < 24; r++) {
    for (let c = 0; c < 6; c++) {
      const x = 812 + c * 50 + (r % 2 ? 25 : 0);
      const y = 640 + r * 38;
      if (y > 1520) continue;
      bricks.push(<rect key={`${r}-${c}`} x={x} y={y} width="50" height="38" fill="none" stroke="#7d86a6" strokeWidth="3" opacity="0.55" />);
    }
  }
  return (
    <g>
      <defs>
        <clipPath id="stoveClip">
          <rect x="800" y="620" width="300" height="920" />
        </clipPath>
        <linearGradient id="stoveShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c7cfe6" />
          <stop offset="1" stopColor="#8e97b8" />
        </linearGradient>
      </defs>
      <rect x="800" y="620" width="300" height="920" fill="url(#stoveShade)" />
      <g clipPath="url(#stoveClip)">{bricks}</g>
      {/* chipped plaster showing red brick */}
      <path d="M850 760 l40 -6 l18 28 l-30 22 l-34 -10 Z" fill="#8a4a4a" stroke={OL} strokeWidth="4" />
      <path d="M960 1300 l46 4 l6 34 l-42 8 Z" fill="#8a4a4a" stroke={OL} strokeWidth="4" />
      {/* hearth mouth */}
      <path d="M880 1240 V1140 A70 70 0 0 1 1020 1140 V1240 Z" fill="#06060d" stroke={OL} strokeWidth="7" />
      <path d="M890 1236 Q950 1220 1010 1236" stroke="#5a1a10" strokeWidth="10" opacity="0.7" />
      {/* top ledge */}
      <rect x="784" y="596" width="320" height="40" rx="8" fill="#b3bbd6" stroke={OL} strokeWidth="7" />
      <rect x="800" y="620" width="300" height="920" fill="none" stroke={OL} strokeWidth="8" />
      {/* shadow toward the moonless side */}
      <rect x="800" y="620" width="300" height="920" fill="#0b1030" opacity="0.38" />
    </g>
  );
};

/** Spinning wheel in the corner — turning on its own. */
export const SpinningWheel: React.FC<{ frame: number }> = ({ frame }) => {
  const speed = interpolate(frame, [0, 360, 420], [1.4, 1.4, 0], { extrapolateRight: "clamp" });
  // integrate speed so the wheel slows smoothly
  let angle = 0;
  for (let f = 0; f < frame; f++) angle += interpolate(f, [0, 360, 420], [1.4, 1.4, 0], { extrapolateRight: "clamp" });
  const wobble = Math.sin(frame / 7) * 1.5 * (speed / 1.4);
  return (
    <g transform="translate(905 1700)">
      <path d="M-120 120 L-80 0 M60 120 L30 0 M-110 60 H70" stroke={OL} strokeWidth="18" strokeLinecap="round" />
      <path d="M-120 120 L-80 0 M60 120 L30 0 M-110 60 H70" stroke="#5a4366" strokeWidth="9" strokeLinecap="round" />
      <path d="M-30 0 V-150" stroke={OL} strokeWidth="16" strokeLinecap="round" />
      <path d="M-30 0 V-150" stroke="#5a4366" strokeWidth="8" strokeLinecap="round" />
      <g transform={`translate(-30 -150) rotate(${angle + wobble})`}>
        <circle r="92" fill="none" stroke={OL} strokeWidth="20" />
        <circle r="92" fill="none" stroke="#6a5177" strokeWidth="10" />
        {new Array(8).fill(0).map((_, i) => (
          <line key={i} x1="0" y1="0" x2="0" y2="-88" stroke="#6a5177" strokeWidth="6" transform={`rotate(${i * 45})`} />
        ))}
        <circle r="14" fill="#6a5177" stroke={OL} strokeWidth="5" />
      </g>
      {/* distaff with grey fibre */}
      <path d="M50 0 L110 -210" stroke={OL} strokeWidth="14" strokeLinecap="round" />
      <path d="M50 0 L110 -210" stroke="#5a4366" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="108" cy="-200" rx="26" ry="44" fill="#9aa3ad" stroke={OL} strokeWidth="5" />
      <path d="M104 -160 Q40 -130 -30 -150" stroke="#b9c0c9" strokeWidth="3" fill="none" />
      <rect x="-170" y="-70" width="380" height="220" fill="#0b1030" opacity="0.25" />
    </g>
  );
};

export const Bed: React.FC = () => (
  <g>
    {/* headboard (right) + footboard (left) */}
    <path d="M848 1140 Q875 1100 902 1140 V1560 H848 Z" fill="#4a3556" stroke={OL} strokeWidth="7" />
    <path d="M336 1236 Q356 1210 376 1236 V1560 H336 Z" fill="#4a3556" stroke={OL} strokeWidth="7" />
    <circle cx="875" cy="1120" r="16" fill="#4a3556" stroke={OL} strokeWidth="6" />
    <circle cx="356" cy="1222" r="14" fill="#4a3556" stroke={OL} strokeWidth="6" />
    {/* mattress side + frame */}
    <rect x="360" y="1400" width="500" height="70" fill="#9aa6cc" stroke={OL} strokeWidth="7" />
    <rect x="360" y="1460" width="500" height="44" fill="#3d2c48" stroke={OL} strokeWidth="7" />
    <rect x="360" y="1400" width="500" height="70" fill="#0b1030" opacity="0.2" />
  </g>
);
