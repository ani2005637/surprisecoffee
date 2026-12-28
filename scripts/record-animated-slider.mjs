import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";
import { mkdirSync, readdirSync, copyFileSync } from "node:fs";
import path from "node:path";

const outDir = "C:\\Users\\HP\\.gemini\\antigravity\\brain\\0088b496-dccb-4249-a4a1-8755b9d7949f";
const recDir = path.resolve("test-results", "slider-recording");
mkdirSync(recDir, { recursive: true });

const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], {
  shell: true,
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 2500));

let b;
try {
  b = await chromium.launch({ headless: true });

  // 1. Desktop 1440x900 screen recording watching all 4 slides animate naturally (5s each!)
  const ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: recDir, size: { width: 1440, height: 900 } },
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));

  await p.goto("http://127.0.0.1:3001/", { waitUntil: "networkidle" });
  // Slide 1: floating beans + push-in
  await p.waitForTimeout(2600);
  await p.screenshot({ path: path.join(outDir, "anim-slide-1-laptop.png") });
  await p.waitForTimeout(3000); // auto-transitions to Slide 2 at ~5s!

  // Slide 2: rising steam above filter + push-in
  await p.waitForTimeout(2400);
  await p.screenshot({ path: path.join(outDir, "anim-slide-2-laptop.png") });
  await p.waitForTimeout(3000); // auto-transitions to Slide 3!

  // Slide 3: rising steam above glass + milk close-up push-in
  await p.waitForTimeout(2400);
  await p.screenshot({ path: path.join(outDir, "anim-slide-3-laptop.png") });
  await p.waitForTimeout(3000); // auto-transitions to Slide 4!

  // Slide 4: rising steam above frothy cup + push-in
  await p.waitForTimeout(2400);
  await p.screenshot({ path: path.join(outDir, "anim-slide-4-laptop.png") });
  await p.waitForTimeout(1600);

  await ctx.close();

  // 2. Phone 390x844 face-crop check on all 4 slides
  const mCtx = await b.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mp = await mCtx.newPage();
  await mp.goto("http://127.0.0.1:3001/", { waitUntil: "networkidle" });
  await mp.waitForTimeout(1200);
  await mp.screenshot({ path: path.join(outDir, "anim-slide-1-phone.png") });
  await mp.getByRole("tab", { name: /Show slide 2/i }).click();
  await mp.waitForTimeout(1100);
  await mp.screenshot({ path: path.join(outDir, "anim-slide-2-phone.png") });
  await mp.getByRole("tab", { name: /Show slide 3/i }).click();
  await mp.waitForTimeout(1100);
  await mp.screenshot({ path: path.join(outDir, "anim-slide-3-phone.png") });
  await mp.getByRole("tab", { name: /Show slide 4/i }).click();
  await mp.waitForTimeout(1100);
  await mp.screenshot({ path: path.join(outDir, "anim-slide-4-phone.png") });
  const mOverflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await mCtx.close();

  // Save recording to artifacts folder
  const vids = readdirSync(recDir).filter((f) => f.endsWith(".webm"));
  let recSaved = false;
  if (vids.length > 0) {
    copyFileSync(
      path.join(recDir, vids[vids.length - 1]),
      path.join(outDir, "barista-hero-animated-slider.webm")
    );
    recSaved = true;
  }
  console.log(JSON.stringify({ recSaved, mOverflow, errors }, null, 2));
} finally {
  if (b) await b.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
