import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { launchBrowser } from './browser.mjs';
import { compositionPath, projectDir, startServer } from './static-server.mjs';
import { writeAmbientScore } from './ambient-audio.mjs';

const hash = (data) => createHash('sha256').update(data).digest('hex');
const sandbox = { window: {} };
runInNewContext(readFileSync(join(projectDir, 'src', 'creative.js'), 'utf8'), sandbox);
runInNewContext(readFileSync(join(projectDir, 'src', 'content.js'), 'utf8'), sandbox);
const { timeline } = sandbox.window.HYPE_CREATIVE;
const barSeconds = 240 / timeline.bpm;
const duration = timeline.bars * barSeconds;
const starts = Object.fromEntries(sandbox.window.HYPE_CONTENT.scenes.map(({ id, bar }) => [id, bar * barSeconds]));
const audio = join(projectDir, 'out', 'hype-beat.wav');
assert.ok(existsSync(audio), 'Run npm run audio before npm run check.');
const scratch = mkdtempSync(join(projectDir, 'out', 'score-check-'));
try {
  const generated = join(scratch, 'score.wav');
  writeAmbientScore(generated, timeline);
  const data = readFileSync(generated);
  assert.equal(hash(data), hash(readFileSync(audio)), 'The score must be reproducible, not stale.');
  assert.equal(data.readUInt32LE(40) / data.readUInt32LE(28), duration, 'The WAV must cover the whole film.');
  let peak = 0, tail = 0;
  for (let i = 44; i < data.length; i += 2) {
    const sample = Math.abs(data.readInt16LE(i));
    peak = Math.max(peak, sample);
    if (i > data.length - 1920) tail = Math.max(tail, sample);
  }
  assert.ok(peak > 6000 && peak < 28000, 'Music needs signal and AAC headroom.');
  assert.ok(tail < 100, 'The ending must resolve without a hard audio cut.');
} finally {
  rmSync(scratch, { recursive: true });
}

const { server, port } = await startServer();
let browser;
try {
  const mediaUrl = `http://127.0.0.1:${port}/marketing/hype-video/out/hype-beat.wav`;
  const range = await fetch(mediaUrl, { headers: { Range: 'bytes=0-15' } });
  assert.equal(range.status, 206, 'Media must support seeking via byte ranges.');
  assert.deepEqual(Buffer.from(await range.arrayBuffer()), readFileSync(audio).subarray(0, 16));
  const suffix = await fetch(mediaUrl, { headers: { Range: 'bytes=-16' } });
  assert.equal(suffix.status, 206);
  assert.deepEqual(Buffer.from(await suffix.arrayBuffer()), readFileSync(audio).subarray(-16));
  const invalidRange = await fetch(mediaUrl, { headers: { Range: 'bytes=999999999-' } });
  assert.equal(invalidRange.status, 416);
  browser = await launchBrowser();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${port}${compositionPath}?render`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true');
  assert.deepEqual(await page.evaluate(() => window.__problems), [], 'Composition/layout errors');
  const state = (time, selector, read) => page.evaluate(({ time, selector, read }) => {
    window.__seek(time);
    const node = document.querySelector(selector);
    if (!node) throw new Error(`Missing ${selector}`);
    if (read === 'text') return node.textContent;
    if (read === 'left') return parseFloat(node.style.left);
    return node.getAttribute(read);
  }, { time, selector, read });
  assert.notEqual(await state(starts.arrows + 2.3, '.scene[data-scene="arrows"] .drawn-arrow', 'd'), await state(starts.arrows + 5.8, '.scene[data-scene="arrows"] .drawn-arrow', 'd'), 'Bending must change arrow geometry.');
  assert.notEqual(await state(starts.details + .2, '.scene[data-scene="details"] .drawn-arrow', 'fill'), await state(starts.details + 1.5, '.scene[data-scene="details"] .drawn-arrow', 'fill'), 'Selected-arrow styling must affect the image.');
  const smallPointer = await state(starts.details + 4.5, '.scene[data-scene="details"] .placed-pointer', 'transform');
  const largePointer = await state(starts.details + 5.8, '.scene[data-scene="details"] .placed-pointer', 'transform');
  assert.notEqual(smallPointer, largePointer);
  assert.equal(smallPointer.split('scale')[0], largePointer.split('scale')[0], 'Pointer resizing must keep the tip fixed.');
  assert.match(await state(starts.plan + 6, '.scene[data-scene="plan"] .script-field', 'text'), /important thing/);
  assert.match(await state(starts.takes + 5.5, '.scene[data-scene="takes"] .take.selected strong', 'text'), /Take 2/);
  const demoInitial = await state(starts.timeline + .1, '.scene[data-scene="timeline"] [data-clip="1"]', 'left');
  const outroInitial = await state(starts.timeline + .1, '.scene[data-scene="timeline"] [data-clip="2"]', 'left');
  const demoFinal = await state(starts.timeline + 1.8, '.scene[data-scene="timeline"] [data-clip="1"]', 'left');
  const outroFinal = await state(starts.timeline + 1.8, '.scene[data-scene="timeline"] [data-clip="2"]', 'left');
  assert.ok(demoInitial > outroInitial && demoFinal < outroFinal, 'Reordering must change actual clip order.');
  assert.equal(await page.evaluate((time) => {
    window.__seek(time);
    return document.querySelector('.scene[data-scene="plan"] [data-export]').style.opacity;
  }, starts.plan + 5), '0.35', 'An empty plan must not offer export.');
  const dissolve = await page.evaluate((time) => {
    window.__seek(time);
    const scene = document.querySelector('.scene[data-scene="timeline"]');
    return [scene.querySelector('.presenter').style.opacity, scene.querySelector('.preview-art').style.opacity].map(Number);
  }, starts.timeline + 3);
  assert.ok(dissolve.every((opacity) => opacity > 0 && opacity < 1), 'Cross-Dissolve must blend two previews.');
  for (const [expected, time] of [...Object.entries(starts), ['intro', 6.5], ['annotation-title', starts.arrows - .02], ['studio-title', starts.plan - .02], ['outro', duration]]) {
    assert.deepEqual(await page.evaluate((t) => {
      window.__seek(t);
      return [...document.querySelectorAll('.scene')].filter((node) => node.style.visibility === 'visible').map((node) => node.dataset.scene);
    }, time), [expected], `Correct scene at ${time}s`);
  }
  for (const time of [starts['annotation-title'] + 1.4, starts.arrows + 5.8, starts.details + 5.4, starts['studio-title'] + 2, starts.plan + 4.3, starts.takes + 5.3, starts.timeline + 3.8]) {
    await page.evaluate((t) => window.__seek(t), time);
    const forward = hash(await page.screenshot());
    await page.evaluate(() => { window.__seek(window.__duration); window.__seek(0); });
    await page.evaluate((t) => window.__seek(t), time);
    assert.equal(hash(await page.screenshot()), forward, `Seek must be pixel-deterministic at ${time}s.`);
  }
  const badSeek = await page.evaluate(() => {
    try { window.__seek(NaN); return false; } catch (error) { return error instanceof TypeError; }
  });
  assert.ok(badSeek, 'Invalid seek times must fail explicitly.');
  assert.deepEqual(errors, [], 'Browser or asset errors');
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${port}${compositionPath}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__ready === true');
  const scrubTime = starts.takes + 5.3;
  await page.$eval('#preview-controls input', (slider, time) => {
    slider.value = String(time);
    slider.dispatchEvent(new Event('input'));
  }, scrubTime);
  assert.equal(await page.$eval('#stage', (node) => node.dataset.activeScene), 'takes', 'The preview scrubber must seek the film.');
  assert.ok(await page.$eval('#stage', (node) => {
    const r = node.getBoundingClientRect();
    return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight - 62;
  }), 'Preview must fit above its controls.');
  await page.locator('#preview-controls button').click();
  await page.waitForFunction((time) => Number(document.getElementById('stage').dataset.time) > time + .2, {}, scrubTime);
  await page.locator('#preview-controls button').click();
  assert.equal(await page.$eval('#preview-controls button', (node) => node.textContent), 'Play', 'Preview must pause.');
  assert.equal(await page.$('#problems'), null, 'Preview must not hide an audio/configuration error.');
  assert.deepEqual(errors, [], 'Preview asset/playback errors');
  console.log('Passed: original audio, layout/action states, reordering, dissolve, scene boundaries, and pixel-deterministic seeking.');
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
process.exit();
