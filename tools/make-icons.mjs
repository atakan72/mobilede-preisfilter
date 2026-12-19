// Renders tools/icon.svg (full square; iOS rounds it) with the local Chrome:
//   extension/icons/icon-<size>.png  (extension + toolbar)
//   ios/AppIcon-1024.png             (iOS app icon, no transparency)
// node tools/make-icons.mjs  (needs playwright-core from ~/.claude/agent-browser and Chrome)
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const { chromium } = createRequire(join(homedir(), ".claude/agent-browser/package.json"))("playwright-core");
const root = new URL("../", import.meta.url);
const svg = readFileSync(new URL("tools/icon.svg", root), "utf8");
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
const render = async (size, file) => {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0">${svg.replace("<svg ", `<svg width="${size}" height="${size}" style="display:block" `)}</body>`);
  await page.screenshot({ path: file, omitBackground: false });
};
mkdirSync(new URL("extension/icons/", root), { recursive: true });
mkdirSync(new URL("ios/", root), { recursive: true });
for (const s of [16, 32, 48, 96, 128, 256, 512]) await render(s, new URL(`extension/icons/icon-${s}.png`, root).pathname.slice(1));
await render(1024, new URL("ios/AppIcon-1024.png", root).pathname.slice(1));
await browser.close();
console.log("icons ok");
