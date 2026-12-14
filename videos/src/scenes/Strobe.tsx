import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BEAT, C, anton, beatPulse } from "../theme";

export const Strobe: React.FC = () => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / (BEAT / 2));
  const flash = beatPulse(frame, 9);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ backgroundColor: C.red, opacity: flash * 0.35 }} />
      {[0, 1, 2, 3].map((row) => {
        const on = step % 4 === row;
        return (
          <div
            key={row}
            style={{
              fontFamily: anton,
              fontSize: 400,
              lineHeight: 0.92,
              color: on ? C.white : "transparent",
              WebkitTextStroke: on ? "0px" : `5px ${C.red}`,
              textShadow: on ? `0 0 60px ${C.red}` : "none",
              translate: `${(row % 2 === 0 ? -1 : 1) * (frame * 3)}px 0px`,
            }}
          >
            DIE
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
