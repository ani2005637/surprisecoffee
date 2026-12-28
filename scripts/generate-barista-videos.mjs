import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-omni-1.2-flash";
const DURATION = "8s";
const RESOLUTION = "720p";
const ASPECT_RATIO = "16:9";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env.local");
const IMG_DIR = path.join(ROOT, "public", "img");
const VIDEO_DIR = path.join(ROOT, "public", "video");

const CLIPS = {
  1: {
    image: "cafe-barista-1.webp",
    output: "cafe-barista-1.mp4",
    prompt:
      "3D animated film, 8 seconds, camera still. The tiny barista admires the giant coffee bean, lifts it, drops it into the grinder, then claps happily. Same face, clothes and cafe. No text.",
  },
  2: {
    image: "cafe-barista-2.webp",
    output: "cafe-barista-2.mp4",
    prompt:
      "3D animated film, 8 seconds, camera still. The tiny barista leans in to smell the steam, smiles, then gently places the lid on the filter and pats it. Same face, clothes and cafe. No text.",
  },
  3: {
    image: "cafe-barista-3.webp",
    output: "cafe-barista-3.mp4",
    prompt:
      "3D animated film, 8 seconds, camera still. The tiny barista pours milk into the giant glass as it swirls, slowly tilts the jug upright, then smiles at the viewer. Same face, clothes and cafe. No text.",
  },
  4: {
    image: "cafe-barista-4.webp",
    output: "cafe-barista-4.mp4",
    prompt:
      "3D animated film, 8 seconds, camera still. The tiny barista holds the giant cup forward, offers it to the viewer and winks as steam rises. Same face, clothes and cafe. No text.",
  },
};

function readGeminiKeyFromEnvLocal() {
  if (!existsSync(ENV_PATH)) {
    throw new Error(
      "Missing .env.local. Create d:\\surprisecoffee1\\.env.local with GEMINI_API_KEY=<your-key>."
    );
  }
  const lines = readFileSync(ENV_PATH, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    if (key !== "GEMINI_API_KEY") continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1).trim();
    }
    if (!value) {
      throw new Error("GEMINI_API_KEY is present in .env.local but empty.");
    }
    return value;
  }
  throw new Error("GEMINI_API_KEY not found in .env.local.");
}

function findVideoBlock(interaction) {
  if (interaction?.output_video && (interaction.output_video.data || interaction.output_video.uri)) {
    return interaction.output_video;
  }
  const steps = Array.isArray(interaction?.steps) ? interaction.steps : [];
  for (const step of steps) {
    const content = Array.isArray(step?.content) ? step.content : [];
    for (const block of content) {
      if (block?.type === "video" && (block.data || block.uri)) {
        return block;
      }
    }
  }
  return null;
}

async function saveVideoBlock(block, outPath, apiKey) {
  if (block.data) {
    const buf = Buffer.from(block.data, "base64");
    writeFileSync(outPath, buf);
    return buf.length;
  }
  if (block.uri) {
    const res = await fetch(block.uri, {
      headers: { "x-goog-api-key": apiKey },
    });
    if (!res.ok) {
      throw new Error(`Failed downloading generated video (HTTP ${res.status}).`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(outPath, buf);
    return buf.length;
  }
  throw new Error("Video output block contained neither inline data nor a URI.");
}

async function generateClip(ai, apiKey, clipNum) {
  const spec = CLIPS[clipNum];
  const imgPath = path.join(IMG_DIR, spec.image);
  const outPath = path.join(VIDEO_DIR, spec.output);

  if (!existsSync(imgPath)) {
    throw new Error(`Missing source image: ${imgPath}`);
  }

  // Convert WebP source frame to high-quality JPEG bytes in memory for the API
  const jpegBuf = await sharp(imgPath).jpeg({ quality: 92 }).toBuffer();
  const imageB64 = jpegBuf.toString("base64");

  console.log(`\n[${clipNum}] Generating ${spec.output} with ${MODEL} (${DURATION}, ${RESOLUTION}, ${ASPECT_RATIO})...`);

  let interaction = await ai.interactions.create({
    model: MODEL,
    input: [
      {
        type: "image",
        data: imageB64,
        mime_type: "image/jpeg",
      },
      {
        type: "text",
        text: spec.prompt,
      },
    ],
    response_format: {
      type: "video",
      duration: DURATION,
      resolution: RESOLUTION,
      aspect_ratio: ASPECT_RATIO,
    },
  });

  // Poll if the interaction is processed asynchronously
  while (
    interaction?.status === "in_progress" ||
    interaction?.status === "queued"
  ) {
    console.log(`[${clipNum}] Status: ${interaction.status} — waiting 10 s...`);
    await new Promise((r) => setTimeout(r, 10000));
    interaction = await ai.interactions.get(interaction.id);
  }

  if (interaction?.status && interaction.status !== "completed" && interaction.status !== "succeeded") {
    const errText = interaction?.errors ? JSON.stringify(interaction.errors) : interaction.status;
    throw new Error(`Clip ${clipNum} did not complete: ${errText}`);
  }

  const videoBlock = findVideoBlock(interaction);
  if (!videoBlock) {
    throw new Error(`Clip ${clipNum} completed but returned no video block.`);
  }

  mkdirSync(VIDEO_DIR, { recursive: true });
  const bytes = await saveVideoBlock(videoBlock, outPath, apiKey);
  console.log(`[${clipNum}] Saved ${spec.output} (${(bytes / (1024 * 1024)).toFixed(2)} MB)`);
  if (interaction?.usage) {
    console.log(`[${clipNum}] Usage:`, JSON.stringify(interaction.usage));
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log("Usage: node scripts/generate-barista-videos.mjs <clipNumbers...>");
    console.log("Example (clip 1 only): node scripts/generate-barista-videos.mjs 1");
    console.log("Example (clips 2 to 4): node scripts/generate-barista-videos.mjs 2 3 4");
    console.log(`Model: ${MODEL} | Format: ${DURATION}, ${RESOLUTION}, ${ASPECT_RATIO}`);
    console.log("Estimated cost: ~$0.56 per 8 s 720p clip (~$2.24 for all 4).");
    process.exit(0);
  }

  const targets = args.map((a) => Number.parseInt(a, 10));
  for (const n of targets) {
    if (!CLIPS[n]) {
      throw new Error(`Invalid clip number "${n}". Allowed: 1, 2, 3, 4.`);
    }
  }

  const apiKey = readGeminiKeyFromEnvLocal();
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });

  for (const n of targets) {
    await generateClip(ai, apiKey, n);
  }
}

main().catch((err) => {
  console.error("ERROR:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
