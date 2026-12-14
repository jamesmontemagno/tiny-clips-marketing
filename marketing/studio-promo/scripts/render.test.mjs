import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { mixCustomMusic, prepareFrames } from './media.mjs';

const root = resolve(import.meta.dirname, '..');

function scratch(t) {
  const out = join(root, 'out');
  mkdirSync(out, { recursive: true });
  const dir = mkdtempSync(join(out, 'test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('starter works without filmed UI and leaves the kit intact if the next headline cannot fit', (t) => {
  const dir = scratch(t);
  for (const path of [
    'Brief.json',
    'make-this-promo.tinyclips-plan.json',
    'scripts/render.mjs',
    'scripts/media.mjs',
    'src/stage.js',
    'assets/host',
    'assets/icon.png',
  ]) {
    cpSync(join(root, path), join(dir, path), { recursive: true });
  }
  const args = [join(dir, 'scripts', 'render.mjs'), 'starter'];
  const title = "Don't miss the cut.";
  execFileSync(process.execPath, [...args, title]);
  const [kit] = readdirSync(join(dir, 'out'));
  const files = join(dir, 'out', kit);
  assert.deepEqual(readdirSync(files).sort(), [
    'Brief.json',
    'end.mp4',
    'hook.mp4',
    'poster.png',
    'promo.tinyclips-plan.json',
  ]);
  const plan = JSON.parse(readFileSync(join(files, 'promo.tinyclips-plan.json'), 'utf8'));
  const brief = JSON.parse(readFileSync(join(files, 'Brief.json'), 'utf8'));
  assert.equal(plan.segments[0].script, title);
  assert.equal(brief.brief, title);
  assert.doesNotMatch(JSON.stringify([plan, brief]), /Blobby|Copilot/);

  const bad = spawnSync(process.execPath, [...args, 'W'.repeat(40)], { encoding: 'utf8' });
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Headline too wide/);
  assert.deepEqual(readdirSync(join(dir, 'out')), [kit]);
});

test('a replacement picture clip with an audio track fails before frame extraction', (t) => {
  const dir = scratch(t);
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-n',
    '-i',
    join(root, 'assets', 'opening.mp4'),
    '-i',
    join(root, 'assets', 'foley.m4a'),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-c',
    'copy',
    '-shortest',
    join(dir, 'opening.mp4'),
  ]);
  assert.throws(() => prepareFrames(dir, join(dir, 'frames')), /expected only video/);
});

test('custom music mixes cleanly with Foley to the exact trailer duration', (t) => {
  const dir = scratch(t);
  const tone = join(dir, 'custom.wav');
  const mixed = join(dir, 'mixed.m4a');
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-n',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=220:sample_rate=44100:duration=6',
    tone,
  ]);
  mixCustomMusic(tone, join(root, 'assets', 'foley.m4a'), mixed, 52.5);
  const info = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', mixed], { encoding: 'utf8' })
  );
  assert.equal(info.streams.length, 1);
  assert.equal(info.streams[0].codec_name, 'aac');
  assert.equal(info.streams[0].channels, 2);
  assert.equal(Number(info.streams[0].sample_rate), 48000);
  assert.ok(Math.abs(Number(info.streams[0].duration) - 52.5) <= 0.05);
});
