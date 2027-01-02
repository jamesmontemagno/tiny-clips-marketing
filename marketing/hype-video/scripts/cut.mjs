import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { compositionPath, projectDir } from './static-server.mjs';

const films = {
  'release-30': { title: 'Tiny Clips 3.0 | Lift', coverTime: 58.9, command: 'launch', slug: '3.0-launch' },
  'release-31': { title: 'Tiny Clips 3.1 | Multiball', coverTime: 23.3, command: 'multiball', slug: '3.1-multiball' },
  'mobile-beta': { title: 'Tiny Clips goes mobile | Blue Hour', coverTime: 18.75, command: 'mobile-beta' },
  'web-editor': { title: 'Tiny Clips on the web | Shortcut', coverTime: 18.75, command: 'web-editor' },
  drop: { title: 'Tiny Clips | DROP', coverTime: 58.9, command: 'drop' },
  'pop-off': { title: 'Tiny Clips | POP OFF', coverTime: 44, command: 'pop-off' },
  'inside-icon': { title: 'Tiny Clips | Inside the Icon', coverTime: 73, command: 'inside-icon', shareCrf: 21.5 },
  'hello-show': { title: 'Tiny Clips | The Hello Show', coverTime: 43.75, command: 'hello-show' },
  'nine-clicks': { title: 'Tiny Clips | Around the World in Nine Clicks', coverTime: 42.25, command: 'nine-clicks', shareCrf: 21 },
};
const cuts = ['release-25', ...Object.keys(films)].filter(name => process.argv.includes(`--${name}`));
if (cuts.length > 1) throw new Error('Select only one release cut.');
const release = cuts[0] ?? '';
export const release25 = release === 'release-25';
export const release30 = release === 'release-30';
export const drop = release === 'drop';
export const popOff = release === 'pop-off';
export const film = films[release];
export const cinematic = Boolean(film);
export const pagePath = compositionPath.replace('index.html', `${release || 'index'}.html`);
export const outDir = join(projectDir, 'out', release);
export const outputName = `tiny-clips-${film?.slug ?? (release25 ? '2.5-promo' : release || 'hype')}`;
export const audioFile = join(outDir, 'hype-beat.wav');

const config = new URL(`../src/${release || 'creative'}.js`, import.meta.url);
const sandbox = { window: {} };
runInNewContext(readFileSync(config, 'utf8'), sandbox);
export const creative = sandbox.window.HYPE_CREATIVE;
