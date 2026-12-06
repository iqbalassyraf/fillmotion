import { useCurrentFrame, useVideoConfig } from "remotion";

export { at, beatLength, clamp01, progress, type Grid } from "./grid";

/** Seconds since the first frame. Every style reads this, nothing else. */
export function useTime() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
}
