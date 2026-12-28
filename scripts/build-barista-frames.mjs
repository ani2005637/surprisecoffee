import { existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const FFMPEG = "C:\\KMPlayer\\ffmpeg.exe";
const clips = ["barista-1.mp4", "barista-2.mp4", "barista-3.mp4", "barista-4.mp4"];
const missing = clips.filter((c) => !existsSync(path.join("public", "video", c)));

if (missing.length > 0) {
  console.error("Missing required files in public/video/:", missing.join(", "));
  process.exit(1);
}

for (let i = 0; i < clips.length; i++) {
  const input = path.join("public", "video", clips[i]);
  const outDir = path.join("public", "frames", `barista-${i + 1}`);
  mkdirSync(outDir, { recursive: true });
  console.log(`Splitting ${clips[i]} -> ${outDir}`);
  execFileSync(
    FFMPEG,
    ["-y", "-i", input, "-vf", "fps=10,scale=1280:-2", "-c:v", "libwebp", "-q:v", "78", path.join(outDir, "%04d.webp")],
    { stdio: "inherit" }
  );
}

console.log("Done splitting all 4 barista clips into WebP frames.");
