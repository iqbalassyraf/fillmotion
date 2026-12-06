import { useLayoutEffect, useRef, useState } from "react";

type BoxEntry = {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
};

/**
 * Review aid: prints the screen center and box of every `[data-target]` element
 * into the frame (and optionally renders crisp box overlays via `showBoxes`),
 * so cursor targets and magic moves come from DOM measurement, never guesses.
 * Remotion stills do not forward console output, so measurements go in the frame.
 */
export function TargetLog({ showBoxes = false }: { showBoxes?: boolean }) {
  const ref = useRef<HTMLPreElement>(null);
  const [boxes, setBoxes] = useState<BoxEntry[]>([]);

  useLayoutEffect(() => {
    const top = document.querySelector("[data-remotion-canvas]")?.getBoundingClientRect().top ?? -1_000_000;
    const measured: BoxEntry[] = [];
    const lines: string[] = [];
    for (const element of document.querySelectorAll("[data-target]")) {
      const box = element.getBoundingClientRect();
      const id = element.getAttribute("data-target") ?? "target";
      const relTop = Math.round(box.y - top);
      const cx = Math.round(box.x + box.width / 2);
      const cy = Math.round(box.y - top + box.height / 2);
      const width = Math.round(box.width);
      const height = Math.round(box.height);
      lines.push(`${id} x=${cx} y=${cy} box(${Math.round(box.x)}, ${relTop}, ${width}, ${height})`);
      if (showBoxes) {
        measured.push({ id, left: box.x, top: box.y - top, width: box.width, height: box.height, cx, cy });
      }
    }
    if (ref.current) ref.current.textContent = lines.join("\n") || "(no [data-target] elements)";
    if (showBoxes) setBoxes(measured);
  }, [showBoxes]);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 9999, pointerEvents: "none" }}>
      {showBoxes &&
        boxes.map((box) => (
          <div
            key={`${box.id}-${box.cx}-${box.cy}`}
            style={{
              position: "absolute",
              left: box.left,
              top: box.top,
              width: box.width,
              height: box.height,
              border: "2px solid #00ff88",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: -22,
                background: "#00ff88",
                color: "#000000",
                fontSize: 12,
                fontFamily: "monospace",
                fontWeight: 700,
                padding: "1px 6px",
                whiteSpace: "nowrap",
              }}
            >
              {box.id}
            </div>
          </div>
        ))}
      <pre
        ref={ref}
        style={{
          position: "absolute",
          left: 10,
          top: 10,
          margin: 0,
          padding: 12,
          background: "rgba(0, 0, 0, 0.88)",
          color: "#00ff88",
          border: "1px solid rgba(0, 255, 136, 0.4)",
          fontSize: 24,
          lineHeight: 1.35,
          fontFamily: "monospace",
        }}
      />
    </div>
  );
}
