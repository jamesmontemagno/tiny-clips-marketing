export async function preview(seek, beat, duration, cut, command) {
  // The local static server does not serve byte ranges. A blob makes the entire score seekable.
  const wav = await fetch(`../out/${cut}/hype-beat.wav`);
  if (!wav.ok) throw new Error(`Missing ${cut} score (${wav.status}). Run npm run ${command}:preview.`);
  const player = new Audio(URL.createObjectURL(await wav.blob()));
  player.controls = true;
  player.setAttribute('aria-label', `Play or scrub ${document.title}`);
  player.addEventListener('error', () => document.body.append(`Audio playback failed: ${player.error.message}`));
  document.body.append(player);
  function tick() {
    seek(player.currentTime);
    if (!player.paused) requestAnimationFrame(tick);
  }
  player.addEventListener('play', tick);
  player.addEventListener('seeked', () => seek(player.currentTime));
  window.addEventListener('keydown', (event) => {
    if (event.target === player) return;
    if (event.code === 'Space') player.paused ? player.play() : player.pause();
    else if (event.code === 'ArrowRight') player.currentTime = Math.min(duration, player.currentTime + beat);
    else if (event.code === 'ArrowLeft') player.currentTime = Math.max(0, player.currentTime - beat);
    else return;
    event.preventDefault();
  });
}
