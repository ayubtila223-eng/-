import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { BEAT, C, beatPulse } from "../theme";
import { punchIn } from "./enter";

const BARS = 16;

export const Equalizer: React.FC = () => {
  const frame = useCurrentFrame();
  const p = beatPulse(frame, 4);
  const pHalf = beatPulse(frame + BEAT / 2, 7) * 0.5;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...punchIn(frame) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, height: 1100 }}>
        {Array.from({ length: BARS }).map((_, i) => {
          const center = 1 - Math.abs(i - (BARS - 1) / 2) / (BARS / 2);
          const jitter = random(`eq-${i}-${Math.floor(frame / 3)}`);
          const h = 70 + center * 700 * (0.25 + Math.max(p, pHalf) * 0.75) + jitter * 120;
          return (
            <div
              key={i}
              style={{
                width: 42,
                height: h,
                borderRadius: 21,
                background: `linear-gradient(180deg, ${C.hot}, ${C.red} 50%, ${C.deep})`,
                boxShadow: `0 0 ${30 + p * 50}px rgba(255,31,61,0.6)`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
