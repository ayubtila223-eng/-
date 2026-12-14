import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BedroomStage } from "../scene/BedroomStage";
import { Subtitles } from "../scene/Scene";
import { Camera, Vignette } from "./Camera";

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

const Fades: React.FC<{ frame: number; dur: number }> = ({ frame, dur }) => (
  <AbsoluteFill style={{ background: "#000", opacity: Math.max(interpolate(frame, [0, 15], [1, 0], c), interpolate(frame, [dur - 12, dur], [0, 1], c)) }} />
);

/* ── Shot 2: the kid asleep, old LED clock at 3:07, moonlight ───────────── */
export const SLEEP_DURATION = 180;
export const SleepingKid: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, SLEEP_DURATION], [1.2, 1.34], { easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060d" }}>
      <Camera fx={interpolate(frame, [0, SLEEP_DURATION], [618, 664], { easing: ease })} fy={1080} zoom={zoom}>
        {/* kid's story clock 450+ = asleep; nobody else is here yet */}
        <BedroomStage t={frame} kid={450 + frame} kiki={null} dom={null} door={0} analogClock={false} digitalClock wheel={false} windowSnow />
      </Camera>
      <Vignette strength={0.8} at="55% 55%" />
      <Subtitles frame={frame} lines={[{ from: 40, to: 125, text: "Три часа ночи." }]} />
      <Fades frame={frame} dur={SLEEP_DURATION} />
      <Audio src={staticFile("room_tone.wav")} volume={0.7} />
      <Audio src={staticFile("breath.wav")} volume={0.45} />
      <Sequence from={40}>
        <Audio src={staticFile("vo1.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ── Shot 4: Kikimora in the dark doorway, only her pale eyes visible ───── */
export const DOORWAY_DURATION = 150;
export const KikimoraDoorway: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, DOORWAY_DURATION], [1.85, 2.25], { easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060d" }}>
      <Camera fx={interpolate(frame, [0, DOORWAY_DURATION], [300, 252], { easing: ease })} fy={interpolate(frame, [0, DOORWAY_DURATION], [930, 840])} zoom={zoom}>
        <BedroomStage t={150 + frame} kid={130} kiki={148} kikiDark={0.72} dom={null} door={140} wheel={false} />
      </Camera>
      <AbsoluteFill style={{ background: "#020414", opacity: 0.25 }} />
      <Vignette strength={0.92} at="40% 45%" />
      <Subtitles frame={frame} lines={[{ from: 25, to: 115, text: "Кикимора уже здесь…" }]} />
      <Fades frame={frame} dur={DOORWAY_DURATION} />
      <Audio src={staticFile("ambience.wav")} volume={0.5} />
      <Audio src={staticFile("whispers.wav")} volume={(f) => interpolate(f, [0, 30, 120, 150], [0, 0.5, 0.5, 0], c)} />
      <Sequence from={25}>
        <Audio src={staticFile("vo2.wav")} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ── Shot 5: close-up — bony fingers, grey threads creeping toward the bed ─ */
export const FINGERS_DURATION = 180;
export const KikimoraFingers: React.FC = () => {
  const frame = useCurrentFrame();
  const story = interpolate(frame, [0, FINGERS_DURATION], [192, 252]);
  // follow the threads from her hand toward the bed
  const fx = interpolate(frame, [0, FINGERS_DURATION], [490, 625], { easing: ease });
  const fy = interpolate(frame, [0, FINGERS_DURATION], [1000, 1125], { easing: ease });
  const zoom = interpolate(frame, [0, FINGERS_DURATION], [2.4, 2.0], { easing: ease });
  return (
    <AbsoluteFill style={{ backgroundColor: "#05060d" }}>
      <Camera fx={fx} fy={fy} zoom={zoom}>
        <BedroomStage t={192 + frame} kid={story} kiki={story} dom={null} door={140} wheel={false} />
      </Camera>
      <AbsoluteFill style={{ background: "#020414", opacity: 0.18 }} />
      <Vignette strength={0.9} />
      <Fades frame={frame} dur={FINGERS_DURATION} />
      <Audio src={staticFile("ambience.wav")} volume={0.45} />
      <Audio src={staticFile("tension.wav")} volume={(f) => interpolate(f, [0, 40, 160, 180], [0, 0.5, 0.6, 0], c)} />
      <Audio src={staticFile("whispers.wav")} volume={0.3} />
    </AbsoluteFill>
  );
};
