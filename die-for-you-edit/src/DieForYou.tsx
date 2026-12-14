import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BeatGlow } from "./components/BeatGlow";
import { Grain } from "./components/Grain";
import { C, b } from "./theme";
import { Bubble } from "./scenes/Bubble";
import { CoverSpin } from "./scenes/CoverSpin";
import { Kinetic } from "./scenes/Kinetic";
import { LyricCard } from "./scenes/LyricCard";
import { Orb } from "./scenes/Orb";
import { PlayerScene } from "./scenes/PlayerScene";
import { Tiles } from "./scenes/Tiles";

// Scene timing in beats: [startBeat, endBeat]. Every cut lands on the beat.
const S = {
  tiles: [0, 2],
  orb: [2, 4],
  player: [4, 7],
  card: [7, 9],
  kinetic: [9, 12.5],
  bubble: [12.5, 14],
  cover: [14, 16],
  outro: [16, 18],
} as const;

export const TOTAL_BEATS = 18;

const At: React.FC<{ s: readonly [number, number]; name: string; children: React.ReactNode }> = ({ s, name, children }) => (
  <Sequence name={name} from={b(s[0])} durationInFrames={b(s[1]) - b(s[0])}>
    {children}
  </Sequence>
);

export const DieForYou: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <BeatGlow />
      <At s={S.tiles} name="Tiles"><Tiles /></At>
      <At s={S.orb} name="Orb"><Orb /></At>
      <At s={S.player} name="Player"><PlayerScene startSec={64} /></At>
      <At s={S.card} name="Lyric card"><LyricCard word="die" /></At>
      <At s={S.kinetic} name="Kinetic"><Kinetic /></At>
      <At s={S.bubble} name="Bubble"><Bubble text="my baby" /></At>
      <At s={S.cover} name="Cover"><CoverSpin /></At>
      <At s={S.outro} name="Outro"><PlayerScene startSec={78} stopAt={b(1)} /></At>
      <Grain />
      <AbsoluteFill
        style={{
          backgroundColor: C.bg,
          opacity: interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
    </AbsoluteFill>
  );
};
