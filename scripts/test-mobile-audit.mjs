import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://127.0.0.1:3001";
const outDir = path.resolve("test-results", "mobile-audit");
mkdirSync(outDir, { recursive: true });

const errors = [];
const checks = {};

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

try {
  // Desktop bottom row of combos (verify Ultimate Pack combos visually!)
  const dCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const dPage = await dCtx.newPage();
  dPage.on("pageerror", (e) => errors.push(`[desktop pageerror] ${e.message}`));
  await dPage.goto(`${url}/filter-coffee`, { waitUntil: "networkidle" });
  await dPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight - 900));
  await dPage.waitForTimeout(400);
  await dPage.screenshot({ path: path.join(outDir, "combos-row-2-desktop.png") });
  await dPage.goto(`${url}/about`, { waitUntil: "networkidle" });
  await dPage.waitForTimeout(300);
  await dPage.screenshot({ path: path.join(outDir, "about-desktop.png") });
  await dCtx.close();

  // Mobile 390x844 full audit
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();
  mPage.on("pageerror", (e) => errors.push(`[mobile pageerror] ${e.message}`));

  const routes = ["/", "/filter-coffee", "/special-blends", "/product/flame-baked-woodpecker", "/how-to-brew", "/about", "/bag"];
  checks.mobileOverflow = {};
  for (const r of routes) {
    await mPage.goto(`${url}${r}`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(250);
    checks.mobileOverflow[r] = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
  }

  await mPage.goto(`${url}/`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(700);
  await mPage.screenshot({ path: path.join(outDir, "mobile-home-logo.png") });

  await mPage.goto(`${url}/special-blends`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(400);
  await mPage.screenshot({ path: path.join(outDir, "mobile-special-blends.png") });

  await mPage.goto(`${url}/filter-coffee`, { waitUntil: "networkidle" });
  await mPage.evaluate(() => {
    document.getElementById("combos-heading")?.scrollIntoView({ behavior: "instant", block: "start" });
  });
  await mPage.waitForTimeout(400);
  await mPage.screenshot({ path: path.join(outDir, "mobile-combos.png") });

  // Verify Combo Add to bag works on mobile
  const firstComboBtn = mPage.locator("section[aria-labelledby='combos-heading'] article").first().getByRole("button", { name: "Add to bag" });
  await firstComboBtn.click();
  await mPage.waitForTimeout(1500);
  await mPage.goto(`${url}/bag`, { waitUntil: "networkidle" });
  checks.comboAddedInBag = (await mPage.innerText("body")).includes("200 g × 2") && (await mPage.innerText("body")).includes("₹314");
  await mPage.screenshot({ path: path.join(outDir, "mobile-bag-combo.png") });

  await mCtx.close();
  console.log(JSON.stringify({ checks, errorCount: errors.length, errors }, null, 2));
} finally {
  await browser.close();
}
