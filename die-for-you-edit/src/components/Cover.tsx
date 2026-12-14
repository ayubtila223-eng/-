import { C, playfair } from "../theme";

/** Original stylised artwork (not the real album cover). */
export const Cover: React.FC<{ size: number; glow?: number }> = ({ size, glow = 1 }) => {
  const r = size * 0.08;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: r,
        position: "relative",
        overflow: "hidden",
        background: `radial-gradient(circle at 50% 42%, #5a0010 0%, #1a0205 55%, #050102 100%)`,
        boxShadow: `0 ${size * 0.06}px ${size * 0.2}px rgba(255,31,61,${0.35 * glow}), inset 0 0 0 1px rgba(255,255,255,0.08)`,
      }}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`g${size}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M50 74 C 22 56, 20 34, 34 28 C 43 24, 49 31, 50 36 C 51 31, 57 24, 66 28 C 80 34, 78 56, 50 74 Z"
          fill="none"
          stroke={C.red}
          strokeWidth="2.4"
          strokeLinejoin="round"
          filter={`url(#g${size})`}
        />
        <line x1="50" y1="12" x2="50" y2="88" stroke="rgba(255,77,109,0.35)" strokeWidth="0.4" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: size * 0.08,
          bottom: size * 0.06,
          fontFamily: playfair,
          fontWeight: 700,
          fontSize: size * 0.1,
          color: C.white,
          opacity: 0.9,
        }}
      >
        die for you
      </div>
    </div>
  );
};
