// Inlines the fffuel SVG art so every ring, ray and confetti piece can be animated on its own.
// <div data-art="file.svg" data-parts="circle"> gets the file's markup; each matching part receives
// --i (index), --n (count), --r (stable pseudo-random 0-1) and, for confetti, its offset from the centre.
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
  const random = (i) => {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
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
      part.style.setProperty('--r', random(i + copy * 17).toFixed(3));
      const matrix = /matrix\(([^)]+)\)/.exec(part.getAttribute('transform') ?? '');
      if (matrix) {
        const [, , , , x, y] = matrix[1].split(',').map(Number);
        const size = parseFloat(part.getAttribute('width') ?? 0) / 2;
        part.style.setProperty('--tx', (x + size).toFixed(1));
        part.style.setProperty('--ty', (y + size).toFixed(1));
        part.style.setProperty('--dx', (x + size - 400).toFixed(1));
        part.style.setProperty('--dy', (y + size - 400).toFixed(1));
      }
    });
  }));
})();
