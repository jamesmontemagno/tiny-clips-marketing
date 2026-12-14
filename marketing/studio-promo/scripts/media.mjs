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
  const info = execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path], {
    encoding: 'utf8',
  });
  return JSON.parse(info).streams;
}

function checkAudio(audio, duration) {
  if (
    audio?.codec_name !== 'aac' ||
    audio.channels !== 2 ||
    Number(audio.sample_rate) !== 48000 ||
    Math.abs(Number(audio.duration) - duration) > 0.05
  ) {
    throw new Error(`Expected ${duration} seconds of stereo 48 kHz AAC audio.`);
  }
}

export function mixCustomMusic(musicPath, foleyPath, outputPath, duration) {
  const track = streams(musicPath).find((s) => s.codec_type === 'audio');
  if (!track) throw new Error(`No audio stream found in ${musicPath}`);
  const fadeOut = Math.max(0, duration - 1.5);
  const filter = [
    `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${duration},afade=t=in:st=0:d=0.4,afade=t=out:st=${fadeOut}:d=1.5,volume=-6dB[m]`,
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[f][sc]`,
    `[m][sc]sidechaincompress=threshold=0.05:ratio=3:attack=12:release=180[md]`,
    `[md][f]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.88:attack=5:release=60[out]`,
  ].join(';');
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-xerror',
    '-n',
    '-stream_loop',
    '-1',
    '-i',
    musicPath,
    '-i',
    foleyPath,
    '-filter_complex',
    filter,
    '-map',
    '[out]',
    '-t',
    String(duration),
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    '-ar',
    '48000',
    '-ac',
    '2',
    '-map_metadata',
    '-1',
    '-movflags',
    '+faststart',
    outputPath,
  ]);
  return outputPath;
}

export function prepareFrames(assets, cache) {
  for (const [name, [w, h, count]] of Object.entries(clips)) {
    const file = join(assets, `${name}.mp4`);
    const [video, extra] = streams(file);
    if (
      extra ||
      video?.codec_type !== 'video' ||
      video.width !== w ||
      video.height !== h ||
      video.avg_frame_rate !== '30/1' ||
      Number(video.nb_frames) !== count
    ) {
      throw new Error(
        `${file}: expected only video, ${w}x${h}, ${count} frames at 30 fps. Check the sanitized excerpt.`
      );
    }
    const folder = join(cache, name);
    mkdirSync(folder, { recursive: true });
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-xerror',
      '-n',
      '-i',
      file,
      '-map',
      '0:v:0',
      '-an',
      '-vf',
      'fps=30,scale=out_range=pc:out_color_matrix=bt601,format=yuvj444p',
      '-q:v',
      '1',
      '-start_number',
      '0',
      join(folder, '%04d.jpg'),
    ]);
    if (readdirSync(folder).length !== count) throw new Error(`${name}: expected ${count} decoded frames.`);
  }
}

function verify(path, fps, seconds, audioLabel) {
  const [video, audio, extra] = streams(path);
  if (
    video?.codec_name !== 'h264' ||
    video.width !== 1920 ||
    video.height !== 1080 ||
    video.pix_fmt !== 'yuv420p' ||
    video.color_space !== 'bt709' ||
    video.avg_frame_rate !== `${fps}/1` ||
    Math.abs(Number(video.duration) - seconds) > 0.05 ||
    Number(video.nb_frames) !== Math.round(fps * seconds) ||
    extra ||
    (!audioLabel && audio)
  ) {
    throw new Error(`Unexpected format or duration: ${path}`);
  }
  if (audioLabel) checkAudio(audio, seconds);
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', path, '-map', '0', '-f', 'null', '-']);
  console.log(`${basename(path)}: verified ${seconds}s at ${fps} fps, ${audioLabel || 'silent'}.`);
}

export async function encode(render, part, path, { fps, seconds, audioPath, audioLabel }) {
  if (audioPath) {
    const [track, extra] = streams(audioPath);
    if (extra) throw new Error(`Unexpected extra track in ${audioPath}`);
    checkAudio(track, seconds);
  }
  const audio = audioPath ? ['-i', audioPath, '-map', '0:v:0', '-map', '1:a:0', '-c:a', 'copy'] : ['-an'];
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-xerror',
      '-n',
      '-f',
      'image2pipe',
      '-c:v',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      ...audio,
      '-vf',
      'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-color_range',
      'tv',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-colorspace',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      part === 'film' ? '15' : '13',
      '-g',
      String(fps * 2),
      '-map_metadata',
      '-1',
      '-map_chapters',
      '-1',
      '-movflags',
      '+faststart',
      path,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  );
  const totalFrames = Math.round(seconds * fps);
  async function* frames() {
    for (let i = 0; i < totalFrames; i++) {
      if (i % 300 === 0) console.log(`${part}: frame ${i}/${totalFrames}`);
      yield await render(part, i / fps, 'jpeg');
    }
  }
  // Wait for both ends of the pipe before cleaning up, including on a failed frame or encoder exit.
  const [exit, sent] = await Promise.allSettled([once(encoder, 'close'), pipeline(frames(), encoder.stdin)]);
  if (exit.status === 'rejected') throw exit.reason;
  if (sent.status === 'rejected') throw sent.reason;
  if (exit.value[0] !== 0) throw new Error(`ffmpeg failed: ${exit.value}`);
  verify(path, fps, seconds, audioPath ? audioLabel || 'stereo audio' : '');
}
