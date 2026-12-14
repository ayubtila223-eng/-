import { Easing, interpolate } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Shared "punch-in" entrance: zoom from slightly big + blur → sharp. */
export const punchIn = (frame: number, len = 8) => ({
  scale: interpolate(frame, [0, len], [1.18, 1], { ...clamp, easing: ease }),
  filter: `blur(${interpolate(frame, [0, len], [18, 0], clamp)}px)`,
  opacity: interpolate(frame, [0, 3], [0, 1], clamp),
});

export { clamp };
