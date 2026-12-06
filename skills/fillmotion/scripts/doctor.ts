import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { getFfmpegCapabilities, recommendProfile, resolveFfmpeg, type FfmpegCapabilities, type HardwareProfile } from "./_ffmpeg.ts";

export type DoctorReport = {
  platform: string;
  arch: string;
  nodeVersion: string;
  pythonVersion: string | null;
  uvAvailable: boolean;
  numpyAvailable: boolean;
  remotionLocal: boolean;
  ffmpeg: FfmpegCapabilities | { error: string };
  profile: HardwareProfile;
  ready: boolean;
  warnings: string[];
};

function commandOut(cmd: string, args: string[]): string | null {
  try {
    return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

export function collectDoctorReport(cwd = process.cwd()): DoctorReport {
  const warnings: string[] = [];
  const profile = recommendProfile();

  const pythonVersion = commandOut("python3", ["--version"]);
  const uvAvailable = commandOut("uv", ["--version"]) !== null;
  const numpyAvailable = commandOut("python3", ["-c", "import numpy; print(numpy.__version__)"]) !== null;
  const remotionLocal = existsSync(join(cwd, "node_modules/.bin/remotion")) || existsSync(join(cwd, "videos/node_modules/.bin/remotion"));

  let ffmpeg: FfmpegCapabilities | { error: string };
  try {
    const bin = resolveFfmpeg();
    ffmpeg = getFfmpegCapabilities(bin);
    if (!ffmpeg.tmix || !ffmpeg.tile || !ffmpeg.select) {
      warnings.push("FFmpeg binary lacks one or more required filters (tmix, tile, select).");
    }
    if (!ffmpeg.loudnorm || !ffmpeg.sidechaincompress) {
      warnings.push("FFmpeg lacks loudnorm or sidechaincompress; mix.py voiceover mastering may be limited.");
    }
  } catch (err) {
    ffmpeg = { error: err instanceof Error ? err.message : String(err) };
    warnings.push(ffmpeg.error);
  }

  if (!numpyAvailable && !uvAvailable) {
    warnings.push("Neither python3 numpy nor uv is available for beats.py, audio-edit.py, and verify.py.");
  }

  if (profile.stagedRecommended) {
    warnings.push(
      `Detected ${profile.cpus} CPU cores: use --subframes ${profile.subframes} --vp9-preset ${profile.vp9Preset} (or staged --only master / mp4,extras / webm) to avoid long cloud timeouts.`
    );
  }

  const ready = !("error" in ffmpeg) && ffmpeg.tmix && ffmpeg.tile && ffmpeg.select && (numpyAvailable || uvAvailable);

  return {
    platform: `${os.platform()} ${os.release()}`,
    arch: os.arch(),
    nodeVersion: process.version,
    pythonVersion,
    uvAvailable,
    numpyAvailable,
    remotionLocal,
    ffmpeg,
    profile,
    ready,
    warnings,
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const jsonMode = process.argv.includes("--json");
  const report = collectDoctorReport(process.cwd());
  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log("Fillmotion v2.0 Doctor");
    console.log(`  Host:       ${report.platform} (${report.arch})`);
    console.log(`  Hardware:   ${report.profile.cpus} CPU cores · ${report.profile.totalMemGb} GB RAM (${report.profile.freeMemGb} GB free)`);
    console.log(`  Node.js:    ${report.nodeVersion}`);
    console.log(`  Python/uv:  ${report.pythonVersion ?? "missing"} · numpy=${report.numpyAvailable} · uv=${report.uvAvailable}`);
    if ("error" in report.ffmpeg) {
      console.log(`  FFmpeg:     ERROR (${report.ffmpeg.error})`);
    } else {
      console.log(
        `  FFmpeg:     ${report.ffmpeg.bin} [tmix=${report.ffmpeg.tmix} tile=${report.ffmpeg.tile} loudnorm=${report.ffmpeg.loudnorm} sidechain=${report.ffmpeg.sidechaincompress} fps_mode=${report.ffmpeg.fpsModeVfr}]`
      );
    }
    console.log(
      `  Profile:    --subframes ${report.profile.subframes} --concurrency ${report.profile.concurrency} --vp9-preset ${report.profile.vp9Preset} (staged=${report.profile.stagedRecommended})`
    );
    if (report.warnings.length > 0) {
      console.log("  Notes:");
      for (const w of report.warnings) console.log(`    - ${w}`);
    }
    console.log(`  Status:     ${report.ready ? "READY" : "NEEDS ATTENTION"}`);
  }
}
