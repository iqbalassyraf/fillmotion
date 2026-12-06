import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { recommendProfile, resolveFfmpeg, type Vp9Preset } from "./_ffmpeg.ts";

/**
 * Fillmotion v2.0 final render pipeline:
 * - Renders in native BT.709 (`--color-space bt709`) so dark blacks stay exact (#0a0a0a / #171715)
 * - Adapts --subframes (4|2|1), --concurrency, and --vp9-preset to host hardware (auto or explicit)
 * - Supports --silent, --skip-master, and --only stages so cloud VMs never hit command timeouts
 * - Uses FFmpeg v7-v9 `-fps_mode vfr` and full BT.709 color tags on MP4 and WebM
 *
 *   npx tsx scripts/render.ts <CompositionId> <file-name> --duration 52.0 [--poster 50.4]
 *     [--silent] [--format 16:9|9:16|1:1] [--subframes auto|4|2|1]
 *     [--concurrency auto|N] [--vp9-preset auto|quality|balanced|fast]
 *     [--skip-master] [--only all|master,blur,mp4,webm,extras,cleanup]
 */
const args = process.argv.slice(2);
const flag = (name: string) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};

const silent = args.includes("--silent");
const skipMaster = args.includes("--skip-master");
const onlyArg = flag("--only") ?? "all";
const onlySet = new Set(
  onlyArg
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
);
const wants = (stage: string) => onlyArg === "all" || onlySet.has(stage);

const [composition, name] = args.filter((a) => !a.startsWith("--"));
const duration = Number(flag("--duration"));
const posterSeconds = Number(flag("--poster") ?? duration / 2);
const formatArg = (flag("--format") ?? "16:9") as "16:9" | "9:16" | "1:1";

if (!composition || !name || !duration) {
  throw new Error(
    "Usage: npx tsx scripts/render.ts <CompositionId> <file-name> --duration <s> [--poster <s>] [--silent] [--format 16:9|9:16|1:1] [--subframes auto|4|2|1] [--concurrency auto|N] [--vp9-preset auto|quality|balanced|fast] [--skip-master] [--only all|master,blur,mp4,webm,extras,cleanup]"
  );
}

const profile = recommendProfile({
  subframes: flag("--subframes"),
  concurrency: flag("--concurrency"),
  vp9Preset: flag("--vp9-preset"),
});

const subframes = profile.subframes;
const concurrency = String(profile.concurrency);
const vp9Preset: Vp9Preset = profile.vp9Preset;

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, "..");
const out = join(root, "out", name);
mkdirSync(out, { recursive: true });

const run = (command: string, list: string[]) => execFileSync(command, list, { cwd: root, stdio: "inherit" });
const ffmpeg = resolveFfmpeg();
const localRemotion = join(root, "node_modules/.bin/remotion");
const remotionCmd = existsSync(localRemotion) ? localRemotion : "npx";
const remotionPrefix = existsSync(localRemotion) ? [] : ["remotion"];

const masterFps = 60 * subframes;
const master = join(out, `master-${masterFps}.mp4`);
const audio = join(out, "audio.wav");
const blurred = join(out, "blurred-60.mov");
const frames = Math.round(duration * 60);
const seamScale = formatArg === "9:16" ? "180:320" : formatArg === "1:1" ? "240:240" : "320:180";

console.log(
  `[fillmotion render] comp=${composition} out=${name} duration=${duration}s format=${formatArg} subframes=${subframes} (${masterFps}fps) concurrency=${concurrency} vp9=${vp9Preset} silent=${silent}`
);

// 1. Master render in native BT.709 yuv444p
const props: Record<string, unknown> = { fps: masterFps };
if (flag("--format")) props.format = formatArg;

if (!skipMaster && wants("master")) {
  run(remotionCmd, [
    ...remotionPrefix,
    "render",
    "src/index.ts",
    composition,
    master,
    "--props",
    JSON.stringify(props),
    "--codec",
    "h264",
    "--crf",
    "8",
    "--pixel-format",
    "yuv444p",
    "--color-space",
    "bt709",
    "--image-format",
    "png",
    "--muted",
    "--concurrency",
    concurrency,
    "--log",
    "error",
  ]);
}

// 2. Audio render once at 60 fps if not silent
if (!silent && !skipMaster && wants("master")) {
  run(remotionCmd, [...remotionPrefix, "render", "src/index.ts", composition, audio, "--codec", "wav", "--log", "error"]);
}

// 3. When subframes > 1, blend optical motion blur via tmix into ProRes 4444 (already native BT.709).
//    When subframes === 1, skip ProRes intermediate and encode directly from master-60.mp4.
if (subframes > 1 && (onlyArg === "all" || wants("master") || wants("blur"))) {
  const vf = `tmix=frames=${subframes}:weights='${Array(subframes).fill("1").join(" ")}',select='not(mod(n+1\\,${subframes}))',setpts=N/(60*TB),format=yuv444p10le`;
  run(ffmpeg, [
    "-v",
    "error",
    "-y",
    "-i",
    master,
    "-vf",
    vf,
    "-r",
    "60",
    "-c:v",
    "prores_ks",
    "-profile:v",
    "4444",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    "-colorspace",
    "bt709",
    "-color_range",
    "tv",
    blurred,
  ]);
}

const sourceInput = subframes > 1 ? blurred : master;

const h264 = [
  "-c:v",
  "libx264",
  "-preset",
  "slow",
  "-crf",
  "20",
  "-pix_fmt",
  "yuv420p",
  "-x264-params",
  "colorprim=bt709:transfer=bt709:colormatrix=bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
  "-colorspace",
  "bt709",
  "-color_range",
  "tv",
  "-movflags",
  "+faststart",
];

const vp9ArgsByPreset: Record<Vp9Preset, string[]> = {
  quality: ["-deadline", "good", "-cpu-used", "1", "-crf", "30"],
  balanced: ["-deadline", "good", "-cpu-used", "2", "-crf", "32"],
  fast: ["-deadline", "realtime", "-cpu-used", "5", "-tile-columns", "2", "-crf", "28"],
};

// 4. Deliverables
const mp4Name = `${name}-1080p60.mp4`;
const webmName = `${name}-1080p60.webm`;
const audioMp4Name = `${name}-1080p60-audio.mp4`;
const created: string[] = [];

if (wants("mp4")) {
  run(ffmpeg, ["-v", "error", "-y", "-i", sourceInput, ...h264, "-an", join(out, mp4Name)]);
  created.push(mp4Name);
  if (!silent) {
    run(ffmpeg, ["-v", "error", "-y", "-i", sourceInput, "-i", audio, ...h264, "-c:a", "aac", "-b:a", "256k", "-shortest", join(out, audioMp4Name)]);
    created.push(audioMp4Name);
  }
}

if (wants("webm")) {
  run(ffmpeg, [
    "-v",
    "error",
    "-y",
    "-i",
    sourceInput,
    "-c:v",
    "libvpx-vp9",
    ...vp9ArgsByPreset[vp9Preset],
    "-threads",
    String(Math.min(4, Math.max(2, profile.cpus))),
    "-b:v",
    "0",
    "-row-mt",
    "1",
    "-pix_fmt",
    "yuv420p",
    "-color_primaries",
    "bt709",
    "-color_trc",
    "bt709",
    "-colorspace",
    "bt709",
    "-color_range",
    "tv",
    "-an",
    join(out, webmName),
  ]);
  created.push(webmName);
}

if (wants("extras")) {
  run(ffmpeg, ["-v", "error", "-y", "-ss", String(posterSeconds), "-i", sourceInput, "-frames:v", "1", "-q:v", "2", join(out, "poster.jpg")]);
  created.push("poster.jpg");

  // 5. Loop seam: last 8 frames + first 8 frames tiled back to back.
  run(ffmpeg, [
    "-v",
    "error",
    "-y",
    "-stream_loop",
    "1",
    "-i",
    join(out, mp4Name),
    "-vf",
    `select='between(n\\,${frames - 8}\\,${frames + 7})',scale=${seamScale},tile=8x2`,
    "-frames:v",
    "1",
    "-fps_mode",
    "vfr",
    join(out, "loop-seam.png"),
  ]);
  created.push("loop-seam.png");
}

if (onlyArg === "all" || wants("cleanup")) {
  rmSync(master, { force: true });
  rmSync(blurred, { force: true });
}

for (const file of created) {
  console.log(`${file}: ${(statSync(join(out, file)).size / 1e6).toFixed(2)} MB`);
}
