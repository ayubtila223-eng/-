import { random } from "remotion";

type Props = {
  frame: number;
  seed: string;
  count: number;
  rMin: number;
  rMax: number;
  speed: number; // px per frame
  drift?: number; // sideways px per frame
  opacity?: number;
  blur?: number;
  area?: { x: number; y: number; w: number; h: number };
  /** Optional warm light source: flakes near it pick up its color. */
  warm?: { x: number; y: number; radius: number; color: string };
};

/** One parallax layer of falling snow, deterministic per frame. */
export const Snow: React.FC<Props> = ({ frame, seed, count, rMin, rMax, speed, drift = 0.6, opacity = 0.9, blur = 0, area, warm }) => {
  const a = area ?? { x: 0, y: 0, w: 1080, h: 1920 };
  return (
    <g style={blur ? { filter: `blur(${blur}px)` } : undefined} opacity={opacity}>
      {new Array(count).fill(0).map((_, i) => {
        const r = rMin + random(`${seed}r${i}`) * (rMax - rMin);
        const sp = speed * (0.7 + random(`${seed}s${i}`) * 0.6) * (r / rMax + 0.5);
        const span = a.h + 40;
        const y = a.y - 20 + ((random(`${seed}y${i}`) * span + frame * sp) % span);
        const amp = 8 + random(`${seed}a${i}`) * 22;
        const xr = random(`${seed}x${i}`) * a.w + frame * drift + Math.sin(frame / (18 + random(`${seed}f${i}`) * 20) + i) * amp;
        const x = a.x + (((xr % a.w) + a.w) % a.w);
        let glow = 0;
        if (warm) {
          const d = Math.hypot(x - warm.x, y - warm.y);
          glow = Math.max(0, 1 - d / warm.radius);
        }
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill="#eef3ff" />
            {warm && glow > 0 && <circle cx={x} cy={y} r={r} fill={warm.color} opacity={glow} />}
          </g>
        );
      })}
    </g>
  );
};
