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

const report = {};
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });

  const routes = [
    "/",
    "/about",
    "/filter-coffee",
    "/special-blends",
    "/experience",
    "/how-to-brew",
    "/product/surprise-filter-coffee",
    "/bag",
  ];

  // 1. Desktop 1440x900
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dPage = await dCtx.newPage();
  const dErrors = [];
  dPage.on("pageerror", (e) => dErrors.push(e.message));

  const contactStatus = (await dPage.goto("http://127.0.0.1:3001/contact"))?.status();
  report.contactStatus = contactStatus;

  report.desktopOverflow = {};
  report.brokenImages = [];
  for (const r of routes) {
    await dPage.goto(`http://127.0.0.1:3001${r}`, { waitUntil: "networkidle" });
    await dPage.waitForTimeout(250);
    report.desktopOverflow[r] = await dPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const bad = await dPage.evaluate(() =>
      Array.from(document.querySelectorAll("img"))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"))
    );
    if (bad.length) report.brokenImages.push({ route: r, bad });
  }

  // Menu check
  await dPage.goto("http://127.0.0.1:3001/", { waitUntil: "networkidle" });
  report.menuLinks = await dPage.evaluate(() =>
    Array.from(document.querySelectorAll("header nav a")).map((a) => a.textContent?.trim())
  );
  report.footerExact = (await dPage.locator("footer").innerText()).trim() === "© Surprise. All rights reserved.";

  // Filter Coffee prices + Bag add/+/reload/-/coming soon/remove
  await dPage.goto("http://127.0.0.1:3001/filter-coffee", { waitUntil: "networkidle" });
  const fcText = await dPage.innerText("body");
  report.filterPricesOk = [
    "₹165", "₹410", "Price on request",
    "₹330", "₹314", "₹825", "₹786", "₹740", "₹705",
    "₹820", "₹781", "₹845", "₹805", "₹1,090", "₹1,038",
  ].every((p) => fcText.includes(p));

  await dPage.goto("http://127.0.0.1:3001/special-blends", { waitUntil: "networkidle" });
  const sbText = await dPage.innerText("body");
  report.blendPricesOk = ["₹500", "₹650", "₹700", "₹750"].every((p) => sbText.includes(p));

  await dPage.goto("http://127.0.0.1:3001/product/surprise-filter-coffee", { waitUntil: "networkidle" });
  await dPage.getByRole("button", { name: "Add to bag" }).click();
  await dPage.waitForTimeout(1600);
  await dPage.goto("http://127.0.0.1:3001/bag", { waitUntil: "networkidle" });
  await dPage.getByRole("button", { name: /Increase quantity/i }).click();
  const plusOk = (await dPage.innerText("body")).includes("₹330");
  await dPage.reload({ waitUntil: "networkidle" });
  const reloadOk = (await dPage.innerText("body")).includes("₹330");
  await dPage.getByRole("button", { name: /Decrease quantity/i }).click();
  const minusOk = (await dPage.innerText("body")).includes("₹165");
  await dPage.getByRole("button", { name: "Order Summary" }).click();
  await dPage.waitForTimeout(200);
  const comingSoonOk = (await dPage.innerText("body")).includes("Online ordering is coming soon.");
  await dPage.getByRole("button", { name: "Remove" }).click();
  const removeOk = (await dPage.innerText("body")).includes("Your bag is empty.");
  report.bagFlow = { plusOk, reloadOk, minusOk, comingSoonOk, removeOk };
  report.desktopPageErrors = dErrors;
  await dCtx.close();

  // 2. Phone 390x844
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();
  report.mobileOverflow = {};
  for (const r of routes) {
    await mPage.goto(`http://127.0.0.1:3001${r}`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(200);
    report.mobileOverflow[r] = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  }
  await mPage.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  await mPage.waitForTimeout(400);
  await mPage.screenshot({ path: path.join(outDir, "step9-mobile-experience.png") });
  await mCtx.close();

  // 3. Reduced motion check
  const rmCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: "reduce",
  });
  const rmPage = await rmCtx.newPage();
  await rmPage.goto("http://127.0.0.1:3001/experience", { waitUntil: "networkidle" });
  await rmPage.waitForTimeout(400);
  report.reducedMotionStaticOk = (await rmPage.locator("canvas").count()) === 0;
  await rmPage.screenshot({ path: path.join(outDir, "step9-reduced-motion.png") });
  await rmCtx.close();

  console.log(JSON.stringify(report, null, 2));
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
