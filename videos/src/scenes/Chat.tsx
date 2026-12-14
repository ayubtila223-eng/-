import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BEAT, C, inter } from "../theme";
import { clamp } from "./enter";

type Msg = { text: string; me: boolean; at: number }; // at = beats from scene start
const MSGS: Msg[] = [
  { text: "u up?", me: false, at: 0 },
  { text: "always. for you", me: true, at: 0.75 },
  { text: "prove it", me: false, at: 1.5 },
  { text: "i would die for you", me: true, at: 2.25 },
];
const spring = Easing.bezier(0.34, 1.56, 0.64, 1);

export const Chat: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ fontFamily: inter, justifyContent: "center", padding: "0 80px", gap: 40 }}>
      <div style={{ textAlign: "center", fontSize: 40, color: "rgba(255,255,255,0.45)", marginBottom: 30 }}>Today 2:47 AM</div>
      {MSGS.map((m) => {
        const t = frame - m.at * BEAT;
        return (
          <div key={m.text} style={{ display: "flex", justifyContent: m.me ? "flex-end" : "flex-start" }}>
            <div
              style={{
                padding: "40px 60px",
                borderRadius: 64,
                fontSize: 66,
                fontWeight: 600,
                color: C.white,
                background: m.me ? `linear-gradient(180deg, ${C.hot}, ${C.red})` : "rgba(255,255,255,0.14)",
                boxShadow: m.me ? "0 24px 80px rgba(255,31,61,0.45)" : "none",
                transformOrigin: m.me ? "100% 100%" : "0% 100%",
                scale: interpolate(t, [0, 10], [0, 1], { ...clamp, easing: spring }),
                opacity: t < 0 ? 0 : 1,
              }}
            >
              {m.text}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
