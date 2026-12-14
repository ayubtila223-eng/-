import { AbsoluteFill, useCurrentFrame } from "remotion";

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const x = ((frame * 37) % 200) - 100;
  const y = ((frame * 53) % 200) - 100;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.22, overflow: "hidden" }}>
      <svg width="1400" height="2300" style={{ position: "absolute", left: -160 + x, top: -190 + y }}>
        <filter id="n">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#n)" />
      </svg>
    </AbsoluteFill>
  );
};
