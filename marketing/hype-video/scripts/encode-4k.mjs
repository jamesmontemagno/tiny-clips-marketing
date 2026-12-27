// Runs in the page. A fresh, closed GOP bounds GPU memory and gives FFmpeg a seek point each second.
export async function encodeSecond(first, count) {
  const canvas = document.querySelector('canvas');
  const config = {
    width: canvas.width,
    height: canvas.height,
    framerate: 60,
    // Keep bitrate * framerate below 2^32 for Windows encoders.
    bitrate: 68_000_000,
    codec: 'avc1.640034',
    hardwareAcceleration: 'prefer-hardware',
    latencyMode: 'quality',
    avc: { format: 'annexb' },
  };
  if (!window.VideoEncoder || !(await VideoEncoder.isConfigSupported(config)).supported) {
    throw new Error('No 4K60 H.264 hardware encoder. Omit --gpu to use FFmpeg.');
  }
  const chunks = [];
  let failure;
  const timestamp = (n) => Math.round(n * 1e6 / 60);
  const encoder = new VideoEncoder({
    output(chunk) {
      // The elementary stream has no timestamps. Only mux it if decode and presentation order match.
      if (chunk.timestamp !== timestamp(chunks.length) || (!chunks.length && chunk.type !== 'key')) {
        failure = new Error(`Unexpected GPU frame at ${first + chunks.length}. Omit --gpu to use FFmpeg.`);
      }
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push(data);
    },
    error(error) { failure = error; },
  });
  try {
    encoder.configure(config);
    for (let i = 0; i < count; i++) {
      if (failure) throw failure;
      window.__seek((first + i) / 60);
      const frame = new VideoFrame(canvas, { timestamp: timestamp(i) });
      encoder.encode(frame, { keyFrame: i === 0 });
      frame.close();
      while (!failure && encoder.encodeQueueSize > 4) {
        await new Promise(resolve => encoder.addEventListener('dequeue', resolve, { once: true }));
      }
    }
    await encoder.flush();
    if (failure) throw failure;
    if (chunks.length !== count) throw new Error(`Expected ${count} GPU frames, got ${chunks.length}.`);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(new Blob(chunks));
    });
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
}
