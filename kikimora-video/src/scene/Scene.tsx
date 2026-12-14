import { loadFont } from "@remotion/fonts";
import { AbsoluteFill, Audio, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Domovoi, PeekingEyes, AmberGlowDefs } from "./Domovoi";
import { Kid } from "./Kid";
import { Kikimora } from "./Kikimora";
import { Bed, Doorway, DoorPanel, Moonbeam, RoomBack, SpinningWheel, Stove, StoveGap } from "./Room";
import { OL, T } from "./theme";

// Neucha (SIL OFL) bundled locally so rendering works offline.
const fontFamily = "Neucha";
loadFont({ family: fontFamily, url: staticFile("fonts/neucha-cyrillic.woff2"), weight: "400" });
const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const LINES = [
  { from: T.voLine1, to: T.voLine1 + 80, text: "Три часа ночи." },
  { from: T.voLine2, to: T.voLine2 + 90, text: "Кикимора уже здесь…" },
  { from: T.voLine3, to: T.voLine3 + 125, text: "…но домовой не даст тебя в обиду." },
];

const Subtitles: React.FC<{ frame: number }> = ({ frame }) => {
  const line = LINES.find((l) => frame >= l.from && frame < l.to);
  if (!line) return null;
  const o = Math.min(interpolate(frame, [line.from, line.from + 8], [0, 1], c), interpolate(frame, [line.to - 8, line.to], [1, 0], c));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 210 }}>
      <div
        style={{
          fontFamily,
          fontSize: 60,
          whiteSpace: "nowrap",
          lineHeight: 1.15,
          color: "#eef2ff",
          textAlign: "center",
          maxWidth: 1000,
          opacity: o,
          transform: `translateY(${(1 - o) * 14}px)`,
          WebkitTextStroke: `10px ${OL}`,
          paintOrder: "stroke fill",
          textShadow: "0 0 30px rgba(120,160,255,0.45)",
        }}
      >
        {line.text}
      </div>
    </AbsoluteFill>
  );
};

const SoundTrack: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile("ambience.wav")} volume={0.55} />
      <Audio src={staticFile("wheel.wav")} volume={(f) => interpolate(f, [0, 20, 340, 410], [0, 0.4, 0.4, 0], c)} />
      <Sequence from={T.voLine1}><Audio src={staticFile("vo1.wav")} volume={1} /></Sequence>
      <Sequence from={98}><Audio src={staticFile("door.wav")} volume={0.55} /></Sequence>
      <Sequence from={122}><Audio src={staticFile("whispers.wav")} volume={(f) => interpolate(f, [0, 30, 150, 180], [0, 0.45, 0.45, 0], c)} /></Sequence>
      <Sequence from={T.voLine2}><Audio src={staticFile("vo2.wav")} volume={1} /></Sequence>
      <Sequence from={T.eyesGlow - 2}><Audio src={staticFile("sting.wav")} volume={0.6} /></Sequence>
      <Sequence from={T.leap[0] - 2}><Audio src={staticFile("whoosh.wav")} volume={0.8} /></Sequence>
      <Sequence from={T.leap[1]}><Audio src={staticFile("thud.wav")} volume={0.6} /></Sequence>
      <Sequence from={280}><Audio src={staticFile("zip.wav")} volume={0.5} /></Sequence>
      <Sequence from={T.voLine3}><Audio src={staticFile("vo3.wav")} volume={1} /></Sequence>
      <Sequence from={382}><Audio src={staticFile("door.wav")} volume={0.35} playbackRate={1.5} /></Sequence>
      <Sequence from={402} durationInFrames={Math.round(fps * 0.5)}><Audio src={staticFile("thud.wav")} volume={0.45} /></Sequence>
    </>
  );
};

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // slow camera push-in toward the bed/doorway, plus a quick shake as Domovoi jumps
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.2]);
  const shakeAmp = interpolate(frame, [T.shake[0], T.shake[0] + 2, T.shake[1]], [0, 22, 0], c);
  const sx = (random(`x${frame}`) - 0.5) * 2 * shakeAmp;
  const sy = (random(`y${frame}`) - 0.5) * 2 * shakeAmp;
  const sr = (random(`r${frame}`) - 0.5) * shakeAmp * 0.08;

  const fadeIn = interpolate(frame, [0, 25], [1, 0], c);
  const fadeOut = interpolate(frame, [T.fadeOut[0], T.fadeOut[1]], [0, 1], c);
  // the room darkens a touch while Kikimora is present, warms after Domovoi wins
  const dread = interpolate(frame, [100, 200, 300, 400], [0, 0.18, 0.18, 0], c);
  const warmth = interpolate(frame, [330, 420], [0, 0.12], c);
  const flash = interpolate(frame, [T.eyesGlow, T.eyesGlow + 6, T.eyesGlow + 20], [0, 0.12, 0], c);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05060d" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${sx}px, ${sy}px) rotate(${sr}deg) scale(${zoom})`,
          transformOrigin: "48% 62%",
        }}
      >
        <svg viewBox="0 0 1080 1920" width="1080" height="1920">
          <AmberGlowDefs />
          <RoomBack frame={frame} />
          <Doorway />
          <Domovoi frame={frame} layer="back" />
          <Kikimora frame={frame} />
          <DoorPanel frame={frame} />
          <StoveGap />
          <PeekingEyes frame={frame} />
          <Stove />
          <Bed />
          <Kid frame={frame} />
          <SpinningWheel frame={frame} />
          <Moonbeam frame={frame} />
          <Domovoi frame={frame} layer="front" />
          {/* amber light spill around Domovoi's eyes */}
          <rect width="1080" height="1920" fill="#ff9a2e" opacity={flash} style={{ mixBlendMode: "screen" }} />
        </svg>
      </AbsoluteFill>
      {/* mood grading + vignette */}
      <AbsoluteFill style={{ background: "#020414", opacity: dread }} />
      <AbsoluteFill style={{ background: "#ffb060", opacity: warmth, mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(2,3,12,0.85) 100%)" }} />
      <Subtitles frame={frame} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, fadeOut) }} />
      <SoundTrack />
    </AbsoluteFill>
  );
};
