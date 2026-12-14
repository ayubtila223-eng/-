import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Cover } from "../components/Cover";
import { beatPulse } from "../theme";
import { clamp, ease, punchIn } from "./enter";

export const CoverSpin: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = beatPulse(frame, 5);
  const rot = interpolate(frame, [0, durationInFrames], [-28, 22], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1600, ...punchIn(frame) }}>
      <div style={{ transform: `rotateY(${rot}deg) rotateX(6deg)`, scale: 1 + p * 0.05, position: "relative" }}>
        <Cover size={700} glow={1 + p} />
        {/* reflection */}
        <div style={{ position: "absolute", top: 720, transform: "scaleY(-1)", opacity: 0.18, maskImage: "linear-gradient(0deg, black, transparent 45%)" }}>
          <Cover size={700} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
