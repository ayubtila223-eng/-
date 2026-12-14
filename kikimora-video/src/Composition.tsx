import { Composition, Folder } from "remotion";
import { DOORWAY_DURATION, EYES_DURATION, FINGERS_DURATION, KikimoraDoorway, KikimoraFingers, MORNING_KID_DURATION, MorningKid, SLEEP_DURATION, SleepingKid, StoveEyes } from "./shots/BedroomShots";
import { MORNING_KITCHEN_DURATION, MorningKitchen } from "./shots/MorningKitchen";
import { DomovoiPortrait, KikimoraPortrait, PORTRAIT_DURATION } from "./shots/Portraits";
import { FACE_DURATION, KikimoraFace } from "./shots/KikimoraFace";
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
        <Composition id="S6-KikimoraFace" component={KikimoraFace} durationInFrames={FACE_DURATION} {...V} />
        <Composition id="S7-KikimoraPortrait" component={KikimoraPortrait} durationInFrames={PORTRAIT_DURATION} {...V} />
        <Composition id="S8-StoveEyes" component={StoveEyes} durationInFrames={EYES_DURATION} {...V} />
        <Composition id="S9-DomovoiPortrait" component={DomovoiPortrait} durationInFrames={PORTRAIT_DURATION} {...V} />
        <Composition id="S11-MorningKitchen" component={MorningKitchen} durationInFrames={MORNING_KITCHEN_DURATION} {...V} />
        <Composition id="S12-MorningKid" component={MorningKid} durationInFrames={MORNING_KID_DURATION} {...V} />
      </Folder>
    </>
  );
};
