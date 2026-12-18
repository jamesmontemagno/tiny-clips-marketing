import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { compositionPath, projectDir } from './static-server.mjs';

export const release25 = process.argv.includes('--release-25');
export const pagePath = release25 ? compositionPath.replace('index.html', 'release-25.html') : compositionPath;
export const outDir = join(projectDir, 'out', ...(release25 ? ['release-25'] : []));
export const audioFile = join(outDir, 'hype-beat.wav');

const config = new URL(release25 ? '../src/release-25.js' : '../src/creative.js', import.meta.url);
const sandbox = { window: {} };
runInNewContext(readFileSync(config, 'utf8'), sandbox);
export const creative = sandbox.window.HYPE_CREATIVE;
