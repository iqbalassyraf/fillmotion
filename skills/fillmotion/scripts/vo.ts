import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export type BeatEntry = {
  bar: string;
  timeSec?: string;
  startSec?: number;
  endSec?: number;
  frame60?: number;
  act: string;
  action: string;
  copyTelemetry?: string;
  vo?: string;
  speakerNote?: string;
};

export type VoSpec = {
  title: string;
  bpm: number;
  durationSec: number;
  fps: number;
  pronunciations?: Array<{ term: string; spoken: string }>;
  rows: BeatEntry[];
};

export function parseTimeRange(row: BeatEntry): { start: number; end: number } {
  if (typeof row.startSec === "number" && typeof row.endSec === "number") {
    return { start: row.startSec, end: row.endSec };
  }
  if (row.timeSec) {
    const cleaned = row.timeSec.replace(/[–—]/g, "-");
    const [a, b] = cleaned.split("-").map((s) => Number(s.trim()));
    if (!Number.isNaN(a) && !Number.isNaN(b) && b >= a) {
      return { start: a, end: b };
    }
  }
  const start = typeof row.frame60 === "number" ? row.frame60 / 60 : 0;
  return { start, end: start + 2 };
}

export function formatSrtTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const totalMs = Math.round(safe * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

export function formatMmSs(seconds: number): string {
  const safe = Math.max(0, seconds);
  const whole = Math.round(safe);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function computeWpm(text: string, durationSec: number): { words: number; wpm: number } {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  if (words === 0 || durationSec <= 0) return { words, wpm: 0 };
  return { words, wpm: Math.round((words / durationSec) * 60) };
}

export function generateBeatsMarkdown(spec: VoSpec): string {
  const beatLen = (60 / spec.bpm).toFixed(2);
  const barLen = ((60 / spec.bpm) * 4).toFixed(2);
  const totalFrames = Math.round(spec.durationSec * spec.fps);
  const totalBars = (spec.durationSec / ((60 / spec.bpm) * 4)).toFixed(1).replace(/\.0$/, "");

  const lines: string[] = [
    `# ${spec.title} — Beat Sheet`,
    "",
    `- **Tempo:** ${spec.bpm} BPM (4/4)`,
    `- **Length:** ${spec.durationSec.toFixed(1)} s (${totalFrames} frames @ ${spec.fps} fps, ${totalBars} bars)`,
    `- **Beat length:** ${beatLen} s · **Bar length:** ${barLen} s`,
    "",
    `| Bar | Time (s) | Frame @${spec.fps}fps | Act / Beat | On-Screen Action | Copy / Telemetry |`,
    "|---|---|---|---|---|---|",
  ];

  for (const row of spec.rows) {
    const { start, end } = parseTimeRange(row);
    const frame = row.frame60 ?? Math.round(start * spec.fps);
    const range = row.timeSec ?? `${start.toFixed(1)}–${end.toFixed(1)}`;
    lines.push(
      `| ${row.bar} | ${range} | ${frame} | ${row.act} | ${row.action} | ${row.copyTelemetry ?? "—"} |`
    );
  }
  lines.push("");
  return lines.join("\n");
}

export function generateVoMarkdown(spec: VoSpec, maxWpm = 160): string {
  const spokenRows = spec.rows.filter((r) => Boolean(r.vo?.trim()));
  let totalWords = 0;
  const warnings: string[] = [];

  const tableRows: string[] = [];
  for (const row of spec.rows) {
    const { start, end } = parseTimeRange(row);
    const dur = Math.max(0.1, end - start);
    const voText = (row.vo ?? "").trim();
    const { words, wpm } = computeWpm(voText, dur);
    totalWords += words;
    const warn = wpm > maxWpm ? ` **WARN: ${wpm} WPM > ${maxWpm}**` : "";
    if (wpm > maxWpm) {
      warnings.push(`${formatMmSs(start)}–${formatMmSs(end)} (${row.act}): ${words} words in ${dur.toFixed(1)}s = ${wpm} WPM`);
    }
    const pace = words > 0 ? `${words}w / ${dur.toFixed(1)}s (${wpm} WPM)${warn}` : `Pause (${dur.toFixed(1)}s)`;
    const cueText = voText ? `*"${voText}"*` : "*(silence / visual beat)*";
    tableRows.push(
      `| **${formatMmSs(start)} – ${formatMmSs(end)}** | ${row.act} | ${cueText} | ${row.speakerNote ?? pace} |`
    );
  }

  const avgWpm = spec.durationSec > 0 ? Math.round((totalWords / spec.durationSec) * 60) : 0;

  const lines: string[] = [
    `# ${spec.title} — Time-Coded Voiceover Script`,
    "",
    `- **Duration:** ${spec.durationSec.toFixed(1)} s (${spec.bpm} BPM, ${spec.fps} fps)`,
    `- **Word Budget:** ${totalWords} words total · ~${avgWpm} WPM average (target 130–145 WPM; ceiling ${maxWpm} WPM)`,
    "",
  ];

  if (warnings.length > 0) {
    lines.push("> [!WARNING]", "> Pacing limit exceeded on the following beats (trim words to keep breathing room):", ...warnings.map((w) => `> - ${w}`), "");
  }

  lines.push("| Time | Beat | Voiceover Line | Pace / Note |", "| :--- | :--- | :--- | :--- |", ...tableRows, "", "## Teleprompter Copy", "");
  for (const r of spokenRows) {
    lines.push(`> ${r.vo!.trim()}`, ">");
  }
  if (lines[lines.length - 1] === ">") lines.pop();

  if (spec.pronunciations && spec.pronunciations.length > 0) {
    lines.push("", "## Pronunciation Guide", "");
    for (const p of spec.pronunciations) {
      lines.push(`- **${p.term}** → *${p.spoken}*`);
    }
  }
  lines.push("");
  return lines.join("\n");
}

export function generateSrt(spec: VoSpec): string {
  const blocks: string[] = [];
  let idx = 1;
  for (const row of spec.rows) {
    const text = (row.vo ?? "").trim();
    if (!text) continue;
    const { start, end } = parseTimeRange(row);
    const safeEnd = Math.max(start + 0.5, end - 0.05);
    blocks.push(`${idx}\n${formatSrtTime(start)} --> ${formatSrtTime(safeEnd)}\n${text}\n`);
    idx += 1;
  }
  return blocks.join("\n");
}

async function loadSpec(inputPath?: string, fromCuesPath?: string, fps = 60): Promise<VoSpec> {
  if (inputPath) {
    const raw = JSON.parse(readFileSync(resolve(inputPath), "utf8"));
    if (Array.isArray(raw)) {
      const rows = raw as BeatEntry[];
      const last = rows.length ? parseTimeRange(rows[rows.length - 1]).end : 30;
      return { title: "Product Film", bpm: 120, durationSec: last, fps, rows };
    }
    return {
      title: raw.title ?? "Product Film",
      bpm: raw.bpm ?? 120,
      durationSec: raw.durationSec ?? raw.duration ?? 30,
      fps: raw.fps ?? fps,
      pronunciations: raw.pronunciations,
      rows: raw.rows ?? raw.beats ?? [],
    };
  }
  if (fromCuesPath) {
    const mod = await import(pathToFileURL(resolve(fromCuesPath)).href);
    const rows: BeatEntry[] = mod.BEATS ?? [];
    const bpm: number = mod.GRID?.bpm ?? 120;
    const durationSec: number = mod.DURATION ?? (rows.length ? parseTimeRange(rows[rows.length - 1]).end : 30);
    return {
      title: mod.FILM_TITLE ?? "Fillmotion Product Film",
      bpm,
      durationSec,
      fps,
      pronunciations: mod.PRONUNCIATIONS,
      rows,
    };
  }
  throw new Error("Pass either --input <vo-beats.json> or --from-cues <src/videos/<film>/cues.ts>");
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const args = process.argv.slice(2);
  const flag = (name: string) => {
    const idx = args.indexOf(name);
    return idx === -1 ? undefined : args[idx + 1];
  };
  const input = flag("--input");
  const fromCues = flag("--from-cues");
  const beatsOut = flag("--beats-out");
  const voOut = flag("--vo-out");
  const srtOut = flag("--srt-out");
  const maxWpm = Number(flag("--max-wpm") ?? "160");
  const fps = Number(flag("--fps") ?? "60");

  const spec = await loadSpec(input, fromCues, fps);
  if (beatsOut) {
    mkdirSync(dirname(resolve(beatsOut)), { recursive: true });
    writeFileSync(resolve(beatsOut), generateBeatsMarkdown(spec), "utf8");
    console.log(`beats: ${beatsOut} (${spec.rows.length} rows, ${spec.durationSec.toFixed(1)}s)`);
  }
  if (voOut) {
    mkdirSync(dirname(resolve(voOut)), { recursive: true });
    writeFileSync(resolve(voOut), generateVoMarkdown(spec, maxWpm), "utf8");
    console.log(`vo:    ${voOut}`);
  }
  if (srtOut) {
    mkdirSync(dirname(resolve(srtOut)), { recursive: true });
    writeFileSync(resolve(srtOut), generateSrt(spec), "utf8");
    console.log(`srt:   ${srtOut}`);
  }
  if (!beatsOut && !voOut && !srtOut) {
    console.log(generateVoMarkdown(spec, maxWpm));
  }
}
