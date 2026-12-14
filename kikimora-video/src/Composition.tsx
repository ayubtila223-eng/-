import { Composition, Folder } from "remotion";
import { DOORWAY_DURATION, FINGERS_DURATION, KikimoraDoorway, KikimoraFingers, SLEEP_DURATION, SleepingKid } from "./shots/BedroomShots";
import { KITCHEN_DURATION, KitchenWheel } from "./shots/KitchenWheel";
import { Story, STORY_DURATION } from "./shots/Story";
import { WINTER_DURATION, WinterBuilding } from "./shots/WinterBuilding";
import { Scene } from "./scene/Scene";
import { DURATION, FPS } from "./scene/theme";

const V = { fps: FPS, width: 1080, height: 1920 } as const;

export const MyComposition = () => {
  return (
    <>
      <Composition id="Story" component={Story} durationInFrames={STORY_DURATION} {...V} />
      <Composition id="Kikimora3AM" component={Scene} durationInFrames={DURATION} {...V} />
      <Folder name="Shots">
        <Composition id="S1-WinterBuilding" component={WinterBuilding} durationInFrames={WINTER_DURATION} {...V} />
        <Composition id="S2-SleepingKid" component={SleepingKid} durationInFrames={SLEEP_DURATION} {...V} />
        <Composition id="S3-KitchenWheel" component={KitchenWheel} durationInFrames={KITCHEN_DURATION} {...V} />
        <Composition id="S4-KikimoraDoorway" component={KikimoraDoorway} durationInFrames={DOORWAY_DURATION} {...V} />
        <Composition id="S5-KikimoraFingers" component={KikimoraFingers} durationInFrames={FINGERS_DURATION} {...V} />
      </Folder>
    </>
  );
};
