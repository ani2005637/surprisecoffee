import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://127.0.0.1:3001";
const outDir = path.resolve("test-results", "section8");
mkdirSync(outDir, { recursive: true });

const errors = [];
const checks = {};

const browser = await chromium.launch({ headless: true });

try {
  // ---- DESKTOP 1440x900 ----
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("pouch.png")) {
      errors.push(`[console] ${m.text()}`);
    }
  });

  // Check /contact returns 404
  const contactRes = await page.goto(`${url}/contact`);
  checks.contactStatus = contactRes?.status();

  // Check all 7 routes for overflow, no Contact/Track Order/casino links
  const routes = ["/", "/filter-coffee", "/special-blends", "/product/surprise-filter-coffee", "/about", "/how-to-brew", "/bag"];
  checks.desktopOverflow = {};
  checks.forbiddenTextFound = [];
  for (const r of routes) {
    await page.goto(`${url}${r}`, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    checks.desktopOverflow[r] = overflow;
    const text = (await page.innerText("body")).toLowerCase();
    for (const bad of ["track order", "casino", "betting", "200 g x 2", "ultimate pack"]) {
      if (text.includes(bad)) checks.forbiddenTextFound.push(`${r}: ${bad}`);
    }
  }

  // Capture Home scroll story steps 01, 02, 03
  await page.goto(`${url}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(outDir, "home-01.png") });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.95));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "home-02.png") });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.9));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, "home-03.png") });

  // Capture Special Blends & How to Brew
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

  // Check Filter Coffee prices & Price on request
  await page.goto(`${url}/filter-coffee`, { waitUntil: "networkidle" });
  const fcText = await page.innerText("body");
  checks.filterCoffeePricesOk =
    fcText.includes("₹165") && fcText.includes("₹410") && fcText.includes("Price on request");

  // Test Product Viewer & Add to bag sequence on /product/surprise-filter-coffee
  await page.goto(`${url}/product/surprise-filter-coffee`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(outDir, "product-before.png") });

  await page.getByRole("button", { name: "500 g" }).click();
  checks.priceAfter500g = (await page.innerText("body")).includes("₹410");
  await page.getByRole("button", { name: "200 g" }).click();
  checks.priceAfter200g = (await page.innerText("body")).includes("₹165");

  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(1150);
  checks.bagAfterAdd = await page.locator("#header-bag-button").innerText();
  checks.miniCartVisible = await page.getByRole("link", { name: "View bag" }).isVisible();
  await page.screenshot({ path: path.join(outDir, "product-added.png") });

  // Test /bag +, -, refresh persistence, remove
  await page.goto(`${url}/bag`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Increase quantity/i }).click();
  checks.subtotalAfterPlus = (await page.innerText("body")).includes("₹330");
  await page.screenshot({ path: path.join(outDir, "bag.png") });

  await page.reload({ waitUntil: "networkidle" });
  checks.persistedAfterReload = (await page.innerText("body")).includes("₹330");

  await page.getByRole("button", { name: /Decrease quantity/i }).click();
  checks.subtotalAfterMinus = (await page.innerText("body")).includes("₹165");

  await page.getByRole("button", { name: "Remove" }).click();
  checks.emptyAfterRemove = (await page.innerText("body")).includes("Your bag is empty.");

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
    checks.mobileOverflow[r] = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
  }
  await mPage.goto(`${url}/`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(600);
  await mPage.screenshot({ path: path.join(outDir, "mobile-home.png") });
  await mPage.goto(`${url}/product/surprise-filter-coffee`, { waitUntil: "networkidle" });
  await mPage.screenshot({ path: path.join(outDir, "mobile-product.png") });
  await mCtx.close();

  console.log(JSON.stringify({ checks, errorCount: errors.length, errors }, null, 2));
} finally {
  await browser.close();
}
