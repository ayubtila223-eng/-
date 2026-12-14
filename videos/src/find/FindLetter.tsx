import { AbsoluteFill, Easing, Sequence, interpolate, random, useCurrentFrame } from "remotion";
import { inter } from "../theme";

const K = {
  bg: "#0d0e1a",
  card: "#171a2e",
  yellow: "#ffd60a",
  green: "#3ddc84",
  red: "#ff453a",
  white: "#f5f6ff",
  dim: "rgba(245,246,255,0.55)",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);

export type Level = { name: string; base: string; target: string; cols: number; rows: number; font: number; seed: string };

export const LEVELS: Level[] = [
  { name: "Уровень 1 · лёгкий", base: "В", target: "Б", cols: 8, rows: 10, font: 84, seed: "a" },
  { name: "Уровень 2 · средний", base: "Ш", target: "Щ", cols: 9, rows: 12, font: 74, seed: "b" },
  { name: "Уровень 3 · сложный", base: "Ъ", target: "Ь", cols: 10, rows: 13, font: 66, seed: "c" },
];

export const FPS = 30;
export const INTRO = 50;
export const SEARCH = 5 * FPS;
export const REVEAL = 45;
export const OUTRO = 75;
export const LEVEL_LEN = SEARCH + REVEAL;
export const TOTAL = INTRO + LEVELS.length * LEVEL_LEN + OUTRO;

const GRID = { left: 60, top: 540, width: 960, height: 1100 };

const targetCell = (lv: Level) => ({
  col: 1 + Math.floor(random(`col-${lv.seed}`) * (lv.cols - 2)),
  row: 1 + Math.floor(random(`row-${lv.seed}`) * (lv.rows - 2)),
});

const LevelScene: React.FC<{ lv: Level }> = ({ lv }) => {
  const frame = useCurrentFrame();
  const cw = GRID.width / lv.cols;
  const ch = GRID.height / lv.rows;
  const tgt = targetCell(lv);
  const left = Math.max(0, SEARCH - frame) / FPS; // seconds left
  const revealT = frame - SEARCH;
  const revealed = revealT >= 0;
  const urgent = left <= 2 && !revealed;
  const secPulse = urgent ? Math.exp(-((frame % FPS) / FPS) * 6) : 0;
  const cx = GRID.left + (tgt.col + 0.5) * cw;
  const cy = GRID.top + (tgt.row + 0.5) * ch;
  const ringR = Math.max(cw, ch) * 0.72;
  const circ = 2 * Math.PI * ringR;

  return (
    <AbsoluteFill style={{ fontFamily: inter, color: K.white }}>
      {/* header */}
      <div style={{ position: "absolute", left: 80, top: 210, right: 80 }}>
        <div style={{ fontSize: 44, fontWeight: 600, color: K.dim, opacity: interpolate(frame, [0, 6], [0, 1], clamp) }}>{lv.name}</div>
        <div
          style={{
            fontSize: 96,
            fontWeight: 800,
            marginTop: 8,
            translate: `0px ${interpolate(frame, [0, 10], [30, 0], { ...clamp, easing: ease })}px`,
            opacity: interpolate(frame, [0, 6], [0, 1], clamp),
          }}
        >
          Найди <span style={{ color: K.yellow }}>«{lv.target}»</span>
        </div>
        <div style={{ fontSize: 44, fontWeight: 600, color: K.dim, marginTop: 6 }}>
          среди «{lv.base}»
        </div>
      </div>
      {/* countdown / found badge */}
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 220,
          width: 230,
          height: 230,
          borderRadius: 115,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: revealed ? K.green : urgent ? K.red : K.card,
          boxShadow: urgent ? `0 0 ${40 + secPulse * 60}px ${K.red}` : "none",
          scale: 1 + secPulse * 0.08,
          fontSize: revealed ? 64 : 130,
          fontWeight: 800,
          color: revealed ? K.bg : K.white,
        }}
      >
        {revealed ? "ВОТ!" : Math.ceil(left)}
      </div>
      {/* grid */}
      {Array.from({ length: lv.rows * lv.cols }).map((_, i) => {
        const col = i % lv.cols;
        const row = Math.floor(i / lv.cols);
        const isT = col === tgt.col && row === tgt.row;
        const appear = interpolate(frame, [2 + (row + col) * 0.6, 8 + (row + col) * 0.6], [0, 1], { ...clamp, easing: ease });
        const dimOthers = interpolate(revealT, [0, 8], [1, 0.18], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: GRID.left + col * cw,
              top: GRID.top + row * ch,
              width: cw,
              height: ch,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: lv.font,
              fontWeight: 600,
              lineHeight: 1,
              opacity: appear * (isT ? 1 : dimOthers),
              scale: isT ? interpolate(revealT, [0, 12], [1, 1.5], { ...clamp, easing: pop }) : appear,
              color: isT && revealed ? K.yellow : K.white,
            }}
          >
            {isT ? lv.target : lv.base}
          </div>
        );
      })}
      {/* reveal ring */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: revealed ? 1 : 0 }}>
        <circle
          cx={cx}
          cy={cy}
          r={ringR}
          fill="none"
          stroke={K.green}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={interpolate(revealT, [2, 16], [circ, 0], { ...clamp, easing: ease })}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </svg>
      {/* timer bar */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1690, height: 22, borderRadius: 11, background: K.card }}>
        <div
          style={{
            width: `${(left / (SEARCH / FPS)) * 100}%`,
            height: "100%",
            borderRadius: 11,
            background: urgent ? K.red : K.yellow,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: inter, color: K.white, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80 }}>
      <div
        style={{
          fontSize: 120,
          fontWeight: 800,
          lineHeight: 1.05,
          scale: interpolate(frame, [0, 12], [0.6, 1], { ...clamp, easing: pop }),
          opacity: interpolate(frame, [0, 5], [0, 1], clamp),
        }}
      >
        Только <span style={{ color: K.yellow }}>1%</span>
        <br />
        найдёт все 3
      </div>
      <div style={{ fontSize: 52, fontWeight: 600, color: K.dim, marginTop: 40, opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>
        5 секунд на каждую букву
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 4) * 18;
  return (
    <AbsoluteFill style={{ fontFamily: inter, color: K.white, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80 }}>
      <div
        style={{
          fontSize: 104,
          fontWeight: 800,
          lineHeight: 1.08,
          scale: interpolate(frame, [0, 12], [0.7, 1], { ...clamp, easing: pop }),
          opacity: interpolate(frame, [0, 5], [0, 1], clamp),
        }}
      >
        На каком уровне
        <br />
        <span style={{ color: K.yellow }}>сдался?</span>
      </div>
      <div style={{ fontSize: 56, fontWeight: 600, color: K.dim, marginTop: 40, opacity: interpolate(frame, [10, 18], [0, 1], clamp) }}>
        Пиши в комментариях
      </div>
      <svg width={120} height={160} viewBox="0 0 120 160" style={{ marginTop: 50, translate: `0px ${bob}px`, opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>
        <path d="M60 10 V130 M15 88 L60 140 L105 88" fill="none" stroke={K.yellow} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

export const FindLetter: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: K.bg }}>
      <Sequence name="Intro" durationInFrames={INTRO}>
        <Intro />
      </Sequence>
      {LEVELS.map((lv, i) => (
        <Sequence key={lv.seed} name={lv.name} from={INTRO + i * LEVEL_LEN} durationInFrames={LEVEL_LEN}>
          <LevelScene lv={lv} />
        </Sequence>
      ))}
      <Sequence name="Outro" from={INTRO + LEVELS.length * LEVEL_LEN} durationInFrames={OUTRO}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
