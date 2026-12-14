import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Player } from "../components/Player";
import { beatPulse } from "../theme";
import { clamp, ease, punchIn } from "./enter";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** startSec = song position shown on the player when the scene starts. stopAt = frame where it pauses. */
export const PlayerScene: React.FC<{ startSec: number; stopAt?: number; speed?: number }> = ({ startSec, stopAt, speed = 1 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const playingFrames = stopAt === undefined ? frame : Math.min(frame, stopAt);
  const sec = startSec + (playingFrames / fps) * speed;
  const p = beatPulse(frame, 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800, ...punchIn(frame) }}>
      <div
        style={{
          transform: `rotateX(${interpolate(frame, [0, durationInFrames], [14, 4], clamp)}deg) rotateY(${interpolate(frame, [0, durationInFrames], [-16, 10], { ...clamp, easing: ease })}deg)`,
          scale: 1 + p * 0.025,
        }}
      >
        <Player progress={sec / 260} playing={stopAt === undefined || frame < stopAt} elapsed={fmt(sec)} />
      </div>
    </AbsoluteFill>
  );
};
