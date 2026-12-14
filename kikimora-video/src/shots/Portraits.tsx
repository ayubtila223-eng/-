import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { fontFamily } from "../fonts";
import { OL } from "../scene/theme";
import { Camera, Vignette } from "./Camera";
import { Face } from "./KikimoraFace";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
export const PORTRAIT_DURATION = 120;

const NameCard: React.FC<{ frame: number; name: string; color: string; glow: string }> = ({ frame, name, color, glow }) => {
  const o = interpolate(frame, [20, 40, PORTRAIT_DURATION - 14, PORTRAIT_DURATION - 4], [0, 1, 1, 0], c);
  const spacing = interpolate(frame, [20, PORTRAIT_DURATION], [10, 22]);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 150 }}>
      <div
        style={{
          fontFamily,
          fontSize: 120,
          letterSpacing: spacing,
          color,
          opacity: o,
          WebkitTextStroke: `12px ${OL}`,
          paintOrder: "stroke fill",
          textShadow: `0 0 40px ${glow}`,
          transform: `translateY(${(1 - o) * 20}px)`,
        }}
      >
        {name}
      </div>
    </AbsoluteFill>
  );
};

const Fade: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: "#000", opacity: Math.max(interpolate(frame, [0, 12], [1, 0], c), interpolate(frame, [PORTRAIT_DURATION - 10, PORTRAIT_DURATION], [0, 1], c)) }} />
);

/* ── Kikimora: bust, centered, dark red gradient ─────────────────────── */
export const KikimoraPortrait: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, PORTRAIT_DURATION], [1, 1.07], { easing: ease });
  const breathe = Math.sin(frame / 18) * 5;
  const hand = { x: 790, y: 1330 + Math.sin(frame / 20) * 8 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #6a0d16 0%, #2a050c 45%, #0b0105 100%)" }} />
      <Camera fx={540} fy={960} zoom={zoom}>
        <g transform="translate(540 760) scale(0.66) translate(-540 -760)">
          <Face frame={frame + 60} bg={false} over={{ part: 0.55, smile: 0.35, narrow: 0.85, flare: 0, glowIn: 1 }}>
            {/* hunched shoulders in a tattered dress */}
            <path
              d={`M-80 2700 C-60 2100 60 1700 300 1560 C400 1500 470 ${1480 + breathe} 540 ${1480 + breathe} C610 ${1480 + breathe} 690 1500 790 1560 C1030 1700 1140 2100 1160 2700 Z`}
              fill="#3c4a52"
              stroke={OL}
              strokeWidth="12"
            />
            <path d="M300 1560 C220 1700 160 1900 120 2200" stroke="#232c33" strokeWidth="40" fill="none" opacity="0.6" />
            <path d="M790 1560 C900 1640 980 1800 1020 2000" stroke="#ff5a46" strokeWidth="10" fill="none" opacity="0.5" strokeLinecap="round" />
          </Face>
        </g>
        {/* bony hand raised, a grey thread hanging from the fingers */}
        <g>
          <path d={`M940 1920 L860 1560 L${hand.x} ${hand.y}`} stroke={OL} strokeWidth="40" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M940 1920 L860 1560 L${hand.x} ${hand.y}`} stroke="#8e7a84" strokeWidth="24" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {[-40, -15, 10, 35].map((a, i) => {
            const r = ((a - 100) * Math.PI) / 180;
            const L = 110 + (i % 2) * 20;
            const tip = { x: hand.x + Math.cos(r) * L, y: hand.y + Math.sin(r) * L };
            const mid = { x: hand.x + Math.cos(r) * L * 0.5, y: hand.y + Math.sin(r) * L * 0.5 };
            return (
              <g key={i}>
                <path d={`M${hand.x} ${hand.y} L${tip.x} ${tip.y}`} stroke={OL} strokeWidth="20" strokeLinecap="round" />
                <path d={`M${hand.x} ${hand.y} L${tip.x} ${tip.y}`} stroke="#8e7a84" strokeWidth="10" strokeLinecap="round" />
                <circle cx={mid.x} cy={mid.y} r="8" fill="#8e7a84" stroke={OL} strokeWidth="4" />
                <path
                  d={`M${tip.x} ${tip.y} q${-40 + Math.sin(frame / 14 + i) * 30} 120 ${-20 + i * 14} 280 t${Math.sin(frame / 18 + i) * 40} 300`}
                  stroke="#d4d9e2"
                  strokeWidth="3"
                  fill="none"
                  opacity="0.8"
                />
              </g>
            );
          })}
          <circle cx={hand.x} cy={hand.y} r="22" fill="#8e7a84" stroke={OL} strokeWidth="6" />
        </g>
      </Camera>
      <Vignette strength={0.85} />
      <NameCard frame={frame} name="КИКИМОРА" color="#f2dfe2" glow="rgba(255,60,50,0.8)" />
      <Fade frame={frame} />
      <Audio src={staticFile("whispers.wav")} volume={(f) => interpolate(f, [0, 20, 100, 120], [0, 0.5, 0.5, 0], c)} />
      <Audio src={staticFile("sting.wav")} volume={0.6} />
    </AbsoluteFill>
  );
};

/* ── Domovoi: heroic bust, centered, dark blue-green gradient ──────────── */
const DomovoiBust: React.FC<{ frame: number }> = ({ frame }) => {
  const wind = Math.sin(frame / 14) * 14;
  const glint = interpolate(frame % 90, [40, 46, 54], [0, 1, 0], c);
  return (
    <g>
      <defs>
        <filter id="amberGlowBig" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="16" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="embroidery" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#efe3c4" />
          <path d="M22 4 L40 22 L22 40 L4 22 Z" fill="#b8322a" />
          <path d="M22 14 L30 22 L22 30 L14 22 Z" fill="#efe3c4" />
        </pattern>
      </defs>
      {/* red kosovorotka, broad shoulders */}
      <path d="M40 1920 C60 1620 160 1430 360 1370 L540 1340 L720 1370 C920 1430 1020 1620 1040 1920 Z" fill="#c0392b" stroke={OL} strokeWidth="12" />
      <path d="M720 1370 C900 1430 1000 1600 1030 1920 L800 1920 C790 1700 760 1500 720 1370 Z" fill="#8e2a20" opacity="0.7" />
      {/* embroidered side placket + collar */}
      <path d="M600 1350 L640 1360 L650 1720 L610 1720 Z" fill="url(#embroidery)" stroke={OL} strokeWidth="6" />
      <path d="M400 1360 Q540 1410 690 1360 L690 1390 Q540 1440 400 1390 Z" fill="url(#embroidery)" stroke={OL} strokeWidth="6" />
      {/* crossed arms */}
      <path d="M140 1840 C220 1700 420 1660 760 1720" stroke={OL} strokeWidth="130" fill="none" strokeLinecap="round" />
      <path d="M140 1840 C220 1700 420 1660 760 1720" stroke="#b5342a" strokeWidth="108" fill="none" strokeLinecap="round" />
      <path d="M940 1840 C860 1720 680 1690 330 1770" stroke={OL} strokeWidth="130" fill="none" strokeLinecap="round" />
      <path d="M940 1840 C860 1720 680 1690 330 1770" stroke="#c0392b" strokeWidth="108" fill="none" strokeLinecap="round" />
      <circle cx="790" cy="1722" r="52" fill="#f0c9a0" stroke={OL} strokeWidth="9" />
      <circle cx="300" cy="1772" r="52" fill="#f0c9a0" stroke={OL} strokeWidth="9" />
      {/* head */}
      <circle cx="540" cy="860" r="250" fill="#f0c9a0" stroke={OL} strokeWidth="12" />
      <path d="M700 680 A250 250 0 0 1 680 1060 A270 270 0 0 0 700 680" fill="#d9a882" />
      {/* grey hair tufts */}
      <path d="M290 900 C200 860 210 720 280 700 C250 600 330 540 380 590 C400 520 470 520 480 580" fill="#c9cdd6" stroke={OL} strokeWidth="10" strokeLinejoin="round" />
      <path d="M790 900 C880 860 870 720 800 700 C830 600 750 540 700 590 C680 520 610 520 600 580" fill="#c9cdd6" stroke={OL} strokeWidth="10" strokeLinejoin="round" />
      <path d={`M470 620 C480 560 520 540 540 ${560 + wind * 0.3} C560 540 600 560 610 620`} fill="#c9cdd6" stroke={OL} strokeWidth="9" />
      {/* huge flowing beard */}
      <path
        d={`M300 900 C270 1100 300 1380 ${420 + wind} 1560 C${470 + wind} 1640 ${520 + wind * 1.5} 1700 ${545 + wind * 2} 1760 C${570 + wind * 1.5} 1690 ${640 + wind} 1620 ${680 + wind} 1540 C780 1360 810 1100 780 900 C700 1000 380 1000 300 900 Z`}
        fill="#d4d8e0"
        stroke={OL}
        strokeWidth="12"
        strokeLinejoin="round"
      />
      <path d={`M400 1040 Q420 1300 ${480 + wind} 1560 M540 1060 Q540 1360 ${545 + wind * 1.8} 1700 M680 1040 Q660 1300 ${620 + wind} 1560`} stroke="#9ea4b2" strokeWidth="7" fill="none" />
      {/* mustache */}
      <path d={`M330 990 Q440 920 540 980 Q640 920 750 990 Q${700 + wind * 0.5} 1030 640 1010 Q580 1000 540 1010 Q500 1000 440 1010 Q${380 + wind * 0.5} 1030 330 990 Z`} fill="#bfc4ce" stroke={OL} strokeWidth="9" />
      {/* nose */}
      <circle cx="540" cy="905" r="54" fill="#e8988a" stroke={OL} strokeWidth="10" />
      <circle cx="522" cy="886" r="14" fill="#f6c1b6" />
      {/* determined bushy brows */}
      <path d="M330 720 Q420 680 500 760" stroke="#c9cdd6" strokeWidth="44" strokeLinecap="round" fill="none" />
      <path d="M750 720 Q660 680 580 760" stroke="#c9cdd6" strokeWidth="44" strokeLinecap="round" fill="none" />
      <path d="M330 720 Q420 680 500 760 M750 720 Q660 680 580 760" stroke={OL} strokeWidth="6" fill="none" />
      {/* glowing amber eyes */}
      {[440, 640].map((x) => (
        <g key={x}>
          <circle cx={x} cy="800" r="70" fill="#ffb347" opacity="0.35" filter="url(#amberGlowBig)" />
          <circle cx={x} cy="800" r="38" fill="#ffc35a" stroke={OL} strokeWidth="8" />
          <ellipse cx={x} cy="800" rx="10" ry="24" fill="#5a2a00" />
          <circle cx={x + 12} cy="788" r="7" fill="#fff6dc" />
        </g>
      ))}
      {/* heroic glint on the eye */}
      <g opacity={glint} transform="translate(668 776)">
        <path d="M0 -36 L6 -6 L36 0 L6 6 L0 36 L-6 6 L-36 0 L-6 -6 Z" fill="#fffbe6" />
      </g>
    </g>
  );
};

export const DomovoiPortrait: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, PORTRAIT_DURATION], [1.0, 1.08], { easing: ease });
  const rays = frame * 0.15;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1f6a64 0%, #0d3a40 45%, #041217 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.35, mixBlendMode: "screen" }}>
        <svg viewBox="0 0 1080 1920" width="1080" height="1920">
          <g transform={`translate(540 820) rotate(${rays})`}>
            {new Array(12).fill(0).map((_, i) => (
              <path key={i} d="M0 0 L-70 -1400 L70 -1400 Z" fill="#8fe0c8" opacity={0.25 + (i % 2) * 0.15} transform={`rotate(${i * 30})`} />
            ))}
          </g>
          {new Array(26).fill(0).map((_, i) => {
            const x = random(`ex${i}`) * 1080 + Math.sin(frame / 20 + i) * 20;
            const y = 1920 - ((random(`ey${i}`) * 1920 + frame * (2 + random(`ev${i}`) * 3)) % 1920);
            return <circle key={i} cx={x} cy={y} r={3 + random(`er${i}`) * 4} fill="#ffc35a" />;
          })}
        </svg>
      </AbsoluteFill>
      <Camera fx={540} fy={interpolate(frame, [0, PORTRAIT_DURATION], [1000, 960])} zoom={zoom}>
        <g transform="translate(0 40)">
          <DomovoiBust frame={frame} />
        </g>
      </Camera>
      <Vignette strength={0.75} />
      <NameCard frame={frame} name="ДОМОВОЙ" color="#ffe3a6" glow="rgba(255,170,60,0.8)" />
      <Fade frame={frame} />
      <Audio src={staticFile("warm_pad.wav")} volume={0.6} />
      <Audio src={staticFile("whoosh.wav")} volume={0.5} />
    </AbsoluteFill>
  );
};
