import { useId } from "react";

export type ThinBand = {
  /** Center Y coordinate (px) of the calmed band behind punchline typography. */
  y: number;
  /** Height (px) of the soft cleared band. */
  height: number;
  /** Residual opacity inside the band (default 0.25 of ambient texture). */
  residual?: number;
};

type GridProps = {
  width?: number;
  height?: number;
  step?: number;
  color?: string;
  opacity?: number;
  thinBand?: ThinBand;
};

/** 48px architectural coordinate blueprint grid with optional soft punchline band thinning. */
export function DraftingGrid({
  width = 1920,
  height = 1080,
  step = 48,
  color = "#a9a08f",
  opacity = 0.06,
  thinBand,
}: GridProps) {
  const id = useId();
  const maskId = `draft-mask-${id}`;
  const patId = `draft-pat-${id}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <pattern id={patId} width={step} height={step} patternUnits="userSpaceOnUse">
          <path d={`M ${step} 0 L 0 0 0 ${step}`} fill="none" stroke={color} strokeWidth={1} strokeOpacity={opacity} />
        </pattern>
        {thinBand ? (
          <mask id={maskId}>
            <rect width={width} height={height} fill="white" />
            <rect
              x={0}
              y={thinBand.y - thinBand.height / 2}
              width={width}
              height={thinBand.height}
              fill={`rgba(255,255,255,${thinBand.residual ?? 0.22})`}
            />
          </mask>
        ) : null}
      </defs>
      <rect width={width} height={height} fill={`url(#${patId})`} mask={thinBand ? `url(#${maskId})` : undefined} />
    </svg>
  );
}

/** 22px studio canvas dot grid (deterministic SVG pattern with unique ID). */
export function CanvasDotGrid({
  width = 1920,
  height = 1080,
  step = 22,
  radius = 1.15,
  color = "#94a3b8",
  opacity = 0.16,
}: {
  width?: number;
  height?: number;
  step?: number;
  radius?: number;
  color?: string;
  opacity?: number;
}) {
  const patId = `dot-pat-${useId()}`;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <pattern id={patId} width={step} height={step} patternUnits="userSpaceOnUse">
          <circle cx={step / 2} cy={step / 2} r={radius} fill={color} fillOpacity={opacity} />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${patId})`} />
    </svg>
  );
}

/** Subtle matte editorial dot grain rendered cleanly per frame without runtime noise shaders. */
export function EditorialGrain({
  width = 1920,
  height = 1080,
  step = 28,
  color = "#f7f6f2",
  opacity = 0.04,
}: {
  width?: number;
  height?: number;
  step?: number;
  color?: string;
  opacity?: number;
}) {
  const patId = `grain-pat-${useId()}`;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <pattern id={patId} width={step} height={step} patternUnits="userSpaceOnUse">
          <circle cx={4} cy={6} r={0.9} fill={color} fillOpacity={opacity} />
          <circle cx={Math.round(step * 0.62)} cy={Math.round(step * 0.54)} r={0.75} fill={color} fillOpacity={opacity * 0.8} />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${patId})`} />
    </svg>
  );
}
