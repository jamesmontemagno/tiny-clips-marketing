import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { cinematic, creative, drop, outDir, outputName } from './cut.mjs';

if (!cinematic) throw new Error('Use npm run launch:share or drop:share to package a 4K master.');
const master = join(outDir, `${outputName}-4k.mp4`);
const duration = creative.bars * 4 * 60 / creative.bpm;
const share = join(outDir, 'share');
const movie = join(share, `${outputName}.mp4`);
const cover = join(share, drop ? `${outputName}-cover.jpg` : 'tiny-clips-3.0-cover.jpg');
const title = drop ? 'Tiny Clips | DROP' : 'Tiny Clips 3.0 | Lift';

function check(file, width) {
  const { streams } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', file]));
  const video = streams.find(s => s.codec_type === 'video');
  const audio = streams.find(s => s.codec_type === 'audio');
  if (video?.codec_name !== 'h264' || video.width !== width || video.height !== width * 9 / 16 ||
      video.avg_frame_rate !== '60/1' || Number(video.nb_frames) !== duration * 60 ||
      audio?.codec_name !== 'aac' || audio.channel_layout !== 'stereo' || Number(audio.sample_rate) !== 48000 ||
      streams.some(s => Number(s.start_time) !== 0 || Number(s.duration) !== duration)) {
    throw new Error(`Expected a full ${duration}s ${width}x${width * 9 / 16} 60 fps H.264 film with stereo AAC: ${file}`);
  }
}

function ffmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-xerror', '-y', ...args], { stdio: 'inherit' });
}

check(master, 3840);
mkdirSync(share, { recursive: true });
ffmpeg([
  '-i', master, '-map', '0:v:0', '-map', '0:a:0', '-vf', 'scale=1920:1080:flags=lanczos+accurate_rnd,setsar=1',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-level:v', '4.2', '-refs', '4',
  '-g', '120', '-maxrate', '25M', '-bufsize', '45M', '-x264-params', 'aq-mode=3', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-video_track_timescale', '60000', '-c:a', 'copy', '-metadata', `title=${title}`,
  '-movflags', '+faststart', movie,
]);
check(movie, 1920);
ffmpeg([
  '-ss', '58.9', '-i', master, '-frames:v', '1',
  '-vf', 'scale=1440:810:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601:out_range=pc',
  '-pix_fmt', 'yuvj444p', '-q:v', '2', '-update', '1', cover,
]);
for (const file of [movie, cover]) console.log(`${file} (${statSync(file).size} bytes)`);
