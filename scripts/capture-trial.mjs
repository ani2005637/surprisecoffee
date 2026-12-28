import { chromium } from "@playwright/test";
import { spawn, execSync } from "node:child_process";
import path from "node:path";

const outDir = "C:\\Users\\HP\\.gemini\\antigravity\\brain\\0088b496-dccb-4249-a4a1-8755b9d7949f";
const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], { shell: true, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));

let b;
try {
  b = await chromium.launch({ headless: true });
  const c = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:3001/filter-coffee", { waitUntil: "networkidle" });
  await p.evaluate(() => window.scrollTo(0, 700));
  await p.waitForTimeout(350);
  await p.screenshot({ path: path.join(outDir, "filter-coffee-trial-photo.png") });
  await c.close();
} finally {
  if (b) await b.close();
  try { execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" }); } catch {}
}
process.exit(0);
