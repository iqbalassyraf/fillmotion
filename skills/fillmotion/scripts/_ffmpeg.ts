import { execFileSync } from "node:child_process";
import os from "node:os";

export type Vp9Preset = "quality" | "balanced" | "fast";

export type FfmpegCapabilities = {
  bin: string;
  tmix: boolean;
  tile: boolean;
  select: boolean;
  loudnorm: boolean;
  sidechaincompress: boolean;
  fpsModeVfr: boolean;
};

export type HardwareProfile = {
  cpus: number;
  totalMemGb: number;
  freeMemGb: number;
  subframes: 1 | 2 | 4;
  concurrency: number;
  vp9Preset: Vp9Preset;
  stagedRecommended: boolean;
};

/**
 * Resolve a full ffmpeg binary with tmix/tile/select/loudnorm support.
 * Priority: $FFMPEG_BIN -> system ffmpeg -> python3 imageio-ffmpeg -> uv run imageio-ffmpeg.
 */
export function resolveFfmpeg(): string {
  if (process.env.FFMPEG_BIN) return process.env.FFMPEG_BIN;

  try {
    const filters = execFileSync("ffmpeg", ["-hide_banner", "-filters"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    if (filters.includes("tmix") && filters.includes("tile") && filters.includes("select")) {
      return "ffmpeg";
    }
  } catch {
    // Fall through to python3 / uv fallback
  }

  try {
    const pyBin = execFileSync("python3", ["-c", "import imageio_ffmpeg as i; print(i.get_ffmpeg_exe())"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (pyBin) return pyBin;
  } catch {
    // Fall through to uv fallback
  }

  try {
    const uvBin = execFileSync(
      "uv",
      ["run", "--quiet", "--with", "imageio-ffmpeg", "python3", "-c", "import imageio_ffmpeg as i; print(i.get_ffmpeg_exe())"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    if (uvBin) return uvBin;
  } catch {
    // Throw descriptive error below
  }

  throw new Error(
    "No full ffmpeg binary found. Install ffmpeg (with tmix, tile, select, loudnorm) on PATH, install imageio-ffmpeg in python3, or install uv."
  );
}

export function getFfmpegCapabilities(bin: string): FfmpegCapabilities {
  let filters = "";
  let help = "";
  try {
    filters = execFileSync(bin, ["-hide_banner", "-filters"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    filters = "";
  }
  try {
    help = execFileSync(bin, ["-hide_banner", "-h", "long"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    help = "";
  }
  return {
    bin,
    tmix: /\btmix\b/.test(filters),
    tile: /\btile\b/.test(filters),
    select: /\bselect\b/.test(filters),
    loudnorm: /\bloudnorm\b/.test(filters),
    sidechaincompress: /\bsidechaincompress\b/.test(filters),
    fpsModeVfr: help.includes("-fps_mode"),
  };
}

export function recommendProfile(overrides?: {
  subframes?: string;
  concurrency?: string;
  vp9Preset?: string;
}): HardwareProfile {
  const cpus = Math.max(1, os.cpus().length);
  const totalMemGb = Number((os.totalmem() / 1e9).toFixed(1));
  const freeMemGb = Number((os.freemem() / 1e9).toFixed(1));

  const envSub = overrides?.subframes ?? process.env.FILLMOTION_DEFAULT_SUBFRAMES ?? "auto";
  const envConc = overrides?.concurrency ?? process.env.FILLMOTION_DEFAULT_CONCURRENCY ?? "auto";
  const envVp9 = overrides?.vp9Preset ?? process.env.FILLMOTION_VP9_PRESET ?? "auto";

  let subframes: 1 | 2 | 4;
  if (envSub === "1" || envSub === "2" || envSub === "4") {
    subframes = Number(envSub) as 1 | 2 | 4;
  } else if (cpus >= 8 && totalMemGb >= 12) {
    subframes = 4;
  } else if (cpus >= 4) {
    subframes = 2;
  } else {
    subframes = 1;
  }

  let concurrency: number;
  if (envConc !== "auto" && !Number.isNaN(Number(envConc)) && Number(envConc) >= 1) {
    concurrency = Math.round(Number(envConc));
  } else {
    concurrency = Math.min(8, Math.max(2, cpus >= 8 ? 6 : cpus >= 4 ? 4 : cpus));
  }

  let vp9Preset: Vp9Preset;
  if (envVp9 === "quality" || envVp9 === "balanced" || envVp9 === "fast") {
    vp9Preset = envVp9;
  } else {
    vp9Preset = cpus <= 3 ? "fast" : "balanced";
  }

  return {
    cpus,
    totalMemGb,
    freeMemGb,
    subframes,
    concurrency,
    vp9Preset,
    stagedRecommended: cpus <= 3,
  };
}
