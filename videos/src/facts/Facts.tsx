import { createContext, useContext } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { VOICE } from "./voice";
import { inter } from "../theme";

const K = {
  bg: "#05060f",
  cyan: "#5ee7ff",
  violet: "#8b5cf6",
  sun: "#ffb347",
  red: "#ff4d6d",
  white: "#f4f6ff",
  dim: "rgba(244,246,255,0.6)",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

// Each scene lasts as long as its voiceover line, plus a little air.
const LEAD = 6; // frames of silence before the voice starts
const TAIL = 18;
const LENS = VOICE.map((v, i) => Math.ceil(v.sec * 30) + LEAD + TAIL + (i === VOICE.length - 1 ? 30 : 0));
const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = LENS.reduce((a, b) => a + b, 0);

/** Animations below were designed for a 165-frame scene; useT() stretches them to the real scene length. */
const FACT = 165;
const N = 5;
const LenCtx = createContext(FACT);
const useT = () => (useCurrentFrame() * FACT) / useContext(LenCtx);

/* ---------- shared ---------- */

const Stars: React.FC<{ count?: number; drift?: number }> = ({ count = 120, drift = 0.15 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: count }).map((_, i) => {
        const x = random(`sx${i}`) * 1080;
        const y = (random(`sy${i}`) * 1920 - frame * drift * (0.5 + random(`sp${i}`))) % 1920;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / (8 + random(`st${i}`) * 20) + i));
        const s = 1.5 + random(`ss${i}`) * 3;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: y < 0 ? y + 1920 : y, width: s, height: s, borderRadius: s, background: K.white, opacity: tw * 0.7 }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Header: React.FC<{ n: number; title: React.ReactNode; note: string }> = ({ n, title, note }) => {
  const frame = useT();
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 210,
          padding: "12px 28px",
          borderRadius: 40,
          border: `2px solid ${K.cyan}`,
          color: K.cyan,
          fontSize: 38,
          fontWeight: 800,
          letterSpacing: 4,
          opacity: interpolate(frame, [0, 6], [0, 1], clamp),
        }}
      >
        ФАКТ {n}/{N}
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 310,
          fontSize: 74,
          fontWeight: 800,
          lineHeight: 1.12,
          color: K.white,
          opacity: interpolate(frame, [3, 10], [0, 1], clamp),
          translate: `0px ${interpolate(frame, [3, 14], [40, 0], { ...clamp, easing: ease })}px`,
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1560,
          fontSize: 44,
          fontWeight: 600,
          color: K.dim,
          opacity: interpolate(frame, [40, 52], [0, 1], clamp),
        }}
      >
        {note}
      </div>
    </>
  );
};

const Scene: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useT();
  return (
    <AbsoluteFill
      style={{
        fontFamily: inter,
        color: K.white,
        opacity: interpolate(frame, [0, 4, FACT - 6, FACT], [0, 1, 1, 0], clamp),
        scale: interpolate(frame, [0, 10], [1.06, 1], { ...clamp, easing: ease }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Y = (t: string) => <span style={{ color: K.cyan }}>{t}</span>;

/* ---------- facts ---------- */

const SunFact: React.FC = () => {
  const frame = useT();
  const t = interpolate(frame, [18, 130], [0, 1], { ...clamp, easing: inOut });
  const sunX = 230, earthX = 880, cy = 1060;
  const px = sunX + 150 + t * (earthX - 30 - sunX - 150);
  const secs = Math.round(t * 500);
  const arrived = t >= 1;
  return (
    <Scene>
      <Header n={1} title={<>Ты видишь Солнце таким, каким оно было {Y("8 минут назад")}</>} note="Свету нужно 8 мин 20 сек, чтобы долететь до Земли" />
      <div style={{ position: "absolute", left: sunX - 150, top: cy - 150, width: 300, height: 300, borderRadius: 150, background: `radial-gradient(circle at 40% 40%, #fff3c4, ${K.sun} 45%, #ff6a00)`, boxShadow: `0 0 ${120 + Math.sin(frame / 5) * 20}px ${K.sun}` }} />
      <div style={{ position: "absolute", left: sunX + 150, width: Math.max(0, px - sunX - 150), top: cy - 2, height: 4, background: `linear-gradient(90deg, transparent, ${K.sun})`, opacity: 0.7 }} />
      <div style={{ position: "absolute", left: px - 12, top: cy - 12, width: 24, height: 24, borderRadius: 12, background: "#fff", boxShadow: `0 0 30px #fff, 0 0 60px ${K.sun}`, opacity: arrived ? 0 : 1 }} />
      <div
        style={{
          position: "absolute",
          left: earthX - 34,
          top: cy - 34,
          width: 68,
          height: 68,
          borderRadius: 34,
          background: "radial-gradient(circle at 35% 35%, #9be7ff, #1e6fd9 60%, #0b2a66)",
          boxShadow: arrived ? `0 0 60px ${K.sun}` : `0 0 30px rgba(94,231,255,0.5)`,
          scale: arrived ? 1 + 0.15 * Math.exp(-(frame - 130) / 6) : 1,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontSize: 130, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: arrived ? K.sun : K.white }}>
        {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
      </div>
    </Scene>
  );
};

const Big: React.FC<{ base: string; exp: string; color: string }> = ({ base, exp, color }) => (
  <span style={{ fontSize: 150, fontWeight: 800, color }}>
    {base}
    <sup style={{ fontSize: 80, verticalAlign: "top", position: "relative", top: -6 }}>{exp}</sup>
  </span>
);

const AtomsFact: React.FC = () => {
  const frame = useT();
  const row = (label: string, value: React.ReactNode, at: number, w: number, color: string) => (
    <div style={{ marginBottom: 70, opacity: interpolate(frame, [at, at + 8], [0, 1], clamp), translate: `${interpolate(frame, [at, at + 12], [-60, 0], { ...clamp, easing: ease })}px 0px` }}>
      <div style={{ fontSize: 46, fontWeight: 600, color: K.dim }}>{label}</div>
      <div>{value}</div>
      <div style={{ height: 26, borderRadius: 13, background: color, boxShadow: `0 0 30px ${color}`, width: interpolate(frame, [at + 6, at + 30], [0, w], { ...clamp, easing: ease }) }} />
    </div>
  );
  return (
    <Scene>
      <Stars count={160} drift={0.3} />
      <Header n={2} title={<>В тебе {Y("атомов больше")}, чем звёзд во всей Вселенной</>} note="Примерно в 7 000 раз больше" />
      <div style={{ position: "absolute", left: 80, right: 80, top: 760 }}>
        {row("Звёзд во Вселенной", <><span style={{ fontSize: 110, fontWeight: 800 }}>≈ </span><Big base="10" exp="24" color={K.white} /></>, 18, 14, K.white)}
        {row("Атомов в твоём теле", <><span style={{ fontSize: 110, fontWeight: 800 }}>≈ </span><Big base="7·10" exp="27" color={K.cyan} /></>, 48, 920, K.cyan)}
      </div>
    </Scene>
  );
};

const SugarFact: React.FC = () => {
  const frame = useT();
  const t = interpolate(frame, [30, 105], [0, 1], { ...clamp, easing: inOut });
  const cx = 540, cy = 1080;
  return (
    <Scene>
      <Header n={3} title={<>Всё человечество поместилось бы в {Y("кусочек сахара")}</>} note="Если убрать пустоту внутри атомов (её там 99,9999…%)" />
      {Array.from({ length: 260 }).map((_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const r = 120 + random(`r${i}`) * 420;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.85;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + (cx - x) * t - 5,
              top: y + (cy - y) * t - 5,
              width: 10,
              height: 10,
              borderRadius: 5,
              background: K.violet,
              boxShadow: `0 0 10px ${K.violet}`,
              opacity: interpolate(frame, [2 + (i % 20), 10 + (i % 20)], [0, 1], clamp) * (1 - t * 0.9),
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: cx - 70,
          top: cy - 70,
          width: 140,
          height: 140,
          borderRadius: 18,
          background: "linear-gradient(135deg, #ffffff, #dfe6ff)",
          boxShadow: `0 0 80px rgba(255,255,255,0.6), inset -14px -14px 0 rgba(0,0,0,0.08)`,
          scale: interpolate(frame, [98, 112], [0, 1], { ...clamp, easing: pop }),
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontSize: 54, fontWeight: 700, opacity: interpolate(frame, [10, 20], [0, 1], clamp) }}>
        8 000 000 000 человек
      </div>
    </Scene>
  );
};

const VesselsFact: React.FC = () => {
  const frame = useT();
  const cx = 540, cy = 1040, R = 250;
  const loops = [
    { rx: 330, ry: 90, rot: -20 },
    { rx: 330, ry: 110, rot: 25 },
    { rx: 330, ry: 70, rot: 70 },
  ];
  const progress = interpolate(frame, [20, 135], [0, 2.5], { ...clamp, easing: inOut });
  return (
    <Scene>
      <Header n={4} title={<>Твоими сосудами можно {Y("обмотать Землю 2,5 раза")}</>} note="Около 100 000 км у взрослого человека" />
      <div style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: R, background: "radial-gradient(circle at 35% 30%, #7fd3ff, #1f5fbf 55%, #071a3d)", boxShadow: "0 0 80px rgba(94,231,255,0.35)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {loops.map((l, i) => {
          const p = Math.min(1, Math.max(0, progress - i));
          const len = Math.PI * (3 * (l.rx + l.ry) - Math.sqrt((3 * l.rx + l.ry) * (l.rx + 3 * l.ry)));
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={l.rx}
              ry={l.ry}
              fill="none"
              stroke={K.red}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - p)}
              transform={`rotate(${l.rot} ${cx} ${cy})`}
              style={{ filter: `drop-shadow(0 0 10px ${K.red})` }}
            />
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1360, textAlign: "center", fontSize: 110, fontWeight: 800, color: K.red, fontVariantNumeric: "tabular-nums" }}>
        ×{progress.toFixed(1).replace(".", ",")}
      </div>
    </Scene>
  );
};

const HeartFact: React.FC = () => {
  const frame = useT();
  const real = useCurrentFrame();
  const beat = Math.exp(-((real % 26) / 26) * 6);
  const n = Math.round(interpolate(frame, [15, 120], [0, 3_000_000_000], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) }));
  return (
    <Scene>
      <Header n={5} title={<>За жизнь твоё сердце сделает около {Y("3 миллиардов ударов")}</>} note="А пока ты смотрел это видео — уже около 50" />
      <svg width={420} height={380} viewBox="0 0 100 90" style={{ position: "absolute", left: 330, top: 780, scale: 1 + beat * 0.12, filter: `drop-shadow(0 0 ${20 + beat * 30}px ${K.red})` }}>
        <path d="M50 86 C 18 64, 2 44, 8 24 C 13 8, 34 4, 50 22 C 66 4, 87 8, 92 24 C 98 44, 82 64, 50 86 Z" fill={K.red} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontSize: 112, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
        {n.toLocaleString("ru-RU").replace(/ /g, " ")}
      </div>
    </Scene>
  );
};

/* ---------- intro / outro ---------- */

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: inter, color: K.white, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80 }}>
      <div style={{ fontSize: 170, fontWeight: 800, lineHeight: 1, color: K.cyan, textShadow: `0 0 60px ${K.cyan}`, scale: interpolate(frame, [0, 14], [0.5, 1], { ...clamp, easing: pop }) }}>
        5 фактов
      </div>
      <div style={{ fontSize: 66, fontWeight: 700, marginTop: 36, lineHeight: 1.2, opacity: interpolate(frame, [12, 22], [0, 1], clamp) }}>
        после которых ты посмотришь на себя иначе
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 4) * 18;
  return (
    <AbsoluteFill style={{ fontFamily: inter, color: K.white, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80 }}>
      <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.1, scale: interpolate(frame, [0, 12], [0.7, 1], { ...clamp, easing: pop }), opacity: interpolate(frame, [0, 5], [0, 1], clamp) }}>
        Какой факт удивил <span style={{ color: K.cyan }}>больше всего?</span>
      </div>
      <div style={{ fontSize: 54, fontWeight: 600, color: K.dim, marginTop: 40, opacity: interpolate(frame, [10, 18], [0, 1], clamp) }}>
        Пиши номер в комментариях
      </div>
      <svg width={120} height={160} viewBox="0 0 120 160" style={{ marginTop: 50, translate: `0px ${bob}px`, opacity: interpolate(frame, [14, 22], [0, 1], clamp) }}>
        <path d="M60 10 V130 M15 88 L60 140 L105 88" fill="none" stroke={K.cyan} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

const FACTS = [SunFact, AtomsFact, SugarFact, VesselsFact, HeartFact];

const SCENES = [Intro, ...FACTS, Outro];

export const Facts: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: K.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 45%, rgba(139,92,246,0.18), transparent 70%)" }} />
    <Stars />
    {SCENES.map((Comp, i) => (
      <Sequence key={VOICE[i].id} name={VOICE[i].id} from={STARTS[i]} durationInFrames={LENS[i]}>
        <LenCtx.Provider value={LENS[i]}>
          <Comp />
        </LenCtx.Provider>
        <Sequence from={LEAD} name={`voice ${VOICE[i].id}`}>
          <Audio src={staticFile(`facts-voice/${VOICE[i].id}.wav`)} />
        </Sequence>
      </Sequence>
    ))}
  </AbsoluteFill>
);
