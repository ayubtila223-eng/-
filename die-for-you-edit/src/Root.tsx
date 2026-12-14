import { Composition } from "remotion";
import { DieForYou, TOTAL_BEATS } from "./DieForYou";
import { FPS, b } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DieForYou"
      component={DieForYou}
      durationInFrames={b(TOTAL_BEATS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
