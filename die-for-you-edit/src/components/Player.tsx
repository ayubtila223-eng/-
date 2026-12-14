import { C, inter } from "../theme";
import { Cover } from "./Cover";

const Icon: React.FC<{ d: string; size: number }> = ({ d, size }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path d={d} fill={C.white} />
  </svg>
);

const PREV = "M6 5h2v14H6zM20 5v14L9 12z";
const NEXT = "M16 5h2v14h-2zM4 5v14l11-7z";
const PAUSE = "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z";
const PLAY = "M8 5v14l11-7z";

/** Glass music-player widget. progress 0..1, playing toggles pause/play icon. */
export const Player: React.FC<{ progress: number; playing: boolean; elapsed: string }> = ({
  progress,
  playing,
  elapsed,
}) => {
  return (
    <div
      style={{
        width: 820,
        padding: 48,
        borderRadius: 64,
        background: "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04))",
        border: "1.5px solid rgba(255,255,255,0.16)",
        boxShadow: "0 40px 120px rgba(0,0,0,0.7), 0 0 80px rgba(255,31,61,0.18)",
        fontFamily: inter,
        color: C.white,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <Cover size={230} />
        <div>
          <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: -1 }}>Die For You</div>
          <div style={{ fontSize: 44, fontWeight: 400, opacity: 0.65, marginTop: 8 }}>The Weeknd</div>
        </div>
      </div>
      <div style={{ marginTop: 52, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.18)", position: "relative" }}>
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 6,
            background: `linear-gradient(90deg, ${C.deep}, ${C.red})`,
            boxShadow: `0 0 24px ${C.red}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: `calc(${progress * 100}% - 16px)`,
            top: -10,
            width: 32,
            height: 32,
            borderRadius: 16,
            background: C.white,
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, opacity: 0.55, marginTop: 18 }}>
        <span>{elapsed}</span>
        <span>4:20</span>
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 90, marginTop: 24 }}>
        <Icon d={PREV} size={76} />
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 75,
            background: "rgba(255,255,255,0.16)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon d={playing ? PAUSE : PLAY} size={84} />
        </div>
        <Icon d={NEXT} size={76} />
      </div>
    </div>
  );
};
