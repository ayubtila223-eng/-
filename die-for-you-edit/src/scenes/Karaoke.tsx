import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, anton } from "../theme";
import { clamp, punchIn } from "./enter";

// Each word fills in red over one half-beat.
const LINES = [["I", "WOULD", "LIE"], ["FOR", "YOU"]];

export const Karaoke: React.FC = () => {
  const frame = useCurrentFrame();
  const half = BEAT / 2;
  let idx = 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...punchIn(frame) }}>
      {LINES.map((line, li) => (
        <div key={li} style={{ display: "flex", gap: 44 }}>
          {line.map((w) => {
            const i = idx++;
            const fill = interpolate(frame, [i * half, i * half + half * 0.8], [0, 100], clamp);
            const style = { fontFamily: anton, fontSize: 230, lineHeight: 1.05 } as const;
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
