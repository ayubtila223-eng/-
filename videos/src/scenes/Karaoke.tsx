import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, anton } from "../theme";
import { clamp, punchIn } from "./enter";

// Each word fills in over one step (default: half a beat).
const DEFAULT_LINES = [["I", "WOULD", "LIE"], ["FOR", "YOU"]];

export const Karaoke: React.FC<{ lines?: string[][]; stepBeats?: number; fontSize?: number }> = ({
  lines = DEFAULT_LINES,
  stepBeats = 0.5,
  fontSize = 230,
}) => {
  const frame = useCurrentFrame();
  const half = BEAT * stepBeats;
  let idx = 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...punchIn(frame) }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", gap: 44 }}>
          {line.map((w) => {
            const i = idx++;
            const fill = interpolate(frame, [i * half, i * half + half * 0.8], [0, 100], clamp);
            const style = { fontFamily: anton, fontSize, lineHeight: 1.05 } as const;
            return (
              <div key={w} style={{ position: "relative" }}>
                <span style={{ ...style, color: "rgba(255,255,255,0.18)" }}>{w}</span>
                <span
                  style={{
                    ...style,
                    position: "absolute",
                    left: 0,
                    top: 0,
                    color: C.white,
                    textShadow: `0 0 40px ${C.red}, 0 0 90px ${C.red}`,
                    clipPath: `inset(0 ${100 - fill}% 0 0)`,
                  }}
                >
                  {w}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};
