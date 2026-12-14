import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, beatPulse } from "../theme";
import { clamp, ease, punchIn } from "./enter";

export const Orb: React.FC = () => {
  const frame = useCurrentFrame();
  const p = beatPulse(frame, 4);
  const ring = (frame % BEAT) / BEAT;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...punchIn(frame) }}>
      {[0, 0.5].map((off) => {
        const t = (ring + off) % 1;
        return (
          <div
            key={off}
            style={{
              position: "absolute",
              width: 360,
              height: 360,
              borderRadius: "50%",
              border: `4px solid ${C.red}`,
              scale: 1 + t * 1.9,
              opacity: (1 - t) * 0.6,
            }}
          />
        );
      })}
      <div
        style={{
          width: 360,
          height: 360,
          borderRadius: "50%",
          background: `radial-gradient(circle at 38% 34%, #ff8fa3 0%, ${C.red} 45%, ${C.deep} 100%)`,
          boxShadow: `0 0 ${140 + p * 160}px rgba(255,31,61,${0.55 + p * 0.4})`,
          scale: interpolate(frame, [0, 10], [0.2, 1], { ...clamp, easing: ease }) * (1 + p * 0.12),
        }}
      />
    </AbsoluteFill>
  );
};
