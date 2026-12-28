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

  await page.goto("http://127.0.0.1:3001/how-to-brew", { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, "how-to-brew-top-3photos.png") });
  await page.evaluate(() => window.scrollTo(0, 620));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, "how-to-brew-bottom-3photos.png") });

  await page.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  const sections = page.locator("div.border-t > section");
  const count = await sections.count();
  await sections.nth(2).scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, "experience-step-03-powder.png") });
  await sections.nth(4).scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, "experience-step-05-decoction.png") });

  const labels = await page.evaluate(() =>
    Array.from(document.querySelectorAll("div.border-t > section")).map((s) => ({
      num: s.querySelector("span")?.textContent?.trim(),
      title: s.querySelector("h2")?.textContent?.trim(),
    }))
  );
  console.log("EXPERIENCE_STEPS", JSON.stringify({ count, labels }));
  await ctx.close();
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
