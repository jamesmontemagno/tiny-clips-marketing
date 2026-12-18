import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from './browser.mjs';
import { projectDir } from './static-server.mjs';

// Regenerates the fffuel starburst used by the 2.5 release promo (needs network access).
//   node scripts/fffuel-export.mjs
// Each job opens a fffuel generator, sets its controls, and saves the SVG it renders.
// Coil and trail art (cccoil, rrrepeat) are checked in as release-25-coil.svg and release-25-trail.svg.
const JOBS = [
  {
    file: 'release-25-burst.svg',
    slug: 'tttwinkle',
    text: { fill: '#4967ff' },
    range: { frequency: 72, 'stroke-width': 4, 'min-length': 180, 'max-length': 1500 },
  },
];

const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: true });
try {
  for (const job of JOBS) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000 });
    await page.goto(`https://fffuel.co/${job.slug}/`, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const svg = await page.evaluate(async (spec) => {
      const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      const find = (label) => document.querySelector(`main [aria-label="${label}"], main [name="${label}"], main #${label}`);
      const fire = (el, value) => {
        const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
        setter.call(el, String(value));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      for (const [label, value] of Object.entries(spec.text ?? {})) { const el = find(label); if (el) fire(el, value); }
      for (const [label, value] of Object.entries(spec.range ?? {})) { const el = find(label); if (el) fire(el, value); }
      await wait(500);
      const art = [...document.querySelectorAll('main svg[viewBox="0 0 800 800"]')].sort((a, b) => b.outerHTML.length - a.outerHTML.length)[0];
      return art?.outerHTML ?? '';
    }, job);
    if (svg.length < 2000) throw new Error(`${job.slug} did not render artwork.`);
    mkdirSync(join(projectDir, 'assets'), { recursive: true });
    writeFileSync(join(projectDir, 'assets', job.file), svg);
    console.log(`${job.file} (${svg.length} bytes from fffuel ${job.slug})`);
    await page.close();
  }
} finally {
  await browser.close();
}
process.exit();
