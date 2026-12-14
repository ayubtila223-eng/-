import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { OL } from "../scene/theme";
import { Camera, Vignette } from "./Camera";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
export const FACE_DURATION = 150;

const EYES = [
  { x: 405, y: 820 },
  { x: 680, y: 812 },
];

/** Extreme close-up: hair parts, pale eyes glow, a crooked smile spreads — lit red by the LED clock. */
type FaceProps = {
  frame: number;
  bg?: boolean;
  /** drawn after the back hair, before the face (e.g. shoulders for a bust) */
  children?: React.ReactNode;
  over?: Partial<{ part: number; smile: number; narrow: number; flare: number; glowIn: number }>;
};

export const Face: React.FC<FaceProps> = ({ frame, bg = true, children, over = {} }) => {
  const part = over.part ?? interpolate(frame, [28, 95], [0, 1], { ...c, easing: ease });
  const smile = over.smile ?? interpolate(frame, [78, 125], [0, 1], { ...c, easing: ease });
  const narrow = over.narrow ?? interpolate(frame, [110, 130], [1, 0.62], c);
  const flare = over.flare ?? interpolate(frame, [122, 132, 150], [0, 1, 0.6], c);
  const glowIn = over.glowIn ?? interpolate(frame, [8, 40], [0, 1], c);
  const pulse = 0.85 + 0.15 * Math.sin(frame / 7);
  const breathe = Math.sin(frame / 18) * 4;

  // crooked grin: right corner pulls much higher than the left
  const L = { x: interpolate(smile, [0, 1], [440, 360]), y: interpolate(smile, [0, 1], [1185, 1170]) };
  const R = { x: interpolate(smile, [0, 1], [640, 735]), y: interpolate(smile, [0, 1], [1180, 1090]) };
  const lowerDip = interpolate(smile, [0, 1], [1195, 1265]);
  const upperDip = interpolate(smile, [0, 1], [1178, 1160]);
  const mouth = `M${L.x} ${L.y} Q${(L.x + R.x) / 2 - 20} ${upperDip} ${R.x} ${R.y} Q${(L.x + R.x) / 2 + 10} ${lowerDip} ${L.x} ${L.y} Z`;

  // tangled strands hanging over the face; they slide apart from the middle
  const strands = new Array(30).fill(0).map((_, i) => {
    const x0 = 250 + i * 20 + (random(`hx${i}`) - 0.5) * 14;
    const side = x0 < 540 ? -1 : 1;
    const centerness = 1 - Math.min(1, Math.abs(x0 - 540) / 300);
    const push = side * part * (120 + centerness * 260);
    const sway = Math.sin(frame / (16 + (i % 5) * 3) + i) * 12;
    const len = 1500 + random(`hl${i}`) * 350;
    const xEnd = x0 + push * 1.15 + sway * 2 + (random(`he${i}`) - 0.5) * 80;
    const xMid = x0 + push * 0.9 + sway;
    const y0 = 250 + ((x0 - 540) / 320) ** 2 * 300; // start on the crown
    const d = `M${x0 + push * 0.25} ${y0} C${x0 + push * 0.6} ${y0 + 260} ${xMid - 30} ${780 + sway} ${xMid} 1000 S${xEnd + 20} ${len - 200} ${xEnd} ${len}`;
    return { d, w: 6 + (i % 4) * 3, light: i % 3 === 0 };
  });

  return (
    <g>
      <defs>
        <radialGradient id="redKey" cx="0.75" cy="0.85" r="0.9">
          <stop offset="0" stopColor="#ff2a1a" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#8a0d10" stopOpacity="0.55" />
          <stop offset="1" stopColor="#120206" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="skinRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f2730" />
          <stop offset="0.55" stopColor="#7a4652" />
          <stop offset="1" stopColor="#b8505a" />
        </linearGradient>
        <filter id="eyeGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="14" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="softBlur">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <clipPath id="mouthClip">
          <path d={mouth} />
        </clipPath>
      </defs>

      {bg && (
        <>
          {/* darkness + red light from below-right */}
          <rect width="1080" height="1920" fill="#07020a" />
          <rect width="1080" height="1920" fill="url(#redKey)" />
        </>
      )}

      {/* tangled hair mass behind the head */}
      <path
        d="M150 1900 C110 1500 70 1100 140 760 C120 640 190 520 230 430 C300 220 420 170 540 170 C680 170 800 230 860 420 C900 520 960 640 940 760 C1010 1100 980 1500 930 1900 L880 1840 L840 1910 L790 1830 L730 1905 L680 1840 L400 1840 L350 1905 L290 1830 L240 1910 L200 1840 Z"
        fill="#2c1e26"
        stroke={OL}
        strokeWidth="10"
        strokeLinejoin="round"
      />
      {children}

      <g transform={`translate(0 ${breathe})`}>
        {/* gaunt face */}
        <path
          d="M540 330 C800 330 880 560 860 820 C850 1000 790 1150 705 1300 C640 1400 585 1452 540 1455 C495 1452 440 1400 375 1300 C290 1150 230 1000 220 820 C200 560 280 330 540 330 Z"
          fill="url(#skinRed)"
          stroke={OL}
          strokeWidth="10"
        />
        {/* hollow cheeks + temple shadows */}
        <ellipse cx="315" cy="1040" rx="60" ry="120" fill="#24121a" opacity="0.45" filter="url(#softBlur)" />
        <ellipse cx="770" cy="1020" rx="50" ry="110" fill="#24121a" opacity="0.3" filter="url(#softBlur)" />
        <path d="M240 650 C260 560 300 520 330 500" stroke="#24121a" strokeWidth="18" fill="none" opacity="0.5" strokeLinecap="round" />
        {/* red rim light on the lit side */}
        <path d="M842 700 C862 860 838 1020 760 1180 C720 1260 680 1320 640 1380" stroke="#ff5a46" strokeWidth="9" fill="none" opacity="0.85" strokeLinecap="round" />

        {/* sunken eye sockets */}
        {EYES.map((e, i) => (
          <ellipse key={i} cx={e.x} cy={e.y + 4} rx="118" ry="78" fill="#1c0a12" opacity="0.85" />
        ))}
        {/* sharp brows slanting down to the middle */}
        <path d="M285 720 Q370 690 470 750" stroke={OL} strokeWidth="16" fill="none" strokeLinecap="round" />
        <path d="M795 712 Q710 682 612 742" stroke={OL} strokeWidth="16" fill="none" strokeLinecap="round" />

        {/* glowing pale eyes */}
        <g filter="url(#eyeGlow)" opacity={glowIn * pulse}>
          {EYES.map((e, i) => (
            <g key={i}>
              <ellipse cx={e.x} cy={e.y} rx={64} ry={32 * narrow} fill="#e9fbff" />
              <circle cx={e.x + Math.sin(frame / 23) * 4} cy={e.y} r={8} fill="#1a2a30" opacity={Math.min(1, narrow * 1.2)} />
            </g>
          ))}
        </g>
        {/* wrinkles under the eyes */}
        <path d="M330 875 Q400 905 470 872 M612 868 Q680 900 752 862 M340 900 Q400 925 455 900" stroke="#24121a" strokeWidth="5" fill="none" />

        {/* long crooked nose */}
        <path d="M545 850 C548 930 575 990 592 1040 C600 1066 578 1080 556 1070 C540 1076 520 1074 512 1060" stroke={OL} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M560 870 C565 940 590 1000 600 1040" stroke="#ff6a52" strokeWidth="6" fill="none" opacity="0.7" />
        {/* nasolabial folds, deepen as she grins */}
        <path d={`M500 1080 Q${430 - smile * 30} 1110 ${L.x - 10} ${L.y - 10}`} stroke="#24121a" strokeWidth="7" fill="none" opacity={0.4 + smile * 0.5} />
        <path d={`M610 1070 Q${690 + smile * 20} 1060 ${R.x + 10} ${R.y - 10}`} stroke="#24121a" strokeWidth="7" fill="none" opacity={0.4 + smile * 0.5} />

        {/* crooked smile with uneven teeth */}
        <path d={mouth} fill="#16030a" stroke={OL} strokeWidth="9" strokeLinejoin="round" />
        <g clipPath="url(#mouthClip)" opacity={smile}>
          {new Array(9).fill(0).map((_, i) => {
            const tx = L.x + 10 + i * ((R.x - L.x - 20) / 9);
            const ty = interpolate(tx, [L.x, R.x], [L.y, R.y]) - 34;
            const h = 34 + ((i * 7) % 3) * 8;
            return <rect key={i} x={tx} y={ty + (i % 2) * 5} width={(R.x - L.x) / 11} height={h} rx="3" fill="#d9c79a" stroke={OL} strokeWidth="4" transform={`rotate(${(i % 3) - 1} ${tx} ${ty})`} />;
          })}
        </g>
        <path d={`M${R.x} ${R.y} q10 -6 16 -16`} stroke={OL} strokeWidth="7" fill="none" strokeLinecap="round" opacity={smile} />
      </g>

      {/* crown of tangled hair */}
      <path
        d="M205 640 C170 360 360 215 540 215 C720 215 910 360 875 640 C840 520 760 430 680 410 C640 450 600 430 560 400 C520 440 470 430 430 405 C330 440 250 520 205 640 Z"
        fill="#6e525c"
        stroke={OL}
        strokeWidth="9"
        strokeLinejoin="round"
      />
      <path d="M300 420 Q380 330 470 320 M560 300 Q680 300 770 400 M380 360 Q450 300 540 290" stroke="#b9939a" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* hair strands in front, parting */}
      {strands.map((s, i) => (
        <g key={i}>
          <path d={s.d} stroke={OL} strokeWidth={s.w + 6} fill="none" strokeLinecap="round" />
          <path d={s.d} stroke={s.light ? "#b9939a" : "#6e525c"} strokeWidth={s.w} fill="none" strokeLinecap="round" />
        </g>
      ))}

      {/* eyes still glow through the hair before it parts */}
      <g filter="url(#eyeGlow)" opacity={glowIn * (1 - part) * 0.55}>
        {EYES.map((e, i) => (
          <ellipse key={i} cx={e.x} cy={e.y} rx="44" ry="20" fill="#e9fbff" />
        ))}
      </g>
      {/* final flare */}
      <g opacity={flare * 0.7} filter="url(#softBlur)">
        {EYES.map((e, i) => (
          <ellipse key={i} cx={e.x} cy={e.y} rx="120" ry="50" fill="#e9fbff" />
        ))}
      </g>
    </g>
  );
};

export const KikimoraFace: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, FACE_DURATION], [1.3, 1.55], { easing: ease });
  const fy = interpolate(frame, [0, FACE_DURATION], [930, 960], { easing: ease });
  const tremor = interpolate(frame, [120, 135, 150], [0, 3, 1], c);
  const fade = Math.max(interpolate(frame, [0, 12], [1, 0], c), interpolate(frame, [FACE_DURATION - 10, FACE_DURATION], [0, 1], c));
  const redPulse = 0.12 + 0.08 * Math.sin(frame / 7);
  return (
    <AbsoluteFill style={{ backgroundColor: "#07020a" }}>
      <Camera fx={540 + Math.sin(frame * 2.1) * tremor} fy={fy + Math.cos(frame * 1.7) * tremor} zoom={zoom}>
        <Face frame={frame} />
      </Camera>
      <AbsoluteFill style={{ background: "#ff1a10", opacity: redPulse, mixBlendMode: "overlay" }} />
      <Vignette strength={0.95} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("heartbeat.wav")} volume={0.8} />
      <Audio src={staticFile("riser.wav")} volume={(f) => interpolate(f, [0, 30, 135, 150], [0, 0.55, 0.7, 0], c)} />
      <Audio src={staticFile("whispers.wav")} volume={(f) => interpolate(f, [0, 20, 120, 150], [0, 0.4, 0.4, 0], c)} />
    </AbsoluteFill>
  );
};
