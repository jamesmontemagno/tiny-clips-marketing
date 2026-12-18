// Inlines the fffuel SVG art so every ring, ray and hexagon can be animated on its own.
// <div data-art="file.svg" data-parts="circle"> gets the file's markup; each matching part receives
// --i (index) and --n (count).
(() => {
  const files = new Map();
  const load = (file) => {
    if (!files.has(file)) {
      files.set(file, fetch(`../assets/${file}`).then((res) => {
        if (!res.ok) throw new Error(`Could not load ${file}`);
        return res.text();
      }));
    }
    return files.get(file);
  };
  let copies = 0;
  window.__prepare = Promise.all([...document.querySelectorAll('[data-art]')].map(async (host) => {
    let markup = await load(host.dataset.art);
    const copy = ++copies;
    for (const [, id] of markup.matchAll(/\sid="([^"]+)"/g)) {
      markup = markup
        .replaceAll(`id="${id}"`, `id="${id}-${copy}"`)
        .replaceAll(`url(#${id})`, `url(#${id}-${copy})`)
        .replaceAll(`href="#${id}"`, `href="#${id}-${copy}"`);
    }
    host.innerHTML = markup;
    const parts = [...host.querySelectorAll(host.dataset.parts)];
    parts.forEach((part, i) => {
      part.style.setProperty('--i', i);
      part.style.setProperty('--n', parts.length);
    });
  }));
})();
