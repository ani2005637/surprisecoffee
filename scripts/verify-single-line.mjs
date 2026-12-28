import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const outDir = "C:\\Users\\HP\\.gemini\\antigravity\\brain\\0088b496-dccb-4249-a4a1-8755b9d7949f";

const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], {
  shell: true,
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 2500));

let browser;
try {
  browser = await chromium.launch({ headless: true });

  // Laptop 1440x900
  const lCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const lPage = await lCtx.newPage();
  await lPage.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  const lSecs = lPage.locator("main section");
  await lSecs.nth((await lSecs.count()) - 1).scrollIntoViewIfNeeded();
  await lPage.waitForTimeout(350);
  const lapPath = path.join(outDir, "single-line-experience-laptop.png");
  await lPage.screenshot({ path: lapPath });
  await lCtx.close();

  // Phone 390x844
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mPage = await mCtx.newPage();
  await mPage.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  const mSecs = mPage.locator("main section");
  await mSecs.nth((await mSecs.count()) - 1).scrollIntoViewIfNeeded();
  await mPage.waitForTimeout(350);
  const mobPath = path.join(outDir, "single-line-experience-phone.png");
  await mPage.screenshot({ path: mobPath });
  await mCtx.close();

  // Scan pixel rows x=100 from y=55..170 to confirm ONLY ONE line under header!
  for (const [label, file, startY] of [["laptop", lapPath, 60], ["phone", mobPath, 55]]) {
    const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
    const hits = [];
    for (let y = startY; y < 170; y++) {
      const i = (y * info.width + 100) * info.channels;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r < 244 || g < 237 || b < 225) hits.push([y, r, g, b]);
    }
    console.log(label, "rows:", JSON.stringify(hits));
  }
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
