import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, inter, playfair } from "../theme";
import { clamp, ease } from "./enter";

const spring = Easing.bezier(0.34, 1.56, 0.64, 1);

/** "between us": two messages far apart with a glowing line between them. */
export const Between: React.FC = () => {
  const frame = useCurrentFrame();
  const tRight = Math.round(BEAT);
  const tLine = Math.round(BEAT * 1.5);
  const bubble = (text: string, me: boolean, t: number) => (
    <div
      style={{
        padding: "36px 56px",
        borderRadius: 60,
        fontFamily: inter,
        fontWeight: 600,
        fontSize: 70,
        color: C.white,
        background: me ? `linear-gradient(180deg, ${C.hot}, ${C.red})` : "rgba(255,255,255,0.14)",
        boxShadow: me ? "0 24px 80px rgba(255,31,61,0.45)" : "none",
        transformOrigin: me ? "100% 100%" : "0% 100%",
        scale: interpolate(frame - t, [0, 8], [0, 1], { ...clamp, easing: spring }),
        opacity: frame < t ? 0 : 1,
      }}
    >
      {text}
    </div>
  );
  const lineW = interpolate(frame, [tLine, tLine + 10], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {bubble("you", false, 0)}
        {bubble("me", true, tRight)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 300,
          right: 300,
          top: 960,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${C.red}, transparent)`,
          boxShadow: `0 0 20px ${C.red}`,
          scale: `${lineW} 1`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1120,
          textAlign: "center",
          fontFamily: playfair,
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 96,
          color: C.white,
          opacity: interpolate(frame, [tLine, tLine + 8], [0, 0.9], clamp),
        }}
      >
        between us
      </div>
    </AbsoluteFill>
  );
};
