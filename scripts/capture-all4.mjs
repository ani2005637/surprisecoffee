import { chromium } from "@playwright/test";

const ARTIFACT_DIR =
  "C:/Users/HP/.gemini/antigravity/brain/0088b496-dccb-4249-a4a1-8755b9d7949f";
const BASE = "http://127.0.0.1:3000";

async function capture(viewport, suffix) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: `${ARTIFACT_DIR}/slide-1-wide-${suffix}.png`,
    fullPage: false,
  });

  await page.getByRole("tab", { name: /Show slide 4/i }).click();
  await page.waitForTimeout(1300);
  await page.screenshot({
    path: `${ARTIFACT_DIR}/slide-4-wide-${suffix}.png`,
    fullPage: false,
  });
  await browser.close();
  console.log(`Captured slides 1 & 4 (${suffix})`);
}

await capture({ width: 1440, height: 900 }, "laptop");
await capture({ width: 390, height: 844 }, "phone");
