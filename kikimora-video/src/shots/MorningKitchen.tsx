import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { OL } from "../scene/theme";
import { Camera, Vignette } from "./Camera";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
export const MORNING_KITCHEN_DURATION = 150;

// trail of tiny bast-shoe prints leading from the saucer to the table edge
const PRINTS = new Array(9).fill(0).map((_, i) => {
  const t = i / 8;
  const x = 700 + t * 330 + (i % 2 ? 16 : -16);
  const y = 1420 + t * 380 + Math.sin(t * 3) * 30;
  const ang = 30 + t * 15;
  return { x, y, ang };
});

const Print: React.FC<{ x: number; y: number; ang: number; o: number }> = ({ x, y, ang, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={o}>
    <ellipse rx="24" ry="12" fill="#8a6a44" opacity="0.35" transform="translate(3 4)" />
    <ellipse rx="24" ry="12" fill="#fffaf0" stroke="#7a5a34" strokeWidth="4" />
    <path d="M-13 -7 l26 14 M-13 7 l26 -14 M0 -11 v22" stroke="#7a5a34" strokeWidth="2.5" />
  </g>
);

const KitchenMorning: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a9d6ff" />
        <stop offset="1" stopColor="#ffe9c2" />
      </linearGradient>
      <linearGradient id="beam2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff2c2" stopOpacity="0.55" />
        <stop offset="1" stopColor="#fff2c2" stopOpacity="0.1" />
      </linearGradient>
      <pattern id="oilcloth" width="80" height="80" patternUnits="userSpaceOnUse">
        <rect width="80" height="80" fill="#f3efe6" />
        <rect width="40" height="40" fill="#d9574a" opacity="0.75" />
        <rect x="40" y="40" width="40" height="40" fill="#d9574a" opacity="0.75" />
        <circle cx="60" cy="20" r="6" fill="#ffffff" opacity="0.7" />
      </pattern>
      <radialGradient id="milk">
        <stop offset="0" stopColor="#fffdf6" />
        <stop offset="1" stopColor="#efe8d6" />
      </radialGradient>
    </defs>
    {/* warm wall */}
    <rect x="-400" y="-400" width="1880" height="2720" fill="#e9d6b0" />
    <rect x="-400" y="-400" width="1880" height="2720" fill="#c9a874" opacity="0.15" />
    {/* window with morning sky, snowy roofs, frost */}
    <rect x="200" y="120" width="680" height="660" fill="url(#mSky)" />
    <circle cx="330" cy="560" r="160" fill="#fff6d0" opacity="0.7" />
    <circle cx="330" cy="560" r="54" fill="#fffbe8" />
    <path d="M200 650 L300 590 L420 640 L520 560 L640 620 L760 570 L880 640 V780 H200 Z" fill="#8fa3c8" />
    <path d="M200 650 L300 590 L420 640 L520 560 L640 620 L760 570 L880 640 L880 660 L760 592 L640 640 L520 582 L420 660 L300 610 L200 670 Z" fill="#ffffff" />
    <path d="M540 120 V780 M200 430 H880" stroke="#f4ecdc" strokeWidth="22" />
    <rect x="200" y="120" width="680" height="660" fill="none" stroke="#f4ecdc" strokeWidth="26" />
    <rect x="186" y="106" width="708" height="688" fill="none" stroke={OL} strokeWidth="8" />
    <path d="M214 780 q60 -80 160 -10 q-90 -40 -160 -120 Z M866 780 q-50 -70 -140 -6 q80 -30 140 -110 Z" fill="#ffffff" opacity="0.6" />
    <rect x="170" y="780" width="740" height="40" rx="8" fill="#f4ecdc" stroke={OL} strokeWidth="7" />
    {/* geranium on the sill */}
    <g transform="translate(780 780)">
      <path d="M-40 0 L-30 -70 H30 L40 0 Z" fill="#c7643a" stroke={OL} strokeWidth="6" />
      <path d="M0 -70 q-40 -60 -10 -120 M0 -70 q30 -50 20 -110" stroke="#3f7a3a" strokeWidth="8" fill="none" />
      <circle cx="-10" cy="-200" r="26" fill="#e34a5a" stroke={OL} strokeWidth="5" />
      <circle cx="22" cy="-186" r="22" fill="#e34a5a" stroke={OL} strokeWidth="5" />
      <ellipse cx="-36" cy="-120" rx="26" ry="16" fill="#4f9a48" stroke={OL} strokeWidth="5" />
    </g>
    {/* tabletop with oilcloth */}
    <rect x="-400" y="1060" width="1880" height="1300" fill="url(#oilcloth)" stroke={OL} strokeWidth="9" />
    <rect x="-400" y="1060" width="1880" height="1300" fill="#ffe9b8" opacity="0.18" />
    {/* sunbeams */}
    <path d="M200 120 L880 120 L1180 1920 L-100 1920 Z" fill="url(#beam2)" style={{ mixBlendMode: "screen" }} />
    {/* empty saucer: milk ring + last drop */}
    <ellipse cx="540" cy="1380" rx="230" ry="96" fill="#c9b9a0" opacity="0.45" transform="translate(16 20)" />
    <ellipse cx="540" cy="1380" rx="230" ry="96" fill="#f8fbff" stroke={OL} strokeWidth="9" />
    <ellipse cx="540" cy="1380" rx="206" ry="82" fill="none" stroke="#5b86c9" strokeWidth="9" />
    <ellipse cx="540" cy="1390" rx="130" ry="46" fill="#e8eef8" stroke="#b9c6dc" strokeWidth="4" />
    <ellipse cx="540" cy="1398" rx="110" ry="34" fill="none" stroke="#fffdf6" strokeWidth="6" opacity="0.9" />
    <ellipse cx="575" cy="1404" rx="16" ry="7" fill="url(#milk)" />
    {/* spilled milk drops leading off */}
    <ellipse cx="690" cy="1420" rx="26" ry="10" fill="url(#milk)" stroke="#d9d0bc" strokeWidth="2" />
    <ellipse cx="730" cy="1450" rx="12" ry="5" fill="url(#milk)" />
    {/* bread crust + crumbs */}
    <path d="M250 1250 q40 -40 110 -20 q30 30 -10 60 q-60 20 -100 -40 Z" fill="#c98a48" stroke={OL} strokeWidth="6" />
    <path d="M270 1250 q40 -20 80 0" stroke="#f1d6a6" strokeWidth="6" fill="none" />
    {new Array(34).fill(0).map((_, i) => {
      const a = random(`ca${i}`) * Math.PI * 2;
      const r = 250 + random(`cr${i}`) * 200;
      const x = 540 + Math.cos(a) * r;
      const y = 1380 + Math.sin(a) * r * 0.45;
      const s = 4 + random(`cs${i}`) * 8;
      return <path key={i} d={`M${x} ${y} l${s} ${-s * 0.4} l${s * 0.3} ${s} l${-s} ${s * 0.3} Z`} fill="#d29a58" stroke="#7a4a20" strokeWidth="2" />;
    })}
    {/* a tiny grey thread left behind */}
    <path d="M360 1530 q40 -30 70 6 t60 -10 t40 30" stroke="#8e96a3" strokeWidth="4" fill="none" strokeLinecap="round" />
    {/* tiny footprints, appearing one by one */}
    {PRINTS.map((p, i) => (
      <Print key={i} {...p} o={interpolate(frame, [20 + i * 9, 30 + i * 9], [0, 1], c)} />
    ))}
    {/* dust motes in the sun */}
    {new Array(30).fill(0).map((_, i) => {
      const x = 150 + random(`mx${i}`) * 800 + Math.sin(frame / 30 + i) * 20;
      const y = 300 + ((random(`my${i}`) * 1200 + frame * 0.6) % 1200);
      return <circle key={i} cx={x} cy={y} r={2 + random(`ms${i}`) * 3} fill="#fff6d8" opacity={0.5 + 0.4 * Math.sin(frame / 15 + i)} />;
    })}
  </g>
);

export const MorningKitchen: React.FC = () => {
  const frame = useCurrentFrame();
  const fx = interpolate(frame, [0, MORNING_KITCHEN_DURATION], [540, 760], { easing: ease });
  const fy = interpolate(frame, [0, MORNING_KITCHEN_DURATION], [1050, 1520], { easing: ease });
  const zoom = interpolate(frame, [0, MORNING_KITCHEN_DURATION], [1.0, 1.55], { easing: ease });
  const fade = Math.max(interpolate(frame, [0, 15], [1, 0], c), interpolate(frame, [MORNING_KITCHEN_DURATION - 10, MORNING_KITCHEN_DURATION], [0, 1], c));
  return (
    <AbsoluteFill style={{ backgroundColor: "#e9d6b0" }}>
      <Camera fx={fx} fy={fy} zoom={zoom}>
        <KitchenMorning frame={frame} />
      </Camera>
      <Vignette strength={0.3} />
      <AbsoluteFill style={{ background: "#fff", opacity: fade }} />
      <Audio src={staticFile("morning.wav")} volume={0.75} />
    </AbsoluteFill>
  );
};
