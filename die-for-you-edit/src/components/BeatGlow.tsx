import { AbsoluteFill, useCurrentFrame } from "remotion";
import { OFFSET, beatPulse } from "../theme";

/** Red glow + vignette that breathes on every beat. */
export const BeatGlow: React.FC = () => {
  const frame = useCurrentFrame();
  const p = beatPulse(frame - OFFSET);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 55% at 50% 50%, rgba(255,31,61,${0.1 + p * 0.18}) 0%, rgba(0,0,0,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.85) 100%)" }}
      />
    </AbsoluteFill>
  );
};
