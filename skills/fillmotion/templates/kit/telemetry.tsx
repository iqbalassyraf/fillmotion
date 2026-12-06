import { EASE_ARCH } from "./easing";
import { progress } from "./grid";

/** Deterministic number counter driven strictly by time `t`. */
export function countUp(
  t: number,
  start: number,
  duration: number,
  from: number,
  to: number,
  ease: (u: number) => number = EASE_ARCH
): number {
  const u = ease(progress(t, start, duration));
  return from + (to - from) * u;
}

export type StepEntry<T> = { at: number; value: T };

/** Select the active discrete value at time `t` from sorted timeline cues. */
export function stepKey<T>(t: number, steps: readonly StepEntry<T>[]): T {
  let active = steps[0].value;
  for (let i = 1; i < steps.length; i++) {
    if (t >= steps[i].at) active = steps[i].value;
    else break;
  }
  return active;
}

/** Frame-pure SVG spinner (replaces CSS `animate-spin` so every rendered frame matches deterministically). */
export function FrameSpinner({
  t,
  size = 18,
  color = "#60a5fa",
  strokeWidth = 2.4,
  rps = 1.25,
}: {
  t: number;
  size?: number;
  color?: string;
  strokeWidth?: number;
  rps?: number;
}) {
  const angle = (t * 360 * rps) % 360;
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block", flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeOpacity={0.22} strokeWidth={strokeWidth} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={`${c * 0.28} ${c * 0.72}`}
        strokeLinecap="round"
        transform={`rotate(${angle} ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

/** Deterministic progress rail with optional crisp step divisions. */
export function ProgressRail({
  progress: value,
  color = "#10b981",
  trackColor = "rgba(255,255,255,0.1)",
  height = 4,
  radius = 9999,
}: {
  progress: number;
  color?: string;
  trackColor?: string;
  height?: number;
  radius?: number;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div style={{ width: "100%", height, borderRadius: radius, background: trackColor, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", borderRadius: radius, background: color }} />
    </div>
  );
}
