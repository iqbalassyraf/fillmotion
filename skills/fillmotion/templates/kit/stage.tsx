export type StageFormat = "16:9" | "9:16" | "1:1";

export type StageSpec = {
  format: StageFormat;
  width: number;
  height: number;
  safeX: number;
  safeY: number;
};

/**
 * Resolution & safe-zone presets across widescreen, vertical social, and square feeds.
 * 9:16 vertical safeY=220 clears TikTok/Reels/Shorts caption overlays and top HUD chrome.
 */
export const STAGE_PRESETS: Record<StageFormat, StageSpec> = {
  "16:9": { format: "16:9", width: 1920, height: 1080, safeX: 96, safeY: 72 },
  "9:16": { format: "9:16", width: 1080, height: 1920, safeX: 72, safeY: 220 },
  "1:1": { format: "1:1", width: 1080, height: 1080, safeX: 72, safeY: 72 },
};

export function getStage(format: StageFormat = "16:9"): StageSpec {
  return STAGE_PRESETS[format] ?? STAGE_PRESETS["16:9"];
}

/** Visual debug guide highlighting unsafe outer margins in `--debug` mode. */
export function SafeZoneOverlay({ format = "16:9" }: { format?: StageFormat }) {
  const { width, height, safeX, safeY } = getStage(format);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 9998, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: safeX,
          top: safeY,
          width: width - safeX * 2,
          height: height - safeY * 2,
          border: "1.5px dashed rgba(255, 180, 0, 0.75)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 8,
            bottom: 8,
            padding: "2px 8px",
            background: "rgba(0, 0, 0, 0.78)",
            color: "#ffb400",
            fontFamily: "monospace",
            fontSize: 14,
          }}
        >
          SAFE {format} · {width}×{height} (margin {safeX}×{safeY})
        </div>
      </div>
    </div>
  );
}
