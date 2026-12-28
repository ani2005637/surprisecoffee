import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://127.0.0.1:3001";
const outDir = path.resolve("test-results", "shop-update");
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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[console] ${m.text()}`);
  });

  // 1. Forbidden text check across all routes (note: "ultimate pack" IS now intentionally inside the two combos only!)
  const routes = ["/", "/filter-coffee", "/special-blends", "/product/flame-baked-woodpecker", "/how-to-brew", "/about", "/bag"];
  const forbidden = ["track order", "whatsapp", "wa.me", "instagram", "7829001007", "9482", "9901", "@", "casino", "betting"];
  checks.forbiddenFound = [];
  checks.desktopOverflow = {};
  for (const r of routes) {
    await page.goto(`${url}${r}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    checks.desktopOverflow[r] = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const t = (await page.innerText("body")).toLowerCase();
    for (const bad of forbidden) {
      if (t.includes(bad)) checks.forbiddenFound.push(`${r}: ${bad}`);
    }
  }

  // 2. Contact 404
  const contactRes = await page.goto(`${url}/contact`);
  checks.contact404 = contactRes?.status() === 404;

  // 3. Home: check logo.png in header over dark hero
  await page.goto(`${url}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  checks.headerLogoLoaded = await page.evaluate(() => {
    const img = document.querySelector('header img[src="/real/logo.png"]');
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  await page.screenshot({ path: path.join(outDir, "home-hero-logo.png") });

  // 4. Filter Coffee page: 50 g text card (no 200 g image) + all 6 combo prices & photos
  await page.goto(`${url}/filter-coffee`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  const fcText = await page.innerText("body");
  checks.combosAllPricesOk =
    fcText.includes("₹330") && fcText.includes("₹314") &&
    fcText.includes("₹825") && fcText.includes("₹786") &&
    fcText.includes("₹740") && fcText.includes("₹705") &&
    fcText.includes("₹820") && fcText.includes("₹781") &&
    fcText.includes("₹845") && fcText.includes("₹805") &&
    fcText.includes("₹1,090") && fcText.includes("₹1,038") &&
    fcText.includes("1 kg, a unique hotel blend");
  checks.trialPackNoImage = await page.evaluate(() => {
    const articles = Array.from(document.querySelectorAll("article"));
    const trial = articles.find((a) => a.innerText.includes("50 g trial pack"));
    return Boolean(trial && trial.querySelectorAll("img").length === 0);
  });
  checks.comboImagesLoaded = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img[src*="/real/combo-"]'));
    return imgs.length === 6 && imgs.every((i) => i.complete && i.naturalWidth > 0);
  });
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, "filter-coffee-top-cards.png") });
  await page.evaluate(() => {
    document.getElementById("combos-heading")?.scrollIntoView({ behavior: "instant", block: "start" });
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(outDir, "filter-coffee-combos.png") });

  // 5. Special Blends: 4 black bird-label pack photos + label facts + Ground/Coarse/Medium/Fine
  await page.goto(`${url}/special-blends`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const sbText = await page.innerText("body");
  checks.blendLabelFactsOk =
    sbText.includes("Chocolate Nuts, Earthy") &&
    sbText.includes("100% Robusta") &&
    sbText.includes("Mild fruity & rich bodied") &&
    sbText.includes("Arabica 60%, Robusta 40%") &&
    sbText.includes("Honey, nutty caramel") &&
    sbText.includes("Arabica 80%, Robusta 20%") &&
    sbText.includes("Fruit, Hazelnut") &&
    sbText.includes("Arabica 100%") &&
    sbText.includes("Coorg");
  checks.blendImagesLoaded = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img[src$="-n.png"]'));
    return imgs.length === 4 && imgs.every((i) => i.complete && i.naturalWidth > 0);
  });
  await page.screenshot({ path: path.join(outDir, "special-blends-cards.png") });

  // 6. Blend product page: choose Ground -> Coarse -> Add to bag, check choice appears in Bag!
  await page.goto(`${url}/product/flame-baked-woodpecker`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Coarse" }).click();
  await page.screenshot({ path: path.join(outDir, "blend-product-page.png") });
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(1600);

  // Also add Whole bean on Sunbird
  await page.goto(`${url}/product/olive-backed-sunbird`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Whole bean" }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.waitForTimeout(1600);

  // Check Bag displays both grind choices!
  await page.goto(`${url}/bag`, { waitUntil: "networkidle" });
  const bagText = await page.innerText("body");
  checks.bagShowsGrindChoice =
    bagText.includes("500 g · Ground · Coarse") &&
    bagText.includes("500 g · Whole bean");
  await page.screenshot({ path: path.join(outDir, "bag-with-grind-choices.png") });

  // 7. How to Brew tips
  await page.goto(`${url}/how-to-brew`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  const brewText = await page.innerText("body");
  checks.brewTipsOk =
    brewText.includes("boil water 2 minutes, then count to 10") &&
    brewText.includes("7 to 15 minutes") &&
    brewText.includes("1 part decoction to 4 parts thick milk");
  await page.screenshot({ path: path.join(outDir, "how-to-brew-tips.png") });

  // Footer exact check
  checks.footerExact = (await page.locator("footer").innerText()).trim() === "© Surprise. All rights reserved.";

  await ctx.close();
  console.log(JSON.stringify({ checks, errorCount: errors.length, errors }, null, 2));
} finally {
  await browser.close();
}
