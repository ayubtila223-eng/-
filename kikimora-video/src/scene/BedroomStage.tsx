import { Snow } from "../shots/Snow";
import { AmberGlowDefs, Domovoi, PeekingEyes } from "./Domovoi";
import { Kid, KidSitting } from "./Kid";
import { DomovoiFigure } from "./Domovoi";
import { Kikimora } from "./Kikimora";
import { Bed, Doorway, DoorPanel, Moonbeam, RoomBack, SpinningWheel, Stove, StoveGap } from "./Room";
import { OL } from "./theme";

// 7-segment digit, origin top-left, 34×62
const SEG: Record<string, string> = {
  a: "M6 0 h22 l-4 6 h-14 Z",
  b: "M30 2 l4 4 v22 l-4 3 l-4 -3 v-20 Z",
  c: "M30 32 l4 3 v22 l-4 4 l-4 -4 v-22 Z",
  d: "M6 62 h22 l-4 -6 h-14 Z",
  e: "M4 32 l4 3 v22 l-4 4 l-4 -4 v-22 Z",
  f: "M4 2 l4 4 v20 l-4 3 l-4 -3 v-22 Z",
  g: "M6 31 l4 -3 h14 l4 3 l-4 3 h-14 Z",
};
const DIGITS: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
};

const Digit: React.FC<{ ch: string; x: number }> = ({ ch, x }) => (
  <g transform={`translate(${x} 0)`}>
    {Object.keys(SEG).map((k) => (
      <path key={k} d={SEG[k]} fill={DIGITS[ch].includes(k) ? "#ff3b2f" : "#3a0d0b"} />
    ))}
  </g>
);

/** Old 80s LED alarm clock on a small bedside stool. */
export const DigitalClock: React.FC<{ frame: number; time?: string }> = ({ frame, time = "3:07" }) => {
  const [h, m] = time.split(":");
  const colon = Math.floor(frame / 15) % 2 === 0;
  return (
    <g>
      <defs>
        <radialGradient id="ledSpill">
          <stop offset="0" stopColor="#ff3b2f" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ff3b2f" stopOpacity="0" />
        </radialGradient>
        <filter id="ledGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* stool */}
      <rect x="900" y="1330" width="150" height="20" rx="4" fill="#4a3556" stroke={OL} strokeWidth="6" />
      <path d="M915 1350 L905 1560 M1035 1350 L1045 1560 M910 1460 H1040" stroke={OL} strokeWidth="14" strokeLinecap="round" />
      <path d="M915 1350 L905 1560 M1035 1350 L1045 1560 M910 1460 H1040" stroke="#4a3556" strokeWidth="6" strokeLinecap="round" />
      {/* red spill on stool, pillow, wall */}
      <circle cx="975" cy="1280" r="190" fill="url(#ledSpill)" style={{ mixBlendMode: "screen" }} />
      {/* clock body: woodgrain plastic, slanted face */}
      <path d="M906 1330 L918 1248 H1032 L1044 1330 Z" fill="#5b3a26" stroke={OL} strokeWidth="6" strokeLinejoin="round" />
      <path d="M918 1252 H1032" stroke="#7a5236" strokeWidth="4" />
      <rect x="926" y="1262" width="98" height="54" rx="6" fill="#120506" stroke={OL} strokeWidth="4" />
      <g transform="translate(931 1270) scale(0.62)" filter="url(#ledGlow)">
        <Digit ch={h.length > 1 ? h[0] : "8"} x={0} />
        {h.length === 1 && <rect x="0" y="0" width="36" height="64" fill="#120506" />}
        <Digit ch={h[h.length - 1]} x={40} />
        <circle cx="84" cy="20" r="4" fill={colon ? "#ff3b2f" : "#3a0d0b"} />
        <circle cx="84" cy="44" r="4" fill={colon ? "#ff3b2f" : "#3a0d0b"} />
        <Digit ch={m[0]} x={94} />
        <Digit ch={m[1]} x={134} />
      </g>
      <rect x="926" y="1262" width="98" height="20" rx="6" fill="#fff" opacity="0.06" />
    </g>
  );
};

export type StageProps = {
  /** idle-animation time */
  t: number;
  /** story-time for each actor; null hides it */
  kid: number;
  kiki: number | null;
  kikiDark?: number;
  dom: number | null;
  door: number;
  analogClock?: boolean;
  digitalClock?: boolean;
  wheel?: boolean;
  windowSnow?: boolean;
  /** small dark Domovoi silhouette lurking behind the stove (with the peeking eyes) */
  silhouette?: boolean;
  morning?: boolean;
  clockTime?: string;
  /** draw the kid sitting up (morning) instead of lying */
  kidSitting?: boolean;
};

/** The bedroom with every layer in draw order. Each actor can run on its own clock so shots can reuse it. */
export const BedroomStage: React.FC<StageProps> = ({ t, kid, kiki, kikiDark = 0, dom, door, analogClock = true, digitalClock = false, wheel = true, windowSnow = false, silhouette = false, morning = false, clockTime, kidSitting = false }) => (
  <>
    <AmberGlowDefs />
    <RoomBack frame={t} analogClock={analogClock} morning={morning} />
    {windowSnow && (
      <g>
        <defs>
          <clipPath id="panes">
            <rect x="418" y="128" width="124" height="144" />
            <rect x="558" y="128" width="124" height="144" />
            <rect x="418" y="288" width="124" height="144" />
            <rect x="558" y="288" width="124" height="144" />
          </clipPath>
        </defs>
        <g clipPath="url(#panes)">
          <Snow frame={t} seed="win" count={40} rMin={1.5} rMax={3.5} speed={1.6} drift={0.5} area={{ x: 410, y: 120, w: 280, h: 320 }} />
        </g>
      </g>
    )}
    <Doorway />
    {dom !== null && <Domovoi frame={dom} layer="back" />}
    {kiki !== null && <Kikimora frame={kiki} anim={t} dark={kikiDark} />}
    <DoorPanel frame={door} />
    <StoveGap />
    {silhouette && (
      <g transform={`translate(${770 + Math.sin(t / 30) * 4} 1072)`} style={{ filter: "brightness(0.04) drop-shadow(-3px 0 0 #3d5490)" }}>
        <DomovoiFigure frame={t} pose="hips" />
      </g>
    )}
    {dom !== null && <PeekingEyes frame={dom} />}
    <Stove />
    <Bed />
    {kidSitting ? <KidSitting frame={kid} /> : <Kid frame={kid} />}
    {digitalClock && <DigitalClock frame={t} time={clockTime} />}
    {wheel && <SpinningWheel frame={t} />}
    {!morning && <Moonbeam frame={t} />}
    {dom !== null && <Domovoi frame={dom} layer="front" />}
  </>
);
