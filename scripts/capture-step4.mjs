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

  await page.goto("http://127.0.0.1:3001/special-blends", { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, "special-blends-step4.png") });

  await page.goto("http://127.0.0.1:3001/product/olive-backed-sunbird", { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, "sunbird-product-step4.png") });

  await page.goto("http://127.0.0.1:3001/product/flame-baked-woodpecker", { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, "woodpecker-product-step4.png") });

  const ok = await page.evaluate(() => document.body.innerText.includes("Flavor: Chocolate Nuts, Earthy"));
  console.log("STEP4_CHECK", { woodpeckerDescExact: ok });
  await ctx.close();
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
