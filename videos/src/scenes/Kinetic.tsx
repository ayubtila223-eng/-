import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, anton, playfair } from "../theme";
import { clamp, ease } from "./enter";

export type Word = { text: string; line: number; at: number; accent?: boolean };

// `at` is in half-beats from scene start.
const DEFAULT_WORDS: Word[] = [
  { text: "I", line: 0, at: 0 },
  { text: "WOULD", line: 0, at: 1 },
  { text: "DIE", line: 1, at: 2 },
  { text: "FOR", line: 2, at: 4 },
  { text: "you", line: 2, at: 5, accent: true },
];

const Slam: React.FC<{ w: Word; frame: number }> = ({ w, frame }) => {
  const start = (w.at * BEAT) / 2;
  const t = frame - start;
  const base = w.accent
    ? { fontFamily: playfair, fontWeight: 900, fontStyle: "italic" as const, color: C.red, fontSize: 250, textShadow: `0 0 60px rgba(255,31,61,0.7)` }
    : { fontFamily: anton, fontSize: w.line === 1 ? 330 : 210, color: C.white };
  return (
    <span
      style={{
        ...base,
        display: "inline-block",
        marginRight: 40,
        lineHeight: 1,
        opacity: interpolate(t, [0, 2], [0, 1], clamp),
        scale: interpolate(t, [0, 7], [1.6, 1], { ...clamp, easing: ease }),
        filter: `blur(${interpolate(t, [0, 5], [14, 0], clamp)}px)`,
      }}
    >
      {w.text}
    </span>
  );
};

export const Kinetic: React.FC<{ words?: Word[] }> = ({ words = DEFAULT_WORDS }) => {
  const frame = useCurrentFrame();
  // Little camera shake on each word hit.
  const hits = words.map((w) => (w.at * BEAT) / 2);
  const since = Math.min(...hits.map((h) => (frame >= h ? frame - h : 999)));
  const shake = since < 8 ? Math.exp(-since / 2.5) * 10 : 0;
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: "0 90px",
        translate: `${Math.sin(frame * 2.1) * shake}px ${Math.cos(frame * 1.7) * shake}px`,
      }}
    >
      {/* light streaks */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -200,
            top: 500 + i * 380,
            width: 1600,
            height: 3,
            background: `linear-gradient(90deg, transparent, rgba(255,31,61,0.5), transparent)`,
            translate: `${interpolate(frame, [0, 90], [-600 + i * 200, 600 - i * 150])}px 0px`,
            rotate: "-8deg",
          }}
        />
      ))}
      {[0, 1, 2].map((line) => (
        <div key={line} style={{ display: "flex", alignItems: "baseline" }}>
          {words.filter((w) => w.line === line).map((w) => (
            <Slam key={w.text} w={w} frame={frame} />
          ))}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 360,
          height: 6,
          background: C.red,
          width: interpolate(frame, [hits[hits.length - 1], hits[hits.length - 1] + 12], [0, 520], { ...clamp, easing: ease }),
          boxShadow: `0 0 30px ${C.red}`,
        }}
      />
    </AbsoluteFill>
  );
};
