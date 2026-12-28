import { chromium } from "@playwright/test";

const ARTIFACT_DIR =
  "C:/Users/HP/.gemini/antigravity/brain/0088b496-dccb-4249-a4a1-8755b9d7949f";
const BASE = "http://127.0.0.1:3000";

const SIZES = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
];

const results = [];

for (const vp of SIZES) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: vp });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);

  const check = await page.evaluate(async () => {
    const v = document.querySelector("#hero video");
    if (!v) return { ok: false, error: "No video found" };
    const t1 = v.currentTime;
    await new Promise((r) => setTimeout(r, 700));
    const t2 = v.currentTime;

    const vr = v.getBoundingClientRect();
    const hr = document.querySelector("header")?.getBoundingClientRect();
    const h1 = Array.from(document.querySelectorAll("#hero h1")).find(
      (el) => el.getBoundingClientRect().width > 0
    );
    const h1r = h1 ? h1.getBoundingClientRect() : null;

    // Loop check: seek near end and confirm it wraps back to start
    const dur = v.duration;
    let looped = false;
    if (Number.isFinite(dur) && dur > 1) {
      v.currentTime = Math.max(0, dur - 0.15);
      await new Promise((r) => setTimeout(r, 600));
      looped = v.currentTime < 1.5 && !v.paused;
      // Restore start-ish frame for clean screenshot
      v.currentTime = 0.2;
      await new Promise((r) => setTimeout(r, 250));
    }

    return {
      ok: true,
      autoplay: v.autoplay,
      muted: v.muted,
      loop: v.loop,
      playsInline: v.playsInline,
      controls: v.controls,
      poster: v.getAttribute("poster"),
      naturalW: v.videoWidth,
      naturalH: v.videoHeight,
      duration: Number(dur.toFixed(2)),
      t1: Number(t1.toFixed(3)),
      t2: Number(t2.toFixed(3)),
      playing: !v.paused && t2 > t1,
      looped,
      videoRect: {
        top: Math.round(vr.top),
        bottom: Math.round(vr.bottom),
        left: Math.round(vr.left),
        right: Math.round(vr.right),
        width: Math.round(vr.width),
        height: Math.round(vr.height),
        ratio: Number((vr.width / vr.height).toFixed(3)),
      },
      headerBottom: hr ? Math.round(hr.bottom) : null,
      fitsFirstScreen: vr.bottom <= window.innerHeight + 1,
      belowHeader: hr ? vr.top >= hr.bottom - 1 : true,
      horizontalOverflow:
        document.documentElement.scrollWidth > window.innerWidth + 1,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      textRight: h1r ? Math.round(h1r.right) : null,
      textTop: h1r ? Math.round(h1r.top) : null,
    };
  });

  const name = `hero-video-${vp.width}x${vp.height}.png`;
  await page.screenshot({ path: `${ARTIFACT_DIR}/${name}`, fullPage: false });

  // Extra widest-cup frame check at 28 s for laptop/desktop
  if (vp.width >= 1366) {
    await page.evaluate(async () => {
      const v = document.querySelector("#hero video");
      v.currentTime = 28.0;
      await new Promise((r) => setTimeout(r, 350));
    });
    const cupName = `hero-video-${vp.width}x${vp.height}-cup28s.png`;
    await page.screenshot({
      path: `${ARTIFACT_DIR}/${cupName}`,
      fullPage: false,
    });
  }

  await browser.close();
  results.push({ size: `${vp.width}x${vp.height}`, ...check });
}

console.log(JSON.stringify(results, null, 2));
