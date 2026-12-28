import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";

const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], {
  shell: true,
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 2500));

let browser;
try {
  browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  for (const route of ["/", "/about", "/filter-coffee", "/special-blends", "/experience", "/how-to-brew", "/bag"]) {
    await page.goto(`http://127.0.0.1:3001${route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const info = await page.evaluate(() => {
      const h = document.querySelector("header");
      const hRect = h?.getBoundingClientRect();
      const lines = [];
      for (const el of Array.from(document.querySelectorAll("*"))) {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (r.top < 180 && r.bottom > 50 && r.width > 500) {
          if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0) {
            lines.push({
              tag: el.tagName,
              cls: (el.className || "").toString().slice(0, 80),
              top: Math.round(r.top),
              bottom: Math.round(r.bottom),
              bt: cs.borderTopWidth,
              bb: cs.borderBottomWidth,
              btc: cs.borderTopColor,
              bbc: cs.borderBottomColor,
            });
          }
        }
      }
      return { headerBottom: hRect?.bottom, lines };
    });
    console.log(route, JSON.stringify(info));
  }
  await ctx.close();
} finally {
  if (browser) await browser.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
