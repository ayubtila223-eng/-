import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { C, beatPulse, inter, playfair } from "../theme";
import { clamp, ease } from "./enter";

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  // Neon "warming up" flicker for the first frames, then a steady beat glow.
  const flicker = frame < 16 ? (random(`f-${frame}`) > 0.45 ? 1 : 0.15) : 1;
  const p = beatPulse(frame, 5);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 40 }}>
      <div
        style={{
          fontFamily: playfair,
          fontWeight: 900,
          fontStyle: "italic",
          fontSize: 190,
          lineHeight: 0.95,
          textAlign: "center",
          color: "#ffe3e8",
          opacity: flicker,
          textShadow: `0 0 10px ${C.hot}, 0 0 ${40 + p * 40}px ${C.red}, 0 0 ${110 + p * 80}px ${C.red}`,
        }}
      >
        die
        <br />
        for you
      </div>
      <div
        style={{
          fontFamily: inter,
          fontWeight: 600,
          fontSize: 46,
          letterSpacing: interpolate(frame, [10, 40], [4, 22], { ...clamp, easing: ease }),
          color: C.white,
          opacity: interpolate(frame, [12, 22], [0, 0.7], clamp),
        }}
      >
        THE WEEKND
      </div>
    </AbsoluteFill>
  );
};
