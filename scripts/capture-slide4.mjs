import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";
import path from "node:path";

const outDir = "C:\\Users\\HP\\.gemini\\antigravity\\brain\\0088b496-dccb-4249-a4a1-8755b9d7949f";
const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], { shell: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));

let b;
try {
  b = await chromium.launch({ headless: true });
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:3001/", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(outDir, "new-home-slide-1.png") });
  await p.getByRole("tab", { name: /Show slide 4/i }).click();
  await p.waitForTimeout(1200);
  await p.screenshot({ path: path.join(outDir, "new-home-slide-4.png") });
  console.log("SLIDE4_HEADING:", await p.locator("h1").innerText());
  await c.close();
} finally {
  if (b) await b.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
