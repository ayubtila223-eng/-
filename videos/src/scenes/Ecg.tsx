import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, BPM, C, anton, beatPulse, inter } from "../theme";
import { clamp, punchIn } from "./enter";

const HEAD_X = 860;
const PX_PER_FRAME = 1080 / (BEAT * 2);

// Heartbeat shape: spike right on the beat, small T-wave after.
const ecg = (tf: number) => {
  if (tf < 0) return 0;
  const p = tf % BEAT;
  if (p < 2) return 30 * (p / 2);
  if (p < 4) return interpolate(p, [2, 3, 4], [30, -300, -300 + 120]);
  if (p < 6) return interpolate(p, [4, 5, 6], [-180, 140, 0]);
  if (p > 11 && p < 17) return -55 * Math.sin(((p - 11) / 6) * Math.PI);
  return 0;
};

export const Ecg: React.FC = () => {
  const frame = useCurrentFrame();
  const pts: string[] = [];
  for (let x = 0; x <= HEAD_X; x += 5) {
    const tf = frame - (HEAD_X - x) / PX_PER_FRAME;
    pts.push(`${x},${ecg(tf)}`);
  }
  const headY = ecg(frame);
  const p = beatPulse(frame, 5);
  return (
    <AbsoluteFill style={{ ...punchIn(frame), fontFamily: inter, color: C.white }}>
      {/* grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,31,61,0.08) 2px, transparent 2px), linear-gradient(90deg, rgba(255,31,61,0.08) 2px, transparent 2px)",
          backgroundSize: "90px 90px",
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="fade" x1="0" x2="1">
            <stop offset="0" stopColor={C.red} stopOpacity="0" />
            <stop offset="0.5" stopColor={C.red} stopOpacity="0.8" />
            <stop offset="1" stopColor={C.hot} stopOpacity="1" />
          </linearGradient>
          <filter id="ecgGlow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform="translate(0, 1000)">
          <polyline points={pts.join(" ")} fill="none" stroke="url(#fade)" strokeWidth={9} strokeLinejoin="round" filter="url(#ecgGlow)" />
          <circle cx={HEAD_X} cy={headY} r={16 + p * 10} fill={C.white} filter="url(#ecgGlow)" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 100, top: 360, display: "flex", alignItems: "flex-end", gap: 24 }}>
        <div style={{ fontFamily: anton, fontSize: 260, lineHeight: 0.9, color: C.red, textShadow: `0 0 ${40 + p * 60}px rgba(255,31,61,0.8)` }}>
          {BPM}
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, marginBottom: 24, opacity: 0.85 }}>BPM</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 100,
          top: 1400,
          fontSize: 52,
          fontWeight: 600,
          letterSpacing: 2,
          opacity: interpolate(frame, [BEAT, BEAT + 8], [0, 0.75], clamp),
        }}
      >
        still beating for you
      </div>
    </AbsoluteFill>
  );
};
