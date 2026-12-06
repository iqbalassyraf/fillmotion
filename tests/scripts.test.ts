import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

import { scaffoldProject } from "../skills/fillmotion/scripts/scaffold.ts";
import {
  computeWpm,
  formatSrtTime,
  generateBeatsMarkdown,
  generateSrt,
  generateVoMarkdown,
  type VoSpec,
} from "../skills/fillmotion/scripts/vo.ts";

const ROOT = resolve(process.cwd());

test("doctor.ts --json reports CPU, node, ffmpeg filters, and adaptive hardware profile", () => {
  const out = execFileSync("./node_modules/.bin/tsx", ["skills/fillmotion/scripts/doctor.ts", "--json"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  assert.ok(report.profile.cpus >= 1);
  assert.ok([1, 2, 4].includes(report.profile.subframes));
  assert.ok(["quality", "balanced", "fast"].includes(report.profile.vp9Preset));
  assert.ok(report.ffmpeg && !("error" in report.ffmpeg), `Expected resolved ffmpeg, got: ${JSON.stringify(report.ffmpeg)}`);
  assert.equal(report.ffmpeg.tmix, true);
  assert.equal(report.ffmpeg.tile, true);
});

test("vo.ts generates valid beat sheets, flags fast WPM, and formats SRT timestamps", () => {
  assert.equal(formatSrtTime(0), "00:00:00,000");
  assert.equal(formatSrtTime(65.125), "00:01:05,125");
  assert.deepEqual(computeWpm("one two three four five", 2.0), { words: 5, wpm: 150 });

  const spec: VoSpec = {
    title: "Demo Film",
    bpm: 120,
    durationSec: 6.0,
    fps: 60,
    pronunciations: [{ term: "Discro", spoken: "DIS-kroh" }],
    rows: [
      {
        bar: "1",
        timeSec: "0.0–2.0",
        act: "Opening",
        action: "Logo draws on",
        copyTelemetry: "ARCHTIFICIAL",
        vo: "Meet our pipeline.",
      },
      {
        bar: "2",
        timeSec: "2.0–4.0",
        act: "Dense Beat",
        action: "Too many words in two seconds",
        vo: "This single two second beat contains way too many spoken words on purpose to trigger warning",
      },
      {
        bar: "3",
        timeSec: "4.0–6.0",
        act: "Ending",
        action: "Hold lockup",
      },
    ],
  };

  const beatsMd = generateBeatsMarkdown(spec);
  assert.ok(beatsMd.includes("| 1 | 0.0–2.0 | 0 | Opening |"));
  assert.ok(beatsMd.includes("6.0 s (360 frames @ 60 fps, 3 bars)"));

  const voMd = generateVoMarkdown(spec, 160);
  assert.ok(voMd.includes("> [!WARNING]"));
  assert.ok(voMd.includes("Pronunciation Guide"));

  const srt = generateSrt(spec);
  assert.ok(srt.includes("00:00:00,000 --> 00:00:01,950"));
  assert.ok(srt.includes("Meet our pipeline."));
  assert.ok(!srt.includes("\n3\n"));
});

test("scaffold.ts initializes isolated Tailwind v4 videos workspace without modifying target source", () => {
  const tmpRepo = mkdtempSync(join(os.tmpdir(), "fillmotion-scaffold-"));
  try {
    mkdirSync(join(tmpRepo, "src"), { recursive: true });
    writeFileSync(
      join(tmpRepo, "package.json"),
      JSON.stringify({
        name: "sample-app",
        dependencies: { react: "^19.3.0", tailwindcss: "^4.1.0" },
      })
    );
    writeFileSync(
      join(tmpRepo, "tsconfig.json"),
      JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } })
    );

    const plan = scaffoldProject(tmpRepo);
    assert.equal(plan.tailwindMode, "v4");
    assert.equal(plan.reactVersion, "19.3.0");
    assert.equal(plan.aliasBase, "src");

    const videosPkg = JSON.parse(readFileSync(join(tmpRepo, "videos/package.json"), "utf8"));
    assert.equal(videosPkg.dependencies["@remotion/tailwind-v4"], "4.0.548");
    assert.ok(videosPkg.dependencies["@fontsource-variable/manrope"]);

    const styles = readFileSync(join(tmpRepo, "videos/src/styles.css"), "utf8");
    assert.ok(styles.includes('@import "tailwindcss";'));
    assert.ok(styles.includes('@source "../src";'));
    assert.ok(styles.includes("animation: none !important;"));

    assert.ok(existsSync(join(tmpRepo, "videos/.fillmotion-state.json")));
    assert.ok(existsSync(join(tmpRepo, "videos/src/kit/stage.tsx")));
    assert.ok(existsSync(join(tmpRepo, "videos/scripts/mix.py")));
    assert.ok(existsSync(join(tmpRepo, "videos/scripts/sheets.ts")));
  } finally {
    rmSync(tmpRepo, { recursive: true, force: true });
  }
});
