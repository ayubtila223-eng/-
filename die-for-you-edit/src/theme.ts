import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

export const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const inter = loadInter("normal", { weights: ["400", "600", "800"], subsets: ["latin", "cyrillic"] }).fontFamily;
export const playfair = loadPlayfair("italic", { weights: ["700", "900"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#060203",
  red: "#ff1f3d",
  hot: "#ff4d6d",
  deep: "#7a0014",
  white: "#fff5f6",
};

// Timing measured from the TikTok sound (Die For You, "the distance and the time…"):
// 134.1 BPM, first strong beat at 0.42 s. Change these to re-time the whole edit.
export const FPS = 30;
export const BPM = 134.1;
export const OFFSET = 0.42 * FPS; // frame of beat 0
export const BEAT = (FPS * 60) / BPM; // frames per beat ≈ 13.42
/** Frame of beat k on the song's grid (k may be fractional). */
export const b = (k: number) => Math.round(OFFSET + k * BEAT);

/** 1 right on a beat, decaying to 0 before the next one. Pass a frame counted from a beat. */
export const beatPulse = (frame: number, sharp = 5) => {
  const phase = (((frame % BEAT) + BEAT) % BEAT) / BEAT;
  return Math.exp(-phase * sharp);
};
