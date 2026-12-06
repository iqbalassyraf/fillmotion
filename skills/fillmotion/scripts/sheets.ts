import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { resolveFfmpeg } from "./_ffmpeg.ts";

/**
 * Generate visual QA sheets without brittle shell escaping (`-fps_mode vfr` compatible with FFmpeg v7-v9):
 *   npx tsx scripts/sheets.ts contact <video.mp4> <out.png> [--interval 2] [--cols 6] [--width 320] [--duration 52]
 *   npx tsx scripts/sheets.ts handoffs <video.mp4> <out.png> --cuts 4.0,6.0,12.0 [--delta 0.1] [--fps 60] [--cols 4] [--width 480]
 *   npx tsx scripts/sheets.ts grid <out.png> <img1.png> <img2.png> ... [--cols 2] [--cell 960x540]
 */
function parseDurationSeconds(ffmpeg: string, video: string): number {
  try {
    execFileSync(ffmpeg, ["-hide_banner", "-i", video], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return 0;
  } catch (err: any) {
    const stderr = String(err?.stderr ?? "");
    const match = stderr.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
    if (!match) return 0;
    return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
  }
}

const args = process.argv.slice(2);
const flag = (name: string) => {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
};

const positional: string[] = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith("--")) {
    i += 1;
  } else {
    positional.push(args[i]);
  }
}

const [subcommand] = positional;
const ffmpeg = resolveFfmpeg();

if (subcommand === "contact") {
  const [, video, outPng] = positional;
  if (!video || !outPng) {
    throw new Error("Usage: npx tsx scripts/sheets.ts contact <video> <out.png> [--interval 2] [--cols 6] [--width 320] [--duration <s>]");
  }
  const interval = Math.max(0.25, Number(flag("--interval") ?? "2"));
  const cols = Math.max(1, Number(flag("--cols") ?? "6"));
  const width = Math.max(80, Number(flag("--width") ?? "320"));
  const duration = Number(flag("--duration") ?? 0) || parseDurationSeconds(ffmpeg, video) || 30;
  const count = Math.max(1, Math.ceil(duration / interval));
  const rows = Math.max(1, Math.ceil(count / cols));

  mkdirSync(dirname(resolve(outPng)), { recursive: true });
  execFileSync(
    ffmpeg,
    [
      "-v",
      "error",
      "-y",
      "-i",
      video,
      "-vf",
      `fps=1/${interval},scale=${width}:-1,tile=${cols}x${rows}:padding=4:color=0x2a2a28`,
      "-frames:v",
      "1",
      "-fps_mode",
      "vfr",
      outPng,
    ],
    { stdio: "inherit" }
  );
  console.log(`contact: ${outPng} (${cols}x${rows}, every ${interval}s)`);
} else if (subcommand === "handoffs") {
  const [, video, outPng] = positional;
  const cutsRaw = flag("--cuts");
  if (!video || !outPng || !cutsRaw) {
    throw new Error("Usage: npx tsx scripts/sheets.ts handoffs <video> <out.png> --cuts 4.0,6.0,... [--delta 0.1] [--fps 60] [--cols 4] [--width 480]");
  }
  const delta = Number(flag("--delta") ?? "0.1");
  const fps = Number(flag("--fps") ?? "60");
  const cols = Math.max(1, Number(flag("--cols") ?? "4"));
  const width = Math.max(120, Number(flag("--width") ?? "480"));
  const cuts = cutsRaw
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => !Number.isNaN(v));

  const frameSet = new Set<number>();
  const orderedFrames: number[] = [];
  for (const cut of cuts) {
    for (const sample of [Math.max(0, Math.round((cut - delta) * fps)), Math.max(0, Math.round((cut + delta) * fps))]) {
      if (!frameSet.has(sample)) {
        frameSet.add(sample);
        orderedFrames.push(sample);
      }
    }
  }
  const rows = Math.max(1, Math.ceil(orderedFrames.length / cols));
  const expr = orderedFrames.map((n) => `eq(n\\,${n})`).join("+");

  mkdirSync(dirname(resolve(outPng)), { recursive: true });
  execFileSync(
    ffmpeg,
    [
      "-v",
      "error",
      "-y",
      "-i",
      video,
      "-vf",
      `select='${expr}',scale=${width}:-1,tile=${cols}x${rows}:padding=4:color=0x2a2a28`,
      "-frames:v",
      "1",
      "-fps_mode",
      "vfr",
      outPng,
    ],
    { stdio: "inherit" }
  );
  console.log(`handoffs: ${outPng} (${orderedFrames.length} frames across ${cuts.length} cuts, ${cols}x${rows})`);
} else if (subcommand === "grid") {
  const [, outPng, ...images] = positional;
  if (!outPng || images.length === 0) {
    throw new Error("Usage: npx tsx scripts/sheets.ts grid <out.png> <img1.png> <img2.png> ... [--cols 2] [--cell 960x540]");
  }
  const cols = Math.max(1, Number(flag("--cols") ?? "2"));
  const [cellW, cellH] = (flag("--cell") ?? "960x540").split("x").map(Number);
  const rows = Math.max(1, Math.ceil(images.length / cols));

  const inputs = images.flatMap((img) => ["-i", img]);
  const scaled = images.map((_, i) => `[${i}:v]scale=${cellW}:${cellH}:force_original_aspect_ratio=decrease,pad=${cellW}:${cellH}:(ow-iw)/2:(oh-ih)/2:color=0x171715[s${i}]`);
  const layouts = images.map((_, i) => `${(i % cols) * cellW}_${Math.floor(i / cols) * cellH}`).join("|");
  const filter = `${scaled.join(";")};${images.map((_, i) => `[s${i}]`).join("")}xstack=inputs=${images.length}:layout=${layouts}`;

  mkdirSync(dirname(resolve(outPng)), { recursive: true });
  execFileSync(ffmpeg, ["-v", "error", "-y", ...inputs, "-filter_complex", filter, "-frames:v", "1", outPng], {
    stdio: "inherit",
  });
  console.log(`grid: ${outPng} (${images.length} images, ${cols}x${rows})`);
} else {
  throw new Error("Usage: npx tsx scripts/sheets.ts <contact|handoffs|grid> ...");
}
