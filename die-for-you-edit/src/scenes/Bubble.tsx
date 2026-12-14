import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, inter } from "../theme";
import { clamp } from "./enter";

export const Bubble: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const pop = Math.round(BEAT * 0.5);
  const t = frame - pop;
  const spring = Easing.bezier(0.34, 1.56, 0.64, 1);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: inter }}>
      {/* typing indicator */}
      <div
        style={{
          position: "absolute",
          display: "flex",
          gap: 22,
          padding: "44px 56px",
          borderRadius: 70,
          background: "rgba(255,255,255,0.12)",
          opacity: interpolate(frame, [0, 3, pop - 2, pop], [0, 1, 1, 0], clamp),
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              background: C.white,
              opacity: 0.35 + 0.65 * Math.max(0, Math.sin((frame - i * 4) / 3)),
            }}
          />
        ))}
      </div>
      <div
        style={{
          padding: "56px 96px",
          borderRadius: 120,
          background: `linear-gradient(180deg, ${C.hot}, ${C.red})`,
          boxShadow: "0 40px 120px rgba(255,31,61,0.5)",
          color: C.white,
          fontSize: 140,
          fontWeight: 800,
          letterSpacing: -3,
          rotate: interpolate(t, [0, 12], ["-10deg", "-5deg"], clamp),
          scale: interpolate(t, [0, 12], [0, 1], { ...clamp, easing: spring }),
          opacity: t < 0 ? 0 : 1,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1120,
          right: 210,
          fontSize: 40,
          color: "rgba(255,255,255,0.55)",
          opacity: interpolate(t, [14, 20], [0, 1], clamp),
        }}
      >
        Read 2:47 AM
      </div>
    </AbsoluteFill>
  );
};
