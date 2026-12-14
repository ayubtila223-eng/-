import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BeatGlow } from "./components/BeatGlow";
import { Grain } from "./components/Grain";
import { C, FPS, b } from "./theme";
import { Between } from "./scenes/Between";
import { Distance } from "./scenes/Distance";
import { Hook } from "./scenes/Hook";
import { Karaoke } from "./scenes/Karaoke";
import { Kinetic } from "./scenes/Kinetic";
import { LyricCard } from "./scenes/LyricCard";
import { PlayerScene } from "./scenes/PlayerScene";
import { TitleCard } from "./scenes/TitleCard";

// Scenes in beats on the song grid (see theme.ts). Lyric times measured from the TikTok sound:
// the distance ≈1.3s · and the time ≈2.7s · between us ≈3.8s · it'll never change my mind ≈4.9s
// 'cause baby ≈7.1s · I would die for you ≈8.0–9.8s
const S = {
  distance: [2, 5],
  time: [5, 7.5],
  between: [7.5, 10],
  mind: [10, 15],
  baby: [15, 17],
  die: [17, 22],
} as const;

export const DURATION = Math.round(11.5 * FPS);

const At: React.FC<{ from: number; to: number; name: string; children: React.ReactNode }> = ({ from, to, name, children }) => (
  <Sequence name={name} from={from} durationInFrames={to - from}>
    {children}
  </Sequence>
);

const beats = (s: readonly [number, number]) => ({ from: b(s[0]), to: b(s[1]) });

export const DieForYou: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <BeatGlow />
      <At from={0} to={b(2)} name="Hook">
        <Hook line1="И как сказал" line2="The Weeknd…" />
      </At>
      <At {...beats(S.distance)} name="The distance"><Distance /></At>
      <At {...beats(S.time)} name="And the time"><PlayerScene startSec={95} speed={12} /></At>
      <At {...beats(S.between)} name="Between us"><Between /></At>
      <At {...beats(S.mind)} name="Never change my mind">
        <Karaoke lines={[["IT'LL", "NEVER"], ["CHANGE", "MY"], ["MIND"]]} stepBeats={1} fontSize={190} />
      </At>
      <At {...beats(S.baby)} name="'cause baby"><LyricCard word="baby" /></At>
      <At {...beats(S.die)} name="I would die for you">
        <Kinetic
          words={[
            { text: "I", line: 0, at: 1 },
            { text: "WOULD", line: 0, at: 2 },
            { text: "DIE", line: 1, at: 4 },
            { text: "FOR", line: 2, at: 6 },
            { text: "you", line: 2, at: 8, accent: true },
          ]}
        />
      </At>
      <At from={b(22)} to={durationInFrames} name="Title"><TitleCard /></At>
      <Grain />
      <AbsoluteFill
        style={{
          backgroundColor: C.bg,
          opacity: interpolate(frame, [durationInFrames - 8, durationInFrames - 1], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
    </AbsoluteFill>
  );
};
