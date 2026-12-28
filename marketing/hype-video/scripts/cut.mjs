import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { compositionPath, projectDir } from './static-server.mjs';

export const release25 = process.argv.includes('--release-25');
export const release30 = process.argv.includes('--release-30');
export const drop = process.argv.includes('--drop');
if ([release25, release30, drop].filter(Boolean).length > 1) throw new Error('Select only one release cut.');
export const cinematic = release30 || drop;
const release = drop ? 'drop' : release30 ? 'release-30' : release25 ? 'release-25' : '';
export const pagePath = compositionPath.replace('index.html', `${release || 'index'}.html`);
export const outDir = join(projectDir, 'out', release);
export const outputName = drop ? 'tiny-clips-drop' : release30 ? 'tiny-clips-3.0-launch' : release25 ? 'tiny-clips-2.5-promo' : 'tiny-clips-hype';
export const audioFile = join(outDir, 'hype-beat.wav');

const config = new URL(`../src/${release || 'creative'}.js`, import.meta.url);
const sandbox = { window: {} };
runInNewContext(readFileSync(config, 'utf8'), sandbox);
export const creative = sandbox.window.HYPE_CREATIVE;
