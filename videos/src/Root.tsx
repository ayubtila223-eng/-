import { Composition } from "remotion";
import { DURATION, DieForYou } from "./DieForYou";
import { FindLetter, TOTAL as FIND_TOTAL } from "./find/FindLetter";
import { Facts, TOTAL as FACTS_TOTAL } from "./facts/Facts";
import { FPS } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="DieForYou" component={DieForYou} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
      <Composition id="FindLetter" component={FindLetter} durationInFrames={FIND_TOTAL} fps={30} width={1080} height={1920} />
      <Composition id="Facts" component={Facts} durationInFrames={FACTS_TOTAL} fps={30} width={1080} height={1920} />
    </>
  );
};
