import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const VIDEO_DIR = path.resolve("public/video");
const CLIPS = [
  "cafe-barista-1.mp4",
  "cafe-barista-2.mp4",
  "cafe-barista-3.mp4",
  "cafe-barista-4.mp4",
];
const OUTPUT = path.join(VIDEO_DIR, "barista-story.mp4");
const FADE_SEC = 0.5;

function findBin(name) {
  try {
    const out = execFileSync("where.exe", [name], { encoding: "utf8" })
      .trim()
      .split(/\r?\n/)[0];
    if (out && existsSync(out)) return out;
  } catch {
    // fallback below
  }
  return name;
}

const missing = CLIPS.filter((f) => !existsSync(path.join(VIDEO_DIR, f)));
if (missing.length > 0) {
  console.error("Missing required clips in public/video/:", missing.join(", "));
  process.exit(1);
}

const ffmpeg = findBin("ffmpeg");
const ffprobe = findBin("ffprobe");

const durations = CLIPS.map((file) => {
  const full = path.join(VIDEO_DIR, file);
  const raw = execFileSync(
    ffprobe,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      full,
    ],
    { encoding: "utf8" }
  ).trim();
  const d = Number.parseFloat(raw);
  if (!Number.isFinite(d) || d <= FADE_SEC) {
    throw new Error(`Invalid duration (${raw}) for ${file}`);
  }
  return d;
});

console.log("Clip durations (s):", durations.map((d) => d.toFixed(2)).join(", "));

// Calculate cumulative xfade offsets (0.5 s crossfade between each pair)
const off1 = durations[0] - FADE_SEC;
const off2 = off1 + durations[1] - FADE_SEC;
const off3 = off2 + durations[2] - FADE_SEC;

const filter = [
  "[0:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[v0]",
  "[1:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[v1]",
  "[2:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[v2]",
  "[3:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[v3]",
  `[v0][v1]xfade=transition=fade:duration=${FADE_SEC}:offset=${off1.toFixed(3)}[vx1]`,
  `[vx1][v2]xfade=transition=fade:duration=${FADE_SEC}:offset=${off2.toFixed(3)}[vx2]`,
  `[vx2][v3]xfade=transition=fade:duration=${FADE_SEC}:offset=${off3.toFixed(3)}[vout]`,
].join(";");

const args = [
  "-y",
  ...CLIPS.flatMap((f) => ["-i", path.join(VIDEO_DIR, f)]),
  "-filter_complex",
  filter,
  "-map",
  "[vout]",
  "-an",
  "-c:v",
  "libx264",
  "-preset",
  "medium",
  "-crf",
  "23",
  "-movflags",
  "+faststart",
  "-pix_fmt",
  "yuv420p",
  OUTPUT,
];

execFileSync(ffmpeg, args, { stdio: "inherit" });
const totalExpected = durations.reduce((a, b) => a + b, 0) - FADE_SEC * 3;
console.log(`Joined successfully -> ${OUTPUT} (~${totalExpected.toFixed(2)} s)`);
