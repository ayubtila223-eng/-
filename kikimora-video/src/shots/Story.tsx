import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Scene } from "../scene/Scene";
import { DOORWAY_DURATION, EYES_DURATION, FINGERS_DURATION, KikimoraDoorway, KikimoraFingers, MORNING_KID_DURATION, MorningKid, SLEEP_DURATION, SleepingKid, StoveEyes } from "./BedroomShots";
import { MORNING_KITCHEN_DURATION, MorningKitchen } from "./MorningKitchen";
import { DomovoiPortrait, KikimoraPortrait, PORTRAIT_DURATION } from "./Portraits";
import { FACE_DURATION, KikimoraFace } from "./KikimoraFace";
import { KITCHEN_DURATION, KitchenWheel } from "./KitchenWheel";
import { WINTER_DURATION, WinterBuilding } from "./WinterBuilding";

const XFADE = 12;
// The fight picks up the main scene just before Domovoi leaps (lines 1–2 were already spoken in shots 2 and 4)
// and runs until the night is over, before the main scene's own fade-out.
const CLIMAX_FROM = 250;
const CLIMAX_TO = 450;

const SHOTS: { C: React.FC; dur: number; offset?: number }[] = [
  { C: WinterBuilding, dur: WINTER_DURATION },
  { C: SleepingKid, dur: SLEEP_DURATION },
  { C: KitchenWheel, dur: KITCHEN_DURATION },
  { C: KikimoraDoorway, dur: DOORWAY_DURATION },
  { C: KikimoraFingers, dur: FINGERS_DURATION },
  { C: KikimoraFace, dur: FACE_DURATION },
  { C: KikimoraPortrait, dur: PORTRAIT_DURATION },
  { C: StoveEyes, dur: EYES_DURATION },
  { C: DomovoiPortrait, dur: PORTRAIT_DURATION },
  { C: Scene, dur: CLIMAX_TO - CLIMAX_FROM, offset: CLIMAX_FROM },
  { C: MorningKitchen, dur: MORNING_KITCHEN_DURATION },
  { C: MorningKid, dur: MORNING_KID_DURATION },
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
