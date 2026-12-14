import { Composition } from "remotion";
import { DURATION, DieForYou } from "./DieForYou";
import { FPS } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DieForYou"
      component={DieForYou}
      durationInFrames={DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
