import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Scene } from "../scene/Scene";
import { DURATION } from "../scene/theme";
import { DOORWAY_DURATION, FINGERS_DURATION, KikimoraDoorway, KikimoraFingers, SLEEP_DURATION, SleepingKid } from "./BedroomShots";
import { KITCHEN_DURATION, KitchenWheel } from "./KitchenWheel";
import { WINTER_DURATION, WinterBuilding } from "./WinterBuilding";

const XFADE = 12;
// The climax picks up the main scene right as Domovoi's eyes light up (lines 1–2 were already spoken in shots 2 and 4).
const CLIMAX_FROM = 225;

const SHOTS: { C: React.FC; dur: number; offset?: number }[] = [
  { C: WinterBuilding, dur: WINTER_DURATION },
  { C: SleepingKid, dur: SLEEP_DURATION },
  { C: KitchenWheel, dur: KITCHEN_DURATION },
  { C: KikimoraDoorway, dur: DOORWAY_DURATION },
  { C: KikimoraFingers, dur: FINGERS_DURATION },
  { C: Scene, dur: DURATION - CLIMAX_FROM, offset: CLIMAX_FROM },
];

export const STORY_DURATION = SHOTS.reduce((a, s) => a + s.dur, 0) - XFADE * (SHOTS.length - 1);

const FadeIn: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: first ? 1 : interpolate(frame, [0, XFADE], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};

/** All shots in order, cross-dissolved, ending in the Domovoi climax. */
export const Story: React.FC = () => {
  let start = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SHOTS.map(({ C, dur, offset = 0 }, i) => {
        const from = start;
        start += dur - XFADE;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <FadeIn first={i === 0}>
              <Sequence from={-offset}>
                <C />
              </Sequence>
            </FadeIn>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
