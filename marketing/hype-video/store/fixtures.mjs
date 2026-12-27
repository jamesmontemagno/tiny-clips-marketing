import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from '../scripts/browser.mjs';
import { projectDir, startServer } from '../scripts/static-server.mjs';

const demo = join(projectDir, 'out', 'store', 'demo');
mkdirSync(demo, { recursive: true });
const frames = mkdtempSync(join(demo, 'frames-'));
const { server, port } = await startServer();
const ffmpeg = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-xerror', '-y', ...args], { stdio: 'inherit' });
let browser;
try {
  browser = await puppeteer.launch({ executablePath: findBrowser(), args: ['--force-color-profile=srgb'] });
  const page = await browser.newPage();
  const url = `http://127.0.0.1:${port}/marketing/hype-video`;
  await page.goto(`${url}/src/release-30.js`);
  await page.evaluate(
    async (url, mac) => {
      const { makeAlpine } = await import(`${url}/src/release-30/alpine.js`);
      const { ease, pulse } = await import(`${url}/src/release-30/draw.js`);
      const { cursor } = await import(`${url}/src/release-30/app.js`);
      const font = await new FontFace('DM', `url('${url}/assets/release-30/DMSans.ttf')`, { weight: '100 1000' }).load();
      document.fonts.add(font);
      const screen = makeAlpine(1);
      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1080;
      const c = canvas.getContext('2d');
      window.paint = (t, still) => {
        screen.screen(c, t, ease(t, 4, 4.55));
        if (!still && t >= 2.4 && t < 5.6) {
          const f = ease(t, 2.45, 3.9);
          c.globalAlpha = ease(t, 2.4, 2.6) * (1 - ease(t, 5.1, 5.6));
          cursor(c, 1757 - 340 * (1 - f), 130 + 237 * (1 - f) ** 2, 69, mac, pulse(t, 4, 0.12));
          c.globalAlpha = 1;
        }
        return canvas.toDataURL(still ? 'image/png' : 'image/jpeg', 0.99).split(',')[1];
      };
    },
    url,
    process.platform === 'darwin'
  );
  async function paint(file, time, still) {
    const pixels = await page.evaluate((t, png) => window.paint(t, png), time, still);
    writeFileSync(file, Buffer.from(pixels, 'base64'));
  }
  await paint(join(demo, 'Sunrise.png'), 0, true);
  await paint(join(demo, 'Aurora.png'), 7.8, true);
  for (let i = 0; i < 240; i++) await paint(join(frames, `${i}.jpg`), i / 30, false);
  // A real soundtrack in the source file makes the native trimmer display its actual waveform.
  const video = join(demo, 'Alpine.mp4');
  ffmpeg(
    '-framerate',
    '30',
    '-i',
    join(frames, '%d.jpg'),
    '-ss',
    '17',
    '-i',
    join(projectDir, 'out', 'release-30', 'hype-beat.wav'),
    '-t',
    '8',
    '-vf',
    'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '13',
    '-g',
    '10',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    video
  );
  ffmpeg(
    '-ss',
    '4',
    '-i',
    video,
    '-frames:v',
    '1',
    '-vf',
    'scale=in_color_matrix=bt709',
    '-pix_fmt',
    'rgb24',
    '-update',
    '1',
    join(demo, 'Mark.png')
  );
  ffmpeg(
    '-i',
    video,
    '-an',
    '-vf',
    'fps=12,scale=800:450:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
    join(demo, 'Nightfall.gif')
  );
  console.log(`Alpine demo: ${demo}`);
} finally {
  if (browser) await browser.close();
  server.close();
  rmSync(frames, { recursive: true });
}
