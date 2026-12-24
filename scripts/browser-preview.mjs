import { spawn } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { launch } from "chrome-launcher";
import puppeteer from "puppeteer-core";

export async function withBrowserPreview(port, callback) {
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, ["node_modules/astro/astro.js", "preview", "--host", "127.0.0.1", "--port", String(port)], {
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
    stdio: "inherit",
  });

  let chrome;
  let browser;
  try {
    for (let attempt = 0; ; attempt++) {
      if (server.exitCode !== null) throw new Error(`Preview exited with code ${server.exitCode}`);
      try {
        if ((await fetch(origin)).ok) break;
      } catch {
        // The server has not bound the port yet.
      }
      if (attempt === 49) throw new Error("Preview server did not start");
      await setTimeout(100);
    }

    chrome = await launch({ chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"] });
    browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
    await callback(browser, origin);
  } finally {
    await browser?.disconnect();
    await chrome?.kill();
    server.kill("SIGTERM");
  }
}
