import { EASE_GLIDE } from "./easing";
import { clamp01 } from "./grid";

/**
 * A cursor stop. `world` points follow the camera. The cursor arrives exactly
 * at `t` (it starts gliding up to 0.46 s earlier); a click fires on arrival.
 * `release` holds the button down until then.
 */
export type CursorKey = { t: number; x: number; y: number; world?: boolean; click?: boolean; release?: number };

/** Normalized click envelope 0 -> 1 -> 0 over `duration` seconds starting at `clickTime`. */
export function clickProgress(t: number, clickTime: number, duration = 0.16): number {
  if (duration <= 0 || t < clickTime || t >= clickTime + duration) return 0;
  return Math.sin((Math.PI * (t - clickTime)) / duration);
}

/** Where the cursor is at `t`: curved glides between stops, a short squash on each click. */
export function cursorAt(
  t: number,
  keys: readonly CursorKey[],
  toScreen: (x: number, y: number) => { x: number; y: number } = (x, y) => ({ x, y })
) {
  const points = keys.map((key) => ({ ...key, ...(key.world ? toScreen(key.x, key.y) : { x: key.x, y: key.y }) }));
  let x = points[0].x;
  let y = points[0].y;
  for (let index = 1; index < points.length; index++) {
    const to = points[index];
    if (t >= to.t) {
      x = to.x;
      y = to.y;
      continue;
    }
    const from = points[index - 1];
    const duration = Math.min(0.46, Math.max(0.001, (to.t - from.t) * 0.82));
    const u = clamp01((t - (to.t - duration)) / duration);
    const eased = EASE_GLIDE(u);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy) || 1;
    // A slight arc, like a hand, never a ruler line.
    const bulge = Math.sin(Math.PI * u) * Math.min(70, length * 0.09);
    x = from.x + dx * eased - (dy / length) * bulge;
    y = from.y + dy * eased + (dx / length) * bulge;
    break;
  }

  let squash = 1;
  let pressed = false;
  for (const key of keys) {
    if (key.click) {
      const env = clickProgress(t, key.t, 0.16);
      if (env > 0) squash = Math.min(squash, 1 - 0.2 * env);
    }
    if (key.release !== undefined && t >= key.t && t < key.release) pressed = true;
  }
  if (pressed) squash = Math.min(squash, 0.86);
  return { x, y, squash, pressed };
}

export type UserCursorProps = {
  x: number;
  y: number;
  squash: number;
  t?: number;
  visibleFrom?: number;
  visibleUntil?: number;
  fadeSeconds?: number;
  opacity?: number;
};

/** The user's cursor: the OS arrow with top-most zIndex, non-interactive overlay, and smooth window fade. */
export function UserCursor({
  x,
  y,
  squash,
  t,
  visibleFrom,
  visibleUntil,
  fadeSeconds = 0.14,
  opacity: opacityOverride,
}: UserCursorProps) {
  let opacity = opacityOverride ?? 1;
  if (opacityOverride === undefined && t !== undefined && (visibleFrom !== undefined || visibleUntil !== undefined)) {
    const enter = visibleFrom !== undefined ? clamp01((t - visibleFrom) / fadeSeconds) : 1;
    const leave = visibleUntil !== undefined ? clamp01((visibleUntil - t) / fadeSeconds) : 1;
    opacity = enter * leave;
  }
  if (opacity <= 0.001) return null;

  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 100, pointerEvents: "none", opacity }}>
      <svg
        width={36}
        height={36}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: -7,
          top: -3,
          scale: String(squash),
          transformOrigin: "7px 3px",
          overflow: "visible",
          filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.45))",
        }}
      >
        <path
          d="M5 2 L5 19 L9.5 15.5 L12.5 22 L15.5 20.5 L12.5 14 L18.5 14 Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
