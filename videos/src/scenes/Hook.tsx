import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, inter, playfair } from "../theme";
import { clamp, ease } from "./enter";
import { Tiles } from "./Tiles";

/** Opening hook over the tiles: "И как сказал The Weeknd…" */
export const Hook: React.FC<{ line1: string; line2: string }> = ({ line1, line2 }) => {
  const frame = useCurrentFrame();
  const t2 = Math.round(BEAT);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        <Tiles />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10, color: C.white, textAlign: "center" }}>
        <div
          style={{
            fontFamily: inter,
            fontWeight: 600,
            fontSize: 72,
            opacity: interpolate(frame, [0, 5], [0, 0.85], clamp),
            translate: `0px ${interpolate(frame, [0, 8], [30, 0], { ...clamp, easing: ease })}px`,
          }}
        >
          {line1}
        </div>
        <div
          style={{
            fontFamily: playfair,
            fontWeight: 900,
            fontStyle: "italic",
            fontSize: 128,
            color: "#ffe3e8",
            textShadow: `0 0 50px ${C.red}`,
            opacity: interpolate(frame, [t2, t2 + 4], [0, 1], clamp),
            scale: interpolate(frame, [t2, t2 + 8], [1.3, 1], { ...clamp, easing: ease }),
            filter: `blur(${interpolate(frame, [t2, t2 + 6], [12, 0], clamp)}px)`,
          }}
        >
          {line2}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
