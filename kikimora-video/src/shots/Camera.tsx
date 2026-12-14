import { AbsoluteFill } from "remotion";

/** Frames the 1080×1920 SVG stage so that (fx, fy) sits at screen center, magnified by `zoom`. */
export const Camera: React.FC<{ fx: number; fy: number; zoom: number; children: React.ReactNode }> = ({ fx, fy, zoom, children }) => (
  <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - fx * zoom}px, ${960 - fy * zoom}px) scale(${zoom})` }}>
    <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ overflow: "visible" }}>
      {children}
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{ strength?: number; at?: string }> = ({ strength = 0.85, at = "50% 50%" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${at}, rgba(0,0,0,0) 42%, rgba(2,3,12,${strength}) 100%)` }} />
);
