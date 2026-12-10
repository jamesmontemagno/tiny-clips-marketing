import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pipeline } from 'node:stream/promises';

// Width, height, and 30 fps frame count *after* removing off-shot pixels and unused footage.
const clips = {
  opening: [1920, 1020, 45],
  contrast: [1896, 1012, 68],
  toss: [560, 924, 101],
  chat: [1864, 1006, 219],
  marked: [1920, 1080, 116],
  sequence: [1920, 1020, 57],
  replay: [1920, 1080, 110],
};

function streams(path) {
  const info = execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path], { encoding: 'utf8' });
  return JSON.parse(info).streams;
}

function checkFoley(audio, duration) {
  if (audio?.codec_name !== 'aac' || audio.channels !== 2 || Number(audio.sample_rate) !== 48000 ||
      Number(audio.duration) !== duration) {
    throw new Error(`Expected ${duration} seconds of stereo 48 kHz AAC Foley.`);
  }
}

export function prepareFrames(assets, cache) {
  for (const [name, [w, h, count]] of Object.entries(clips)) {
    const file = join(assets, `${name}.mp4`);
    const [video, extra] = streams(file);
    if (extra || video?.codec_type !== 'video' || video.width !== w || video.height !== h ||
        video.avg_frame_rate !== '30/1' || Number(video.nb_frames) !== count) {
      throw new Error(`${file}: expected only video, ${w}x${h}, ${count} frames at 30 fps. Check the sanitized excerpt.`);
    }
    const folder = join(cache, name);
    mkdirSync(folder, { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-n', '-i', file, '-map', '0:v:0', '-an',
      '-vf', 'fps=30,scale=out_range=pc:out_color_matrix=bt601,format=yuvj444p',
      '-q:v', '1', '-start_number', '0', join(folder, '%04d.jpg')]);
    if (readdirSync(folder).length !== count) throw new Error(`${name}: expected ${count} decoded frames.`);
  }
}

function verify(path, fps, seconds, withSound) {
  const [video, audio, extra] = streams(path);
  if (video?.codec_name !== 'h264' || video.width !== 1920 || video.height !== 1080 ||
      video.pix_fmt !== 'yuv420p' || video.color_space !== 'bt709' ||
      video.avg_frame_rate !== `${fps}/1` || Number(video.duration) !== seconds ||
      Number(video.nb_frames) !== fps * seconds || extra || (!withSound && audio)) {
    throw new Error(`Unexpected format or duration: ${path}`);
  }
  if (withSound) checkFoley(audio, seconds);
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', path, '-map', '0', '-f', 'null', '-']);
  console.log(`${basename(path)}: verified ${seconds}s at ${fps} fps, ${withSound ? 'stereo Foley' : 'silent'}.`);
}

export async function encode(render, part, path, { fps, seconds, foley }) {
  if (foley) {
    const [track, extra] = streams(foley);
    if (extra) throw new Error(`Unexpected extra track in ${foley}`);
    checkFoley(track, seconds);
  }
  const audio = foley ? ['-i', foley, '-map', '0:v:0', '-map', '1:a:0', '-c:a', 'copy'] : ['-an'];
  const encoder = spawn('ffmpeg', [
    '-v', 'error', '-xerror', '-n', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps),
    '-i', 'pipe:0', ...audio,
    '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-color_range', 'tv', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', part === 'film' ? '15' : '13', '-g', String(fps * 2),
    '-map_metadata', '-1', '-map_chapters', '-1', '-movflags', '+faststart', path,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  async function* frames() {
    for (let i = 0; i < seconds * fps; i++) {
      if (i % 300 === 0) console.log(`${part}: frame ${i}/${seconds * fps}`);
      yield await render(part, i / fps, 'jpeg');
    }
  }
  // Wait for both ends of the pipe before cleaning up, including on a failed frame or encoder exit.
  const [exit, sent] = await Promise.allSettled([once(encoder, 'close'), pipeline(frames(), encoder.stdin)]);
  if (exit.status === 'rejected') throw exit.reason;
  if (sent.status === 'rejected') throw sent.reason;
  if (exit.value[0] !== 0) throw new Error(`ffmpeg failed: ${exit.value}`);
  verify(path, fps, seconds, Boolean(foley));
}
