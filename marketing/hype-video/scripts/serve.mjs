// Live preview with a scrubber and the soundtrack: npm run preview
import { startServer } from './static-server.mjs';
import { pagePath, release25, release30 } from './cut.mjs';
import { prepareStudioFrames } from './studio-media.mjs';
import { prepareShaderFrames } from './shader-frames.mjs';

if (release25) await prepareShaderFrames();
else if (!release30) await prepareStudioFrames();
const { port } = await startServer(Number(process.env.PORT ?? 4173));
console.log(`Tiny Clips hype video preview: http://127.0.0.1:${port}${pagePath}`);
console.log('Space plays/pauses, arrow keys step a beat. The selected soundtrack is generated before preview starts.');
