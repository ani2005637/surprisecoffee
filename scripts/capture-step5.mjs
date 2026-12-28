import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

const outDir = "C:\\Users\\HP\\.gemini\\antigravity\\brain\\0088b496-dccb-4249-a4a1-8755b9d7949f";
mkdirSync(outDir, { recursive: true });

const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], {
  shell: true,
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 2500));

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();

  await page.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outDir, "experience-step5-01.png") });

  await page.evaluate(() => window.scrollTo(0, 720 * 1.35));
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outDir, "experience-step5-02.png") });

  await page.evaluate(() => window.scrollTo(0, 720 * 2.55));
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outDir, "experience-step5-03.png") });

  const navLinks = await page.evaluate(() =>
    Array.from(document.querySelectorAll("header nav a")).map((a) => a.textContent?.trim())
  );
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  console.log("STEP5_CHECK", { navLinks, overflow });
  await ctx.close();
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
