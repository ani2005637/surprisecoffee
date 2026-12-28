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

  // Laptop 1440x900
  const lCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const lPage = await lCtx.newPage();

  await lPage.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  const lSecs = lPage.locator("div.border-t > section");
  const lCount = await lSecs.count();
  await lSecs.nth(lCount - 1).scrollIntoViewIfNeeded();
  await lPage.waitForTimeout(350);
  await lPage.screenshot({ path: path.join(outDir, "step06-tumbler-laptop.png") });

  const labels = await lPage.evaluate(() =>
    Array.from(document.querySelectorAll("div.border-t > section")).map((s) => ({
      num: s.querySelector("span")?.textContent?.trim(),
      title: s.querySelector("h2")?.textContent?.trim(),
    }))
  );

  await lPage.goto("http://127.0.0.1:3001/how-to-brew", { waitUntil: "networkidle" });
  await lPage.locator("ol > li").nth(2).scrollIntoViewIfNeeded();
  await lPage.waitForTimeout(350);
  await lPage.screenshot({ path: path.join(outDir, "how-to-brew-all4-laptop.png") });
  await lCtx.close();

  // Phone 390x844
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();

  await mPage.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  const mSecs = mPage.locator("div.border-t > section");
  await mSecs.nth((await mSecs.count()) - 1).scrollIntoViewIfNeeded();
  await mPage.waitForTimeout(350);
  await mPage.screenshot({ path: path.join(outDir, "step06-tumbler-phone.png") });

  await mPage.goto("http://127.0.0.1:3001/how-to-brew", { waitUntil: "networkidle" });
  await mPage.locator("ol > li").nth(3).scrollIntoViewIfNeeded();
  await mPage.waitForTimeout(350);
  await mPage.screenshot({ path: path.join(outDir, "how-to-brew-step4-phone.png") });

  const mOverflowExp = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await mCtx.close();

  console.log(JSON.stringify({ lCount, labels, mOverflowExp }, null, 2));
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
