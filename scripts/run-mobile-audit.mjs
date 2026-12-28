import { spawn, execSync } from "node:child_process";

const srv = spawn("npm.cmd", ["run", "start", "--", "-H", "127.0.0.1", "-p", "3001"], {
  shell: true,
  stdio: "ignore",
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(3000);

let code = 0;
try {
  execSync("node scripts/test-mobile-audit.mjs http://127.0.0.1:3001", { stdio: "inherit" });
} catch (err) {
  code = err.status || 1;
} finally {
  try {
    execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: "ignore" });
  } catch {}
}

process.exit(code);
