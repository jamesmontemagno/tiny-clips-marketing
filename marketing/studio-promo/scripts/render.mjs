import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import puppeteer from 'puppeteer-core';
import { encode, mixCustomMusic, prepareFrames } from './media.mjs';

const root = resolve(import.meta.dirname, '..');
const assets = join(root, 'assets');
const read = (name) => readFileSync(join(root, name), 'utf8');
const seconds = 52.5;
const [task, arg, arg2, ...extra] = process.argv.slice(2);
const usage =
  'Use review, still <times>, starter ["headline"], draft [--silent|--foley-only|--music <file>], or render [--silent|--foley-only|--music <file>].';

let audioMode = 'soundtrack';
let customMusic = null;
if (!['review', 'still', 'starter', 'render', 'draft'].includes(task) || extra.length) {
  throw new Error(usage);
}
if (['render', 'draft'].includes(task)) {
  if (arg === '--silent' && arg2 === undefined) audioMode = 'silent';
  else if (arg === '--foley-only' && arg2 === undefined) audioMode = 'foley';
  else if (arg === '--music' && arg2) {
    audioMode = 'custom';
    customMusic = resolve(arg2);
    if (!existsSync(customMusic)) throw new Error(`Music file not found: ${customMusic}`);
  } else if (arg !== undefined) {
    throw new Error(usage);
  }
} else if (arg2 !== undefined || (arg !== undefined && task !== 'still' && task !== 'starter')) {
  throw new Error(usage);
}

function stillTimes(text) {
  return (text ?? '').split(',').map((raw) => {
    const t = Number(raw);
    if (!raw.trim() || !Number.isFinite(t) || t < 0 || t >= seconds) {
      throw new Error(`Expected comma-separated seconds in [0, ${seconds}), got "${raw}".`);
    }
    return t;
  });
}

function campaign(headline) {
  const brief = JSON.parse(read('Brief.json'));
  const plan = JSON.parse(read('make-this-promo.tinyclips-plan.json'));
  if (brief.brief !== plan.segments[0].script)
    throw new Error('Match the brief to the hook script in the plan.');
  if (headline !== undefined) {
    const title = headline.trim().replace(/ +/g, ' ');
    if (
      !/^[\x20-\x7e\u00c0-\u00ff\u2013\u2014\u2018\u2019]+$/.test(title) ||
      !/\p{L}/u.test(title) ||
      title.length > 100 ||
      title.split(' ').length > 4 ||
      title.startsWith('--')
    ) {
      throw new Error('Pass one short headline of 1-4 words in Latin letters, e.g. "Show the fix."');
    }
    brief.brief = plan.name = plan.segments[0].script = title;
    brief.shots[1] = 'Record the action.';
    Object.assign(plan.segments[1], {
      title: 'The demo',
      notes: 'Record the action in one window.',
      script: 'Show what changed.',
    });
  }
  return { brief, plan };
}

function findBrowser() {
  if (process.env.BROWSER_PATH) return process.env.BROWSER_PATH;
  const paths =
    process.platform === 'win32'
      ? [process.env.LOCALAPPDATA, process.env.ProgramFiles, process.env['ProgramFiles(x86)']]
          .filter(Boolean)
          .flatMap((dir) => [
            join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe'),
            join(dir, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
          ])
      : [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          '/Applications/Chromium.app/Contents/MacOS/Chromium',
          '/usr/bin/chromium',
          '/usr/bin/google-chrome',
        ];
  const found = paths.find(existsSync);
  if (!found) throw new Error('Set BROWSER_PATH to a Chrome, Edge or Chromium executable.');
  return found;
}

async function stage(page, cache, headline) {
  await page.setOfflineMode(true);
  await page.setContent('<canvas id="picture" width="1920" height="1080"></canvas>');
  await page.exposeFunction('assetData', (name) => {
    const frame = /^([a-z-]+):(\d+)$/.exec(name);
    if (!frame && !/^([a-z-]+\.png|host\/\d+\.webp)$/.test(name)) throw new Error(`Invalid asset: ${name}`);
    const path = frame ? join(cache, frame[1], `${frame[2].padStart(4, '0')}.jpg`) : join(assets, name);
    const mime = frame ? 'jpeg' : name.endsWith('.webp') ? 'webp' : 'png';
    return `data:image/${mime};base64,${readFileSync(path, 'base64')}`;
  });
  const fonts = {};
  for (const [name, variant] of Object.entries({
    Heavy: '800-normal',
    Italic: '800-italic',
    Bold: '700-normal',
    Medium: '600-normal',
    Mono: '400-normal',
  })) {
    const family = name === 'Mono' ? 'cascadia-mono' : 'montserrat';
    const file = `@fontsource/${family}/files/${family}-latin-${variant}.woff2`;
    fonts[name] = readFileSync(new URL(import.meta.resolve(file)), 'base64');
  }
  await page.evaluate(
    async (faces, copy) => {
      window.hookCopy = copy;
      for (const [name, bytes] of Object.entries(faces)) {
        document.fonts.add(await new FontFace(name, `url(data:font/woff2;base64,${bytes})`).load());
      }
    },
    fonts,
    headline
  );
  await page.addScriptTag({ content: read(join('src', 'stage.js')) });
  if (task !== 'starter') await page.addScriptTag({ content: read(join('src', 'film.js')) });
}

async function review(page, dir) {
  const times = [
    0,
    1.25,
    3.85,
    7.6,
    10.4,
    11.9,
    13.4,
    16.4,
    18.25,
    19.6,
    20.75,
    21.7,
    25.25,
    27.85,
    29.25,
    31.85,
    32.85,
    34.35,
    36.0,
    38.05,
    39.45,
    41.25,
    45.95,
    seconds - 1 / 60,
  ];
  for (let i = 0; i < times.length; i += 12) {
    const sheet = await page.evaluate(
      async (shots) => {
        const canvas = offscreen(3 * 512, 4 * 324);
        const ctx = draw(canvas);
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#fff';
        ctx.font = '20px Mono';
        for (const [index, t] of shots.entries()) {
          await renderFrame('film', t);
          const x = 512 * (index % 3),
            y = 324 * Math.floor(index / 3);
          ctx.fillText(`${t.toFixed(2)} s`, x + 12, y + 25);
          ctx.drawImage(card, x, y + 36, 512, 288);
        }
        return canvas.toDataURL('image/png').split(',')[1];
      },
      times.slice(i, i + 12)
    );
    writeFileSync(join(dir, `sheet-${i / 12 + 1}.png`), sheet, 'base64');
  }
}

async function produce(page, dir, { brief, plan }, times) {
  const render = async (part, t, format = 'png') =>
    Buffer.from(
      await page.evaluate((part, t, format) => renderFrame(part, t, format), part, t, format),
      'base64'
    );
  if (task === 'review') return review(page, dir);
  if (task === 'still') {
    for (const t of times) writeFileSync(join(dir, `${t}.png`), await render('film', t));
    return;
  }
  writeFileSync(join(dir, 'poster.png'), await render('poster', 0));
  if (task === 'starter') {
    await encode(render, 'hook', join(dir, 'hook.mp4'), { seconds: 4, fps: 30 });
    await encode(render, 'end', join(dir, 'end.mp4'), { seconds: 5, fps: 30 });
    writeFileSync(join(dir, 'promo.tinyclips-plan.json'), JSON.stringify(plan, null, 2) + '\n');
    writeFileSync(join(dir, 'Brief.json'), JSON.stringify(brief, null, 2) + '\n');
  } else {
    let audioPath = null;
    let audioLabel = '';
    if (audioMode === 'soundtrack') {
      audioPath = join(assets, 'soundtrack.m4a');
      audioLabel = 'stereo soundtrack + Foley';
    } else if (audioMode === 'foley') {
      audioPath = join(assets, 'foley.m4a');
      audioLabel = 'stereo Foley';
    } else if (audioMode === 'custom') {
      audioPath = mixCustomMusic(
        customMusic,
        join(assets, 'foley.m4a'),
        join(cache, 'custom-mix.m4a'),
        seconds
      );
      audioLabel = 'custom music + Foley';
    }
    await encode(render, 'film', join(dir, 'studio-promo.mp4'), {
      seconds,
      fps: task === 'draft' ? 30 : 60,
      audioPath,
      audioLabel,
    });
  }
}

const times = task === 'still' ? stillTimes(arg) : [];
const copy = campaign(task === 'starter' ? arg : undefined);
const executablePath = findBrowser();
const out = join(root, 'out');
mkdirSync(out, { recursive: true });
const dir = mkdtempSync(join(out, `${task}-`));
const cache = join(dir, 'frames');
let complete = false;
try {
  if (task !== 'starter') prepareFrames(assets, cache);
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    pipe: true,
    args: ['--force-color-profile=srgb', '--font-render-hinting=none'],
  });
  try {
    const page = await browser.newPage();
    await stage(page, cache, copy.brief.brief);
    await produce(page, dir, copy, times);
  } finally {
    await browser.close();
  }
  complete = true;
} finally {
  // Only this invocation's temporary files are disposable. Never replace an earlier cut.
  rmSync(complete ? cache : dir, { recursive: true, force: true });
}
console.log(dir);
