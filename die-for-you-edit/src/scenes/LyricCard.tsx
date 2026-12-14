import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, inter } from "../theme";
import { clamp, ease, punchIn } from "./enter";

export const LyricCard: React.FC<{ word: string }> = ({ word }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1400, ...punchIn(frame, 10) }}>
      <div
        style={{
          width: 900,
          height: 560,
          borderRadius: 70,
          padding: 56,
          boxSizing: "border-box",
          position: "relative",
          background: `linear-gradient(135deg, ${C.hot} 0%, ${C.red} 45%, ${C.deep} 100%)`,
          boxShadow: "0 60px 160px rgba(255,31,61,0.45), inset 0 2px 0 rgba(255,255,255,0.35)",
          transform: `rotateY(${interpolate(frame, [0, durationInFrames], [-34, -12], { ...clamp, easing: ease })}deg) rotateX(10deg) rotateZ(-4deg) translateX(${interpolate(frame, [0, durationInFrames], [80, -20], clamp)}px)`,
          fontFamily: inter,
          color: C.white,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 600, opacity: 0.8 }}>Lyrics</div>
        <div
          style={{
            position: "absolute",
            left: 56,
            bottom: 40,
            fontSize: 300,
            fontWeight: 800,
            letterSpacing: -12,
            lineHeight: 1,
            textShadow: "0 10px 40px rgba(0,0,0,0.35)",
            translate: `${interpolate(frame, [0, 12], [60, 0], { ...clamp, easing: ease })}px 0px`,
            opacity: interpolate(frame, [2, 8], [0, 1], clamp),
          }}
        >
          {word}
        </div>
      </div>
    </AbsoluteFill>
  );
};
