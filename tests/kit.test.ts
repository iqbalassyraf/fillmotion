import assert from "node:assert/strict";
import test from "node:test";

import { camera, project, worldTransform } from "../skills/fillmotion/templates/kit/camera.ts";
import { pathAt } from "../skills/fillmotion/templates/kit/cursor-path.ts";
import { clickProgress, cursorAt } from "../skills/fillmotion/templates/kit/cursor.tsx";
import { cubicBezier, EASE_ARCH, EASE_GLIDE, EASE_LAND } from "../skills/fillmotion/templates/kit/easing.ts";
import { at, beatLength, clamp01, progress, type Grid } from "../skills/fillmotion/templates/kit/grid.ts";
import { center, move, swapIn } from "../skills/fillmotion/templates/kit/move.ts";
import { critical, step, track } from "../skills/fillmotion/templates/kit/spring.ts";
import { getStage, STAGE_PRESETS } from "../skills/fillmotion/templates/kit/stage.tsx";
import { countUp, stepKey } from "../skills/fillmotion/templates/kit/telemetry.tsx";

const GRID: Grid = { bpm: 120, firstBeat: 0, pickupBeats: 0, beatsPerBar: 4 };

test("grid timing and progress helpers compute exact beat offsets", () => {
  assert.equal(beatLength(GRID), 0.5);
  assert.equal(at(GRID, 1, 1), 0);
  assert.equal(at(GRID, 2, 1), 2.0);
  assert.equal(at(GRID, 3, 2, 0.5), 4.75);
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.5), 1);
  assert.equal(progress(1.5, 1.0, 2.0), 0.25);
  assert.equal(progress(1.0, 1.0, 0), 1);
});

test("easing solvers preserve endpoints and monotonic ease-out curve", () => {
  for (const fn of [EASE_ARCH, EASE_LAND, EASE_GLIDE, cubicBezier(0.4, 0, 0.2, 1)]) {
    assert.equal(fn(0), 0);
    assert.equal(fn(1), 1);
    assert.ok(fn(0.25) > 0 && fn(0.25) < fn(0.75));
  }
});

test("spring step, retargeting track, and critical damping behave deterministically", () => {
  const cfg = critical(12);
  assert.equal(step(0, cfg), 0);
  assert.equal(step(-1, cfg), 0);
  const mid = step(0.15, cfg);
  assert.ok(mid > 0.4 && mid < 1.0);
  assert.ok(Math.abs(step(2.0, cfg) - 1.0) < 1e-4);

  const v = track(1.2, [[0, 10], [0.5, 50], [1.0, 20]], cfg);
  assert.ok(v < 40 && v >= 20);
});

test("magic move and camera transform handle multi-aspect stage sizes", () => {
  const rect = move(10, 0, { x: 0, y: 0, w: 100, h: 50 }, { x: 200, y: 100, w: 400, h: 150 });
  assert.ok(Math.abs(rect.x - 200) < 0.01);
  assert.deepEqual(center({ x: 100, y: 200, w: 40, h: 60 }), { x: 120, y: 230 });

  assert.equal(swapIn(0.9, 1.0, 3.0).visible, false);
  assert.equal(swapIn(1.5, 1.0, 3.0).opacity, 1);
  assert.equal(swapIn(3.1, 1.0, 3.0).visible, false);

  const cam = camera(10, [[0, 100, 200, 1], [1.0, 300, 400, 2]]);
  assert.ok(Math.abs(cam.x - 300) < 0.1);
  assert.ok(Math.abs(cam.zoom - 2) < 0.001);

  const p16 = project({ x: 300, y: 400, zoom: 2 }, 300, 400, STAGE_PRESETS["16:9"]);
  assert.deepEqual(p16, { x: 960, y: 540 });

  const p916 = project({ x: 300, y: 400, zoom: 2 }, 300, 400, getStage("9:16"));
  assert.deepEqual(p916, { x: 540, y: 960 });
  assert.ok(worldTransform(cam, getStage("1:1")).includes("translate(540px, 540px)"));
});

test("cursor glide, clickProgress, and Hermite cursor paths arrive on cue", () => {
  const keys = [
    { t: 0, x: 100, y: 100 },
    { t: 2.0, x: 900, y: 500, click: true },
  ];
  const before = cursorAt(1.8, keys);
  assert.ok(before.x > 100 && before.x < 900);
  const arrived = cursorAt(2.08, keys);
  assert.equal(arrived.x, 900);
  assert.equal(arrived.y, 500);
  assert.ok(arrived.squash < 0.9);
  assert.ok(Math.abs(clickProgress(2.08, 2.0, 0.16) - 1) < 1e-6);
  assert.equal(clickProgress(2.2, 2.0, 0.16), 0);

  const stops = [
    { t: 0, x: 0, y: 0 },
    { t: 1, x: 100, y: 200 },
    { t: 2, x: 300, y: 100 },
  ];
  const p = pathAt(stops, 1.0, [1.0]);
  assert.deepEqual(p, { x: 100, y: 200 });
});

test("stage presets and telemetry primitives are strictly pure functions of time", () => {
  assert.equal(STAGE_PRESETS["9:16"].safeY, 220);
  assert.equal(countUp(0.5, 1.0, 2.0, 0, 1000), 0);
  assert.equal(countUp(3.5, 1.0, 2.0, 0, 1000), 1000);
  const val = countUp(2.0, 1.0, 2.0, 0, 1000);
  assert.ok(val > 500 && val < 1000);

  const stages = [
    { at: 0, value: "idle" },
    { at: 1.5, value: "scan" },
    { at: 3.0, value: "done" },
  ];
  assert.equal(stepKey(1.0, stages), "idle");
  assert.equal(stepKey(1.5, stages), "scan");
  assert.equal(stepKey(4.0, stages), "done");
});
