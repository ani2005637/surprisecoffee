import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";

const s = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3002"], {
  shell: true,
  stdio: "ignore",
});
await new Promise((r) => setTimeout(r, 2500));

let b;
try {
  b = await chromium.launch({ headless: true });
  const c = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("PAGEERR:", e.message));
  p.on("console", (m) => console.log("CONSOLE:", m.type(), m.text()));
  const res = await p.goto("http://127.0.0.1:3002/experience", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  console.log("STATUS:", res?.status(), "CANVAS:", await p.locator("canvas").count(), "SECS:", await p.locator("section").count(), "TEXT:", (await p.innerText("body")).slice(0, 120));
  await p.screenshot({ path: "C:/Users/HP/.gemini/antigravity/brain/0088b496-dccb-4249-a4a1-8755b9d7949f/step9-reduced-motion.png" });
} finally {
  if (b) await b.close();
  try { execSync(`taskkill /PID ${s.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
