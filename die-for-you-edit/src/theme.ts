import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

export const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const inter = loadInter("normal", { weights: ["400", "600", "800"], subsets: ["latin"] }).fontFamily;
export const playfair = loadPlayfair("italic", { weights: ["700", "900"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#060203",
  red: "#ff1f3d",
  hot: "#ff4d6d",
  deep: "#7a0014",
  white: "#fff5f6",
};

// Die For You ≈ 67 BPM. Change BPM here to re-time the whole edit.
export const FPS = 30;
export const BPM = 67;
export const BEAT = (FPS * 60) / BPM; // frames per beat ≈ 26.87
export const b = (beats: number) => Math.round(beats * BEAT);

/** 1 right on a beat, decaying to 0 before the next one. */
export const beatPulse = (frame: number, sharp = 5) => {
  const phase = (frame % BEAT) / BEAT;
  return Math.exp(-phase * sharp);
};
