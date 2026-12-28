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
  browser = await chromium.launch({ headless: true });

  // Desktop 1440x900
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await dCtx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("http://127.0.0.1:3001/", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(outDir, "new-home-slide-1.png") });

  await page.getByRole("button", { name: "Next slide" }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(outDir, "new-home-slide-2.png") });

  await page.getByRole("button", { name: "Next slide" }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(outDir, "new-home-slide-3.png") });

  await page.getByRole("button", { name: "Next slide" }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(outDir, "new-home-slide-4.png") });

  // Scroll through Our Passion -> Explore Our Menu -> Freshly Roasted + Brown Footer
  await page.evaluate(() => window.scrollTo(0, 920));
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(outDir, "new-home-passion.png") });

  await page.evaluate(() => window.scrollTo(0, 1620));
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(outDir, "new-home-menu-circles.png") });

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(outDir, "new-home-beans-footer.png") });

  const dOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  const footerExact = (await page.locator("footer").innerText()).trim() === "© Surprise. All rights reserved.";
  const brokenImgs = await page.evaluate(() =>
    Array.from(document.querySelectorAll("img"))
      .filter((i) => !i.complete || i.naturalWidth === 0)
      .map((i) => i.getAttribute("src"))
  );
  await dCtx.close();

  // Phone 390x844
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mPage = await mCtx.newPage();
  await mPage.goto("http://127.0.0.1:3001/", { waitUntil: "networkidle" });
  await mPage.waitForTimeout(700);
  await mPage.screenshot({ path: path.join(outDir, "new-home-mobile.png") });
  const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await mCtx.close();

  console.log(JSON.stringify({ dOverflow, mOverflow, footerExact, brokenImgs, errors }, null, 2));
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
