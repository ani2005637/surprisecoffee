import { chromium } from "@playwright/test";
import { mkdirSync, readdirSync, copyFileSync } from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://127.0.0.1:3001";
const outDir = path.resolve("test-results", "final");
const recDir = path.resolve("test-results", "recording");
mkdirSync(outDir, { recursive: true });
mkdirSync(recDir, { recursive: true });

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
  // ---- DESKTOP 1440x900 (with screen recording) ----
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: recDir, size: { width: 1280, height: 720 } },
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(`[console] ${m.text()}`);
    }
  });

  // 1. Confirm /contact returns 404
  const contactRes = await page.goto(`${url}/contact`);
  checks.contactStatus = contactRes?.status();

  // 2. Check all 7 routes for overflow & zero forbidden text
  const routes = [
    "/",
    "/filter-coffee",
    "/special-blends",
    "/product/surprise-filter-coffee",
    "/about",
    "/how-to-brew",
    "/bag",
  ];
  const forbidden = [
    "track order",
    "whatsapp",
    "wa.me",
    "instagram",
    "7829001007",
    "9482",
    "9901",
    "@",
    "casino",
    "betting",
    "200 g x 2",
    "ultimate pack",
  ];
  checks.desktopOverflow = {};
  checks.forbiddenTextFound = [];
  for (const r of routes) {
    await page.goto(`${url}${r}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    checks.desktopOverflow[r] = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    const text = (await page.innerText("body")).toLowerCase();
    for (const bad of forbidden) {
      if (text.includes(bad)) checks.forbiddenTextFound.push(`${r}: ${bad}`);
    }
  }

  // 3. Home: Dark Hero -> StoryScrollCanvas 01/02/03 -> 3D pouch -> cards
  await page.goto(`${url}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1400);
  checks.heroVideoPresent = await page.evaluate(() => {
    const v = document.querySelector("video");
    return Boolean(v && v.getAttribute("src")?.includes("surprise-dark-hero.mp4"));
  });
  checks.heroTextVisible = await page.evaluate(() => {
    const t = document.body.innerText;
    return t.includes("Refresh Your Senses.") && t.includes("Shop coffee");
  });
  await page.screenshot({ path: path.join(outDir, "hero-desktop.png") });

  // Scroll smoothly through pinned story canvas
  const vh = 720;
  // Scene 01
  await page.evaluate((y) => window.scrollTo(0, y), vh * 1.15);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(outDir, "story-01.png") });

  // Scene 02
  await page.evaluate((y) => window.scrollTo(0, y), vh * 2.35);
  await page.waitForTimeout(1100);
  await page.screenshot({ path: path.join(outDir, "story-02.png") });

  // Scene 03
  await page.evaluate((y) => window.scrollTo(0, y), vh * 3.55);
  await page.waitForTimeout(1100);
  await page.screenshot({ path: path.join(outDir, "story-03.png") });

  // Scroll past pinned story to Home 3D pouch viewer
  await page.evaluate(() => {
    const el = document.getElementById("product-viewer-card");
    if (el) el.scrollIntoView({ behavior: "instant", block: "center" });
  });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(outDir, "home-3d-pouch.png") });

  // Check Footer text strictly
  const footerText = (await page.locator("footer").innerText()).trim();
  checks.footerExact = footerText === "© Surprise. All rights reserved.";

  // 4. Filter Coffee page: prices + real photos loaded
  await page.goto(`${url}/filter-coffee`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const fcText = await page.innerText("body");
  checks.filterCoffeePricesOk =
    fcText.includes("₹165") &&
    fcText.includes("₹410") &&
    fcText.includes("Price on request");
  checks.filterCoffeeImagesLoaded = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img[src*="/real/"]'));
    return imgs.length >= 3 && imgs.every((i) => i.complete && i.naturalWidth > 0);
  });
  await page.screenshot({ path: path.join(outDir, "filter-coffee.png") });
  await page.evaluate(() => window.scrollTo(0, 720));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, "filter-coffee-cards.png") });

  // 5. Special Blends prices & How to Brew header clearance
  await page.goto(`${url}/special-blends`, { waitUntil: "networkidle" });
  const blendsText = await page.innerText("body");
  checks.blendPricesOk =
    blendsText.includes("₹500") &&
    blendsText.includes("₹650") &&
    blendsText.includes("₹700") &&
    blendsText.includes("₹750");
  await page.screenshot({ path: path.join(outDir, "special-blends.png") });

  await page.goto(`${url}/how-to-brew`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(outDir, "how-to-brew.png") });

  // 6. Product detail 3D viewer: front, drag, back, size toggle, Add to bag
  await page.goto(`${url}/product/surprise-filter-coffee`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(outDir, "pouch-3d-front.png") });

  // Switch to Back preset
  await page.getByRole("button", { name: /Back/i }).click();
  await page.waitForTimeout(1600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, "pouch-3d-back.png") });

  // Switch back to Front and drag slightly
  await page.getByRole("button", { name: /Front/i }).click();
  await page.waitForTimeout(1200);
  const canvasBox = await page.locator("#product-viewer-card canvas").first().boundingBox();
  if (canvasBox) {
    const cx = canvasBox.x + canvasBox.width / 2;
    const cy = canvasBox.y + canvasBox.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 80, cy - 8, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outDir, "pouch-3d-dragged.png") });
  }

  await page.getByRole("button", { name: "500 g" }).click();
  checks.priceAfter500g = (await page.innerText("body")).includes("₹410");
  await page.getByRole("button", { name: "200 g" }).click();
  checks.priceAfter200g = (await page.innerText("body")).includes("₹165");

  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(1750);
  checks.bagAfterAdd = await page.locator("#header-bag-button").innerText();
  checks.miniCartVisible = await page.getByRole("link", { name: "View bag" }).isVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, "product-added.png") });

  // 7. Bag page: +, reload persistence, -, Order Summary, Remove
  await page.goto(`${url}/bag`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Increase quantity/i }).click();
  checks.subtotalAfterPlus = (await page.innerText("body")).includes("₹330");
  await page.reload({ waitUntil: "networkidle" });
  checks.persistedAfterReload = (await page.innerText("body")).includes("₹330");

  await page.getByRole("button", { name: /Decrease quantity/i }).click();
  checks.subtotalAfterMinus = (await page.innerText("body")).includes("₹165");

  await page.getByRole("button", { name: "Order Summary" }).click();
  await page.waitForTimeout(300);
  checks.orderSummaryNoteOk = (await page.innerText("body")).includes(
    "Online ordering is not connected yet."
  );
  await page.screenshot({ path: path.join(outDir, "bag.png") });

  await page.getByRole("button", { name: "Remove" }).click();
  checks.emptyAfterRemove = (await page.innerText("body")).includes("Your bag is empty.");

  // Close desktop context so video file flushes cleanly
  await ctx.close();

  // ---- MOBILE 390x844 ----
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();
  checks.mobileOverflow = {};
  for (const r of routes) {
    await mPage.goto(`${url}${r}`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(300);
    checks.mobileOverflow[r] = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
  }
  await mPage.goto(`${url}/`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(1000);
  await mPage.screenshot({ path: path.join(outDir, "mobile-hero.png") });

  await mPage.goto(`${url}/product/surprise-filter-coffee`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(2000);
  await mPage.screenshot({ path: path.join(outDir, "mobile-product.png") });
  await mCtx.close();

  // Copy newest webm recording to predictable name
  const vids = readdirSync(recDir).filter((f) => f.endsWith(".webm"));
  if (vids.length > 0) {
    copyFileSync(path.join(recDir, vids[vids.length - 1]), path.join(outDir, "surprise-coffee-walkthrough.webm"));
    checks.recordingSaved = true;
  } else {
    checks.recordingSaved = false;
  }

  console.log(JSON.stringify({ checks, errorCount: errors.length, errors }, null, 2));
} finally {
  await browser.close();
}
