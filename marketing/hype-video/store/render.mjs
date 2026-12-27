import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { findBrowser } from '../scripts/browser.mjs';
import { projectDir, startServer } from '../scripts/static-server.mjs';
import { captions, shots } from './layout.js';

const platform = process.argv[2];
if (!Object.hasOwn(shots, platform)) throw new Error('Choose mac or windows: npm run store:render -- mac');
const mac = platform === 'mac';
const review = process.argv.includes('--review');
const artwork = process.argv.includes('--artwork');
if (artwork && (mac || review)) throw new Error('Use --artwork with windows only, without --review');
const out = join(projectDir, 'out', 'store');
const native = join(out, 'native', platform);
const pack = join(out, 'packs', artwork ? 'windows-artwork' : platform);
const previews = join(out, 'previews');
const filename = mac ? 'app-preview.mp4' : 'trailer.mp4';
const video = join(pack, filename);
const widths = mac ? [2880, 2560, 1440, 1280] : [2880, 2560, 1440];
const keys = shots[platform];
const ffmpeg = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-xerror', '-y', ...args], { stdio: 'inherit' });
const probe = (path) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path])).streams;

function png(source, target, width, height, time) {
  ffmpeg(
    ...(time ? ['-ss', String(time)] : []),
    '-i',
    source,
    '-frames:v',
    '1',
    '-vf',
    `scale=${width}:${height}:flags=lanczos:in_color_matrix=bt709,format=rgb24`,
    '-update',
    '1',
    target
  );
  const data = readFileSync(target);
  if (
    data.readUInt32BE(16) !== width ||
    data.readUInt32BE(20) !== height ||
    data[24] !== 8 ||
    data[25] !== 2 ||
    data.length >= 50000000
  ) {
    throw new Error(`Expected an opaque 8-bit RGB PNG under 50 MB: ${target}`);
  }
}

function sheet(pattern, target, w, h, cols, rows) {
  ffmpeg(
    '-i',
    pattern,
    '-vf',
    `scale=${w}:${h}:flags=lanczos,tile=${cols}x${rows}:padding=4`,
    '-frames:v',
    '1',
    '-q:v',
    '2',
    '-pix_fmt',
    'yuvj444p',
    '-update',
    '1',
    target
  );
}

function encode(pattern) {
  const bitrate = mac ? '11M' : '50M';
  // Without an MP4 edit list, retain the timestamp and let AAC's priming frame occupy the first 1024 samples.
  const audio = 'aresample=48000,volume=-2.6dB' + (mac ? '' : ',atrim=start_sample=1024,afade=t=in:ss=1024:ns=512');
  ffmpeg(
    '-framerate',
    '30',
    '-i',
    pattern,
    '-i',
    join(out, 'score.wav'),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-vf',
    'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,' +
      'setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-profile:v',
    'high',
    '-level:v',
    mac ? '4.0' : '4.1',
    '-refs',
    '4',
    '-bf',
    '2',
    '-g',
    '15',
    '-b:v',
    bitrate,
    '-maxrate',
    bitrate,
    '-bufsize',
    bitrate,
    '-x264-params',
    'cabac=1:b-adapt=0:open-gop=0:scenecut=0:filler=1:nal-hrd=vbr:force-cfr=1:vbv-init=0.98',
    '-color_range',
    'tv',
    '-color_primaries',
    'bt709',
    '-colorspace',
    'bt709',
    '-color_trc',
    'bt709',
    '-af',
    audio,
    '-c:a',
    'aac',
    '-aac_coder',
    'fast',
    '-b:a',
    mac ? '256k' : '384k',
    '-cutoff',
    mac ? '22000' : '23000',
    '-video_track_timescale',
    '30000',
    ...(mac
      ? ['-movflags', '+faststart']
      : ['-use_editlist', '0', '-avoid_negative_ts', 'disabled', '-movflags', '+faststart+negative_cts_offsets']),
    video
  );
  const streams = probe(video),
    [v, a] = streams;
  if (
    streams.length !== 2 ||
    streams.some((s) => +s.duration !== 25 || +s.start_time !== 0) ||
    v.codec_tag_string !== 'avc1' ||
    v.profile !== 'High' ||
    v.level !== (mac ? 40 : 41) ||
    v.width !== 1920 ||
    v.height !== 1080 ||
    v.pix_fmt !== 'yuv420p' ||
    v.field_order !== 'progressive' ||
    v.color_range !== 'tv' ||
    v.color_space !== 'bt709' ||
    v.color_primaries !== 'bt709' ||
    v.color_transfer !== 'bt709' ||
    v.avg_frame_rate !== '30/1' ||
    +v.nb_frames !== 750 ||
    !(Math.abs(Number(v.bit_rate) - (mac ? 11e6 : 50e6)) < 1e6) ||
    a.codec_name !== 'aac' ||
    a.profile !== 'LC' ||
    a.channels !== 2 ||
    +a.sample_rate !== 48000 ||
    !(Math.abs(Number(a.bit_rate) - (mac ? 256e3 : 384e3)) < 12000)
  ) {
    throw new Error(`Unexpected store encode: ${JSON.stringify(streams)}`);
  }
  console.log(`${filename}: ${v.bit_rate} bit/s H.264, ${a.bit_rate} bit/s AAC, ${statSync(video).size} bytes`);
}

mkdirSync(previews, { recursive: true });
const scratch = mkdtempSync(join(out, 'frames-'));
const { server, port } = await startServer();
let browser;
try {
  // ScreenCaptureKit holds still frames and WGC can drop frames. Sample playback time, not packet index.
  const lengths = {};
  for (const key of artwork ? [] : ['editor', 'trim', 'loop', 'studio']) {
    const take = join(native, `${key}.mp4`);
    const streams = probe(take);
    if (streams.length !== 1 || streams[0].codec_type !== 'video' || !(Number(streams[0].duration) >= 4)) {
      throw new Error(`Expected an isolated, silent window recording: ${take}`);
    }
    ffmpeg(
      '-i',
      take,
      '-an',
      '-vf',
      'fps=30:start_time=0,scale=in_color_matrix=bt709,format=rgb24',
      '-compression_level',
      '1',
      '-start_number',
      '0',
      join(scratch, `${key}-%d.png`)
    );
    lengths[key] = readdirSync(scratch).filter((s) => s.startsWith(key + '-')).length;
  }
  browser = await puppeteer.launch({ executablePath: findBrowser(), args: ['--force-color-profile=srgb'] });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/marketing/hype-video/src/release-30.js`);
  await page.evaluate(
    async (...args) => {
      const { prepare } = await import('../store/layout.js');
      window.store = await prepare(...args);
    },
    platform,
    basename(scratch),
    lengths
  );
  async function draw(kind, key, file, ...args) {
    const data = await page.evaluate((fn, n, extra) => window.store[fn](n, ...extra), kind, key, args);
    writeFileSync(file, Buffer.from(data, 'base64'));
  }

  const notes = ['Trailer title: Tiny Clips: Screenshots, video and GIFs', ''];
  for (const [i, key] of keys.entries()) {
    const source = join(scratch, `shot-${i}.png`);
    await draw('shot', key, source, artwork);
    if (review) continue;
    const [name, description] = captions[key];
    const filename = `${String(i + 1).padStart(2, '0')}-${name}.png`;
    notes.push(`${filename}: ${description}`);
    for (const width of widths) {
      const height = (width * 5) / 8;
      const folder = join(pack, 'screenshots', `${width}x${height}`);
      mkdirSync(folder, { recursive: true });
      png(source, join(folder, filename), width, height);
    }
  }
  sheet(join(scratch, 'shot-%d.png'), join(previews, `${artwork ? 'windows-artwork' : platform}.jpg`), 560, 350, 2, keys.length / 2);
  if (artwork) {
    console.log(`Captioned gallery artwork: ${pack}`);
  } else if (!mac) {
    const hero = join(scratch, 'hero.png');
    await draw('hero', 0, hero);
    if (review) png(hero, join(previews, 'hero-review.png'), 960, 540);
    else {
      png(hero, join(pack, 'super-hero.png'), 3840, 2160);
      writeFileSync(join(pack, 'listing.txt'), notes.join('\n') + '\n');
    }
  }
  if (!artwork && review) {
    for (const [i, f] of [0, 60, 150, 222, 380, 450, 603, 638, 741].entries()) {
      await draw('frame', f, join(scratch, `pose-${i}.png`));
    }
    sheet(join(scratch, 'pose-%d.png'), join(previews, `${platform}-poses.jpg`), 512, 288, 3, 3);
    console.log(`Contact sheets: ${previews}`);
  } else if (!artwork) {
    for (let f = 0; f < 750; f++) {
      if (f % 150 === 0) console.log(`${platform} frame ${f}/750`);
      await draw('frame', f, join(scratch, `${f}.png`));
    }
    encode(join(scratch, '%d.png'));
    png(video, join(pack, mac ? 'poster-5s.png' : 'thumbnail.png'), 1920, 1080, mac ? 5 : 18.5);
    ffmpeg(
      '-i',
      video,
      '-vf',
      'scale=1280:720:flags=lanczos',
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '21',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-t',
      '25',
      '-movflags',
      '+faststart',
      join(previews, `${platform}.mp4`)
    );
    console.log(`Delivery: ${pack}`);
  }
} finally {
  if (browser) await browser.close();
  server.close();
  rmSync(scratch, { recursive: true, maxRetries: 3 });
}
