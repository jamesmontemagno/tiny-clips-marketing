import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from './browser.mjs';
import { projectDir } from './static-server.mjs';

// fffuel's pppsychedelic previews as a live WebGL shader but only exports a single still. This steps the
// shader on a virtual clock in headless Chromium and saves every frame, so the backdrop moves
// deterministically in the render. Frames are cached in the ignored out/ folder.
export const SHADER = { slug: 'pppsychedelic', fps: 60, seconds: 15, speed: 1.7, width: 1280, height: 720, version: 1 };
const frameName = (n) => `frame-${String(n).padStart(4, '0')}.jpg`;
export const shaderDir = join(projectDir, 'out', 'release-25', 'shader');

export async function prepareShaderFrames() {
  const count = SHADER.fps * SHADER.seconds;
  const metaFile = join(shaderDir, 'meta.json');
  const wanted = JSON.stringify({ ...SHADER, count });
  if (existsSync(metaFile) && readFileSync(metaFile, 'utf8') === wanted && existsSync(join(shaderDir, frameName(count - 1)))) return;

  rmSync(shaderDir, { recursive: true, force: true });
  mkdirSync(shaderDir, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ['--ignore-gpu-blocklist', '--enable-webgl', '--force-color-profile=srgb'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000 });
    await page.evaluateOnNewDocument(() => {
      let now = 0;
      let queue = [];
      let id = 0;
      const base = Date.now();
      window.requestAnimationFrame = (cb) => { queue.push([++id, cb]); return id; };
      window.cancelAnimationFrame = (n) => { queue = queue.filter(([k]) => k !== n); };
      performance.now = () => now;
      Date.now = () => base + now;
      window.__step = (ms) => {
        now += ms;
        const run = queue;
        queue = [];
        for (const [, cb] of run) cb(now);
      };
    });
    try {
      await page.goto(`https://fffuel.co/${SHADER.slug}/`, { waitUntil: 'networkidle2', timeout: 60000 });
      await page.waitForSelector('main canvas', { timeout: 30000 });
    } catch (err) {
      throw new Error(`Could not load the fffuel ${SHADER.slug} shader to capture backdrop frames (${err.message}). Connect to the internet and try again.`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    for (let i = 0; i < 4; i++) await page.evaluate(() => window.__step(16));

    const stepMs = (1000 / SHADER.fps) * SHADER.speed;
    for (let n = 0; n < count; n++) {
      const data = await page.evaluate((ms, w, h) => {
        window.__step(ms);
        const source = document.querySelector('main canvas');
        const copy = document.createElement('canvas');
        copy.width = w;
        copy.height = h;
        // The canvas is square; keep the middle band that a 16:9 frame shows.
        const bandHeight = source.width * h / w;
        copy.getContext('2d').drawImage(source, 0, (source.height - bandHeight) / 2, source.width, bandHeight, 0, 0, w, h);
        return copy.toDataURL('image/jpeg', 0.86);
      }, stepMs, SHADER.width, SHADER.height);
      const bytes = Buffer.from(data.split(',')[1], 'base64');
      if (bytes.length < 4000) throw new Error(`The fffuel shader produced an empty frame at ${n}. Try running the capture again.`);
      writeFileSync(join(shaderDir, frameName(n)), bytes);
      if (n % 150 === 0) process.stdout.write(`\rCapturing fffuel shader frames ${n}/${count}`);
    }
    process.stdout.write(`\rCaptured ${count} fffuel shader frames.        \n`);
    writeFileSync(metaFile, wanted);
  } finally {
    await browser.close();
  }
}
