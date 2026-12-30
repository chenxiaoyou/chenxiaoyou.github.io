import { preview } from "astro";
import { launch } from "chrome-launcher";
import puppeteer from "puppeteer-core";

export async function withPreview(callback) {
  const host = "127.0.0.1";
  const server = await preview({ server: { host, port: 0 }, logLevel: "error" });
  try {
    await callback(`http://${host}:${server.server.address().port}`);
  } finally {
    await server.stop();
  }
}

export async function withBrowserPreview(callback) {
  await withPreview(async (origin) => {
    let chrome;
    let browser;
    try {
      chrome = await launch({ chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"] });
      browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
      await callback(browser, origin);
    } finally {
      await browser?.disconnect();
      await chrome?.kill();
    }
  });
}
