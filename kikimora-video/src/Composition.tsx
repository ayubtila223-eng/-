import { Composition } from "remotion";
import { Scene } from "./scene/Scene";
import { DURATION, FPS } from "./scene/theme";

export const MyComposition = () => {
  return (
    <Composition id="Kikimora3AM" component={Scene} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
  );
};
