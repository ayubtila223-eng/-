import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, anton, playfair } from "../theme";
import { clamp, ease, punchIn } from "./enter";

/** "the DISTANCE": letters drift apart over the scene. */
export const Distance: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const letters = "DISTANCE".split("");
  const spread = interpolate(frame, [2, durationInFrames], [0, 26], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...punchIn(frame) }}>
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -110,
            fontFamily: playfair,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 100,
            color: C.red,
            textShadow: `0 0 40px ${C.red}`,
          }}
        >
          the
        </div>
        <div style={{ display: "flex" }}>
          {letters.map((l, i) => (
            <span
              key={i}
              style={{
                fontFamily: anton,
                fontSize: 210,
                color: C.white,
                display: "inline-block",
                translate: `${(i - (letters.length - 1) / 2) * spread}px 0px`,
                opacity: 1 - Math.abs(i - (letters.length - 1) / 2) * spread * 0.004,
              }}
            >
              {l}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
