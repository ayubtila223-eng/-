import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C } from "../theme";
import { clamp, punchIn } from "./enter";

// Which tile lights up on each half-beat.
const ORDER = [12, 7, 17, 11, 13, 6, 18, 8];

export const Tiles: React.FC = () => {
  const frame = useCurrentFrame();
  const half = BEAT / 2;
  const step = Math.floor(frame / half);
  const local = frame - step * half;
  const lit = ORDER[step % ORDER.length];
  return (
    <AbsoluteFill style={{ perspective: 1600, alignItems: "center", justifyContent: "center", ...punchIn(frame) }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 300px)",
          gap: 26,
          transform: `rotateX(58deg) rotateZ(${interpolate(frame, [0, BEAT * 2], [-8, 4], clamp)}deg) translateY(${interpolate(frame, [0, BEAT * 2], [120, -80], clamp)}px)`,
        }}
      >
        {Array.from({ length: 25 }).map((_, i) => {
          const on = i === lit ? Math.exp(-local / 6) : 0;
          const prev = i === ORDER[(step + ORDER.length - 1) % ORDER.length] ? 0.25 * Math.exp(-(local + half) / 10) : 0;
          const v = Math.max(on, prev);
          return (
            <div
              key={i}
              style={{
                width: 300,
                height: 300,
                borderRadius: 22,
                background: v > 0.02 ? `rgba(255,${60 + v * 120},${90 + v * 100},${0.25 + v * 0.75})` : "rgba(255,255,255,0.035)",
                border: "1px solid rgba(255,255,255,0.06)",
                boxShadow: v > 0.02 ? `0 0 ${80 + v * 160}px rgba(255,31,61,${v})` : "none",
              }}
            />
          );
        })}
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, rgba(0,0,0,0) 30%)` }} />
    </AbsoluteFill>
  );
};
