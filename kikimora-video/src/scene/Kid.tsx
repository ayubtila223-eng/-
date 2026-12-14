import { interpolate } from "remotion";
import { OL } from "./theme";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The kid frozen in bed: head on pillow, blanket, striped pajama sleeve. */
export const Kid: React.FC<{ frame: number }> = ({ frame }) => {
  const scared = interpolate(frame, [0, 100, 340, 400], [0.4, 1, 1, 0], c);
  const shiver = Math.sin(frame * 1.9) * 1.6 * scared;
  // where the pupils look: door -> stove -> follow Domovoi -> center
  const lookX = interpolate(frame, [0, 100, 125, 222, 234, 260, 282, 340, 380], [0, 0, -10, -10, 9, 9, -10, -10, 0], c);
  const lookY = interpolate(frame, [222, 234, 260, 282], [0, -5, -5, 0], c);
  const eyeScale = interpolate(frame, [100, 130, 380, 400], [1, 1.12, 1.12, 1], c);
  // calm ending: eyes close, smile
  const closeEyes = interpolate(frame, [425, 440], [0, 1], c);
  const blink = frame > 60 && frame < 100 && frame % 70 < 4 ? 1 : 0;
  const lid = Math.max(closeEyes, blink);
  const smile = interpolate(frame, [395, 420], [0, 1], c);
  const breath = Math.sin(frame / 14) * 3;

  return (
    <g transform={`translate(${shiver} 0)`}>
      <defs>
        <pattern id="stripes" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">
          <rect width="18" height="18" fill="#dfe6f5" />
          <rect width="9" height="18" fill="#4d6fb8" />
        </pattern>
        <pattern id="quilt" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#5a4a8c" />
          <rect width="40" height="40" fill="#6c5da0" />
          <rect x="40" y="40" width="40" height="40" fill="#6c5da0" />
          <circle cx="40" cy="40" r="5" fill="#c9a25a" />
        </pattern>
      </defs>

      {/* pillow */}
      <ellipse cx="785" cy="1268" rx="122" ry="62" fill="#c9d2ea" stroke={OL} strokeWidth="7" />
      <ellipse cx="800" cy="1290" rx="100" ry="30" fill="#9eaad0" opacity="0.6" />

      {/* pajama collar under the head */}
      <path d="M700 1300 Q760 1340 820 1300 L830 1330 Q760 1370 690 1330 Z" fill="url(#stripes)" stroke={OL} strokeWidth="6" />

      {/* head */}
      <g transform={`translate(760 1236)`}>
        <circle r="80" fill="#f1c7a3" stroke={OL} strokeWidth="7" />
        <path d="M30 -60 A80 80 0 0 1 30 70 A90 90 0 0 0 30 -60" fill="#c99a7c" opacity="0.5" />
        {/* messy brown hair */}
        <path
          d="M-82 -6 C-96 -40 -84 -70 -60 -78 C-64 -100 -36 -112 -18 -96 C-10 -124 26 -122 30 -96 C46 -116 80 -100 72 -74 C96 -70 100 -36 84 -14 C70 -40 52 -56 30 -58 C22 -40 0 -46 -6 -62 C-20 -44 -44 -48 -50 -62 C-60 -44 -72 -30 -82 -6 Z"
          fill="#6b3f22"
          stroke={OL}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path d="M-40 -88 Q-30 -100 -20 -92 M20 -104 Q32 -112 40 -100" stroke="#8a5a36" strokeWidth="5" fill="none" />
        {/* worried brows */}
        <path d={`M-52 ${-36 - scared * 6} Q-34 ${-48 - scared * 4} -16 -40`} stroke={OL} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d={`M52 ${-36 - scared * 6} Q34 ${-48 - scared * 4} 16 -40`} stroke={OL} strokeWidth="6" fill="none" strokeLinecap="round" />
        {/* big round eyes */}
        {[-32, 32].map((ex) => (
          <g key={ex} transform={`translate(${ex} -6) scale(${eyeScale})`}>
            {lid < 0.95 ? (
              <g transform={`scale(1 ${1 - lid})`}>
                <circle r="27" fill="#f4f7ff" stroke={OL} strokeWidth="6" />
                <circle cx={lookX} cy={lookY} r={12 - scared * 2} fill="#1a1630" />
                <circle cx={lookX + 4} cy={lookY - 4} r="4" fill="#fff" />
              </g>
            ) : (
              <path d="M-22 2 Q0 16 22 2" stroke={OL} strokeWidth="6" fill="none" strokeLinecap="round" />
            )}
          </g>
        ))}
        {/* cheeks */}
        <ellipse cx="-50" cy="28" rx="14" ry="8" fill="#e58f8f" opacity="0.55" />
        <ellipse cx="50" cy="28" rx="14" ry="8" fill="#e58f8f" opacity="0.55" />
        {/* mouth: wobbly fear -> small smile */}
        {smile < 0.5 ? (
          <path
            d={`M-14 44 Q-7 ${38 + Math.sin(frame / 2) * 2 * scared} 0 44 Q7 ${50 - Math.sin(frame / 2) * 2 * scared} 14 44`}
            stroke={OL}
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        ) : (
          <path d="M-16 40 Q0 56 16 40" stroke={OL} strokeWidth="5" fill="none" strokeLinecap="round" />
        )}
        {/* sweat drop */}
        {scared > 0.6 && <path d="M70 -30 q8 14 0 20 q-8 -6 0 -20 Z" fill="#a8d0ff" stroke={OL} strokeWidth="3" opacity={scared} />}
      </g>

      {/* blanket over the body */}
      <path
        d={`M372 1420 C372 ${1330 + breath} 420 ${1300 + breath} 480 ${1296 + breath} C540 ${1292 + breath} 560 ${1320 + breath} 610 ${1312 + breath} C660 1306 700 1316 740 1318 C790 1318 830 1310 856 1318 L860 1420 Z`}
        fill="url(#quilt)"
        stroke={OL}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path d={`M372 1420 C380 1380 420 1360 480 ${1352 + breath} C560 1350 700 1372 860 1380 L860 1420 Z`} fill="#0b1030" opacity="0.3" />
      {/* hand clutching the blanket, striped sleeve */}
      <g transform={`translate(0 ${breath * 0.5})`}>
        <path d="M600 1330 C620 1300 650 1292 676 1300 L684 1330 Z" fill="url(#stripes)" stroke={OL} strokeWidth="6" />
        <circle cx="688" cy="1312" r="20" fill="#f1c7a3" stroke={OL} strokeWidth="6" />
        <path d="M676 1318 h22 M678 1306 h20" stroke={OL} strokeWidth="3" />
      </g>
    </g>
  );
};
