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

  await page.goto("http://127.0.0.1:3001/product/surprise-filter-coffee", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);

  // Trigger Add to bag and capture mid-flight + green state
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(420);
  await page.screenshot({ path: path.join(outDir, "step6-flying.png") });
  await page.waitForTimeout(1150);
  const bagCount = await page.locator("#header-bag-button").innerText();
  const greenState = await page.getByRole("button", { name: /Added to bag/i }).isVisible();
  const miniCartVisible = await page.getByRole("link", { name: "View bag" }).isVisible();
  await page.screenshot({ path: path.join(outDir, "step6-added.png") });

  // Bag page: +, refresh, -, Order Summary ("Online ordering is coming soon.")
  await page.goto("http://127.0.0.1:3001/bag", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Increase quantity/i }).click();
  const plusOk = (await page.innerText("body")).includes("₹330");
  await page.reload({ waitUntil: "networkidle" });
  const reloadOk = (await page.innerText("body")).includes("₹330");
  await page.getByRole("button", { name: /Decrease quantity/i }).click();
  const minusOk = (await page.innerText("body")).includes("₹165");
  await page.getByRole("button", { name: "Order Summary" }).click();
  await page.waitForTimeout(250);
  const comingSoonOk = (await page.innerText("body")).includes("Online ordering is coming soon.");
  const summaryLinksCount = await page.locator("section[aria-live='polite'] a").count();
  await page.screenshot({ path: path.join(outDir, "step6-bag-summary.png") });

  console.log("STEP6_CHECK", { bagCount, greenState, miniCartVisible, plusOk, reloadOk, minusOk, comingSoonOk, summaryLinksCount });
  await ctx.close();
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
