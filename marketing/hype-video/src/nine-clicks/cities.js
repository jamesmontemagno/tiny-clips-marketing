import { mix, random, tau } from '../release-30/draw.js';

const cream = 0xffebbb,
  milk = 0xfff0da,
  amber = 0xffb433,
  ember = 0xd85135,
  ink = 0x203357,
  turquoise = 0x3aa5ab;

// Y up, Z down the flight path. Material IDs: 0 solid, 1 lit, 2 windows, 3 glass, 4 foliage.
export function cityMesh(city) {
  const r = random(301 + city),
    verts = [];
  const pick = (list) => list[Math.floor(r() * list.length)];
  function triangle(a, b, c, color, kind = 0) {
    const rgb = [(color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255];
    for (const p of [a, b, c]) verts.push(...p, ...rgb, kind);
  }
  function face(a, b, c, d, color, kind = 0) {
    triangle(a, b, c, color, kind);
    triangle(c, d, a, color, kind);
  }
  function wrap(a, b, color, kind = 0) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      face(a[i], a[j], b[j], b[i], color, kind);
      if (i && j) triangle(b[0], b[i], b[j], color, kind === 1 ? 1 : 0);
    }
  }
  function corners(x, y, z, w, d) {
    return [
      [x - w / 2, y, z - d / 2],
      [x + w / 2, y, z - d / 2],
      [x + w / 2, y, z + d / 2],
      [x - w / 2, y, z + d / 2],
    ];
  }
  function box(x, z, y, w, d, h, color, kind = 0, top = w, depth = d) {
    wrap(corners(x, y, z, w, d), corners(x, y + h, z, top, depth), color, kind);
  }
  function round(x, z, y, w, h, end, color, kind = 0, n = 16, depth = 1) {
    const rim = (y, size) =>
      Array.from({ length: n }, (_, i) => [
        x + size * Math.cos((tau * i) / n),
        y,
        z + size * depth * Math.sin((tau * i) / n),
      ]);
    wrap(rim(y, w), rim(y + h, end), color, kind);
  }
  function dome(x, z, y, w, h, color, kind = 0, ball = false, n = 16) {
    const steps = kind === 4 ? 3 : 6;
    for (let i = ball ? -steps : 0; i < steps; ++i) {
      const a = (i * tau) / (4 * steps),
        b = ((i + 1) * tau) / (4 * steps);
      round(x, z, y + h * Math.sin(a), w * Math.cos(a), h * (Math.sin(b) - Math.sin(a)), w * Math.cos(b), color, kind, n);
    }
  }
  function beam(a, b, d, color, kind = 0) {
    const axes = [0, 1, 2].sort((i, j) => Math.abs(b[i] - a[i]) - Math.abs(b[j] - a[j]));
    function end(p) {
      return [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([s, t]) => {
        const v = p.slice();
        v[axes[0]] += (s * d) / 2;
        v[axes[1]] += (t * d) / 2;
        return v;
      });
    }
    wrap(end(a), end(b), color, kind);
  }
  function street(x, z, w, d, h, modern = false) {
    const brick = pick([0xc36b52, 0xe87c55, 0xffc476, 0xeabf9f, 0xd88768, 0xfad79a]);
    const slate = pick([ink, 0x446098, 0x276283, 0x3960aa, 0x8ba3bc, 0x9d9495]);
    box(x, z, 0, w, d, h, modern ? slate : brick, modern ? 3 : 2);
    box(x, z, h, w + 0.5, d + 0.5, 0.48, modern ? ink : cream);
    if (modern) {
      box(x, z, h + 0.4, w * 0.71, d * 0.66, 1 + 3 * r(), slate);
      if (city >= 6) {
        const neon = pick([0xe948a4, 0xffac23, 0x1cf8ff]);
        box(x, z, h, w + 0.64, d + 0.66, 0.27, neon, 1);
        box(x - w * 0.4, z - d * 0.51, h * 0.21, 0.24, 0.19, h * 0.78, neon, 1);
      }
    } else {
      box(x, z, h + 0.5, w + 0.8, d + 0.64, 1.6, city === 3 ? ink : 0xa84736, 0, w * 0.8, city === 3 ? d * 0.55 : 0.18);
      box(x + w * 0.18, z, h, 1.11, 1.1, 3.13, brick);
      box(x, z, h * 0.46, w + 0.3, d + 0.37, 0.35, cream);
    }
  }
  function tree(x, z, h, color) {
    round(x, z, 0, h * 0.052, h * 0.7, h * 0.026, ink, 0, 5);
    dome(x, z, h * 0.68, h * 0.35, h * 0.38, color, 4, true, 7);
    dome(x + h * 0.22, z - 0.46, h * 0.49, h * 0.21, h * 0.27, color, 4, true, 6);
  }
  function arch(x, z, y, rx, ry, rim, d, color, n = 18) {
    for (let j = 0; j < n; j++) {
      function chunk(a) {
        return [
          [0, -0.5],
          [0, 0.5],
          [rim, 0.5],
          [rim, -0.5],
        ].map(([r, dz]) => [x + (rx + r) * Math.cos(a), y + (ry + r) * Math.sin(a), z + dz * d]);
      }
      wrap(chunk((j * tau) / (n * 2)), chunk(((j + 1) * tau) / (n * 2)), j % 5 === 2 ? 0xf2bd81 : color);
    }
  }
  function mast(x, z, y, h, w, color) {
    for (let i = 0; i < 6; i++)
      round(
        x,
        z,
        y + (i * h) / 6,
        w * (1 - i * 0.127),
        h / 6,
        w * (1 - (i + 1) * 0.127),
        i % 2 ? milk : color,
        city >= 6 ? 1 : 0,
        8
      );
    dome(x, z, y + h, w * 0.65, w * 0.65, 0xff344a, 1, true, 6);
  }
  function ships() {
    for (let i = 0; i < 9; i++) {
      const x = (16 + r() * 23) * (i % 2 ? -1 : 1),
        z = 40 + r() * 108,
        s = 0.49 + r() * 0.84;
      box(x, z, 0, 3 * s, s, 0.78 * s, milk, 0, 6.6 * s, 1.6 * s);
      triangle([x, s, z], [x - 3 * s, s, z], [x, s * 7, z], i % 3 ? cream : ember);
      triangle([x + 0.2, s, z], [x + 2.8 * s, s, z], [x + 0.2, s * 6, z], milk);
    }
  }
  function lattice(x, z, tokyo) {
    const heights = [0, 9, 14, 19, 24, 28, 34, 40, 46, 52];
    const widths = tokyo
      ? [12, 8, 6, 4.72, 3.76, 3.1, 2.51, 2.05, 1.61, 1.05]
      : [13, 8.36, 6.59, 4.69, 3.45, 2.7, 2.04, 1.46, 1.18, 0.94];
    for (let i = 0; i < heights.length - 1; i++) {
      const y = heights[i],
        w = widths[i],
        yy = heights[i + 1],
        v = widths[i + 1];
      const color = tokyo ? (i === 3 || i === 5 || i === 7 ? milk : 0xfe512e) : 0x704048;
      const base = corners(x, y, z, 2 * w, 2 * w),
        top = corners(x, yy, z, 2 * v, 2 * v);
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        const bar = 0.24 + w * 0.083;
        const A = base[j],
          B = top[j];
        beam(A, B, bar, color);
        beam([A[0], y, A[2] - bar * 0.57], [B[0], yy, B[2] - bar * 0.57], bar * 0.21, amber, 1);
        if (i < 2) {
          for (const end of [j, k]) {
            const pt = (arr, f) => arr[end].map((n, u) => mix(n, arr[end === j ? k : j][u], f));
            beam(pt(base, 0.163), pt(top, 0.18), bar * 0.7, color);
            beam(pt(base, 0), pt(top, 0.18), bar * 0.39, color);
            beam(pt(base, 0.163), pt(top, 0), bar * 0.39, color);
          }
        } else {
          beam(A, top[k], bar * 0.68, color);
          beam(base[k], B, bar * 0.68, color);
          beam(A, base[k], bar * 0.66, color);
        }
      }
      if ((tokyo ? [4, 7] : [2, 4, 8]).includes(i)) {
        const radius = 2 * w + 2.2;
        box(x, z, y - 0.8, radius, radius, tokyo ? 2.73 : 1.54, color, 3);
        box(x, z, y - 1, radius + 0.16, radius + 0.16, 0.35, tokyo ? milk : amber, 1);
      }
    }
    if (!tokyo) arch(x, z - 8, 0, 9.14, 10.98, 0.75, 1.4, 0x753949);
    box(x, z, 52, 3.46, 3.46, 1.61, tokyo ? ember : ink);
    mast(x, z, 53.6, tokyo ? 11 : 7, 0.57, tokyo ? ember : ink);
  }
  // Distant residential skyline and two receding shores. Leave the landmark's sight line open.
  for (let i = 0; i < 75; i++) {
    const x = -246 + i * 6.57;
    if (city === 2 && x > 0) continue;
    const z = 201 + r() * 85;
    const tall = [0, 6, 8].includes(city) ? 36 : 11;
    box(x, z, 0, 6 + r() * 11, 8 + r() * 9, 7 + r() * tall, pick([ink, 0x606e95, 0x6576a7]), 3);
  }
  if (city !== 2)
    for (const dir of [-1, 1]) {
      const curb = city === 5 ? 22 : city === 6 ? 65 : 43;
      box(dir * (curb + 34), 102, 0, 68, 194, 1.25, city >= 6 ? ink : 0x9e725d);
      box(dir * (curb + 0.44), 106, 1.25, 0.85, 207, 0.44, city >= 6 ? 0x7359e8 : cream);
      for (let i = 0; i < 17; i++) {
        const z = 23 + i * 10.3;
        if (dir > 0 && z > 94 && z < 178) continue;
        const h = ([0, 8].includes(city) ? 11 : 6) + r() * (dir > 0 && city === 0 ? 31 : city === 8 ? 19 : 10);
        street(dir * (curb + 10), z, 13, 10, h, [0, 6, 8].includes(city));
        if (city !== 5 && i % 2 === 0)
          tree(dir * (curb + 1), z, 5 + r() * 3, city === 1 ? 0xbc71ed : city === 7 ? 0xff94af : 0x43997d);
      }
    }
  switch (city) {
    case 0: {
      const x = 51,
        z = 145;
      for (const [y, w, h] of [
        [0, 26, 10],
        [10, 18, 7],
        [17, 13, 22],
        [39, 10, 6],
        [45, 7, 4],
        [49, 5, 4],
      ]) {
        box(x, z, y, w, w, h, 0xbac4ce, 3);
        for (let i = -3; i <= 3; i++) box(x + (w * i) / 7, z - w * 0.502, y, 0.26, 0.41, h, cream);
        box(x, z, y + h, w + 0.5, w + 0.5, 0.27, amber, 1);
      }
      round(x, z, 53, 1.72, 5, 1.65, cream, 3);
      mast(x, z, 58, 8, 0.45, ink);
      for (let i = 0; i < 33; i++) {
        const bx = r() * 168 - 53;
        if (Math.abs(bx - x) < 20) continue;
        street(bx, 135 + r() * 58, 7 + r() * 8, 12, 9 + r() * 24, true);
      }
      for (let i = 0; i < 22; i++) {
        const tx = (6 + r() * 18) * (i % 2 ? -1 : 1),
          tz = 19 + i * 4;
        box(tx, tz, 0, 2.4, 5.4, 1.4, amber);
        box(tx, tz, 1.4, 2.1, 3.8, 0.88, ink, 0, 1.71, 2.24);
        box(tx, tz, 2.27, 1.76, 2.26, 0.18, amber);
        box(tx, tz, 2.42, 0.46, 1, 0.42, milk, 1);
        for (const s of [-1, 1]) box(tx + s * 0.76, tz - 2.72, 0.8, 0.55, 0.06, 0.24, tx > 0 ? 0xfa5432 : milk, 1);
      }
      break;
    }
    case 1: {
      const x = 54,
        z = 153;
      box(x, z, 0, 91, 32, 1.68, milk);
      box(x, z, 0, 86, 27, 19, cream);
      box(x, z, 19, 89, 29, 2, milk);
      box(x, z, 18, 37, 28, 15, 0xe8bb87);
      for (const [dx, y, w, h] of [
        [-27, 24, 9, 9],
        [27, 24, 9, 9],
        [0, 36, 16, 16],
      ]) {
        round(x + dx, z, y - 4, w, 4, w, milk, 2);
        dome(x + dx, z, y, w, h, 0xfe8a20);
        for (let j = 0; j < 12; j++) {
          const a = (tau * j) / 12;
          const pt = (v) => [x + dx + Math.cos(v) * Math.cos(a) * w, y + Math.sin(v) * h, z + Math.cos(v) * Math.sin(a) * w];
          for (let k = 0; k < 6; k++) beam(pt((tau * k) / 24), pt((tau * (k + 1)) / 24), 0.34, cream);
        }
        round(x + dx, z, y + h, 1.34, 4, 0.46, ink);
      }
      for (let i = -7; i <= 7; i++) box(x + i * 5.43, z - 13.59, 6, 2.7, 1, 10, ink);
      box(x, z - 16, 0, 23, 5, 19, ink);
      dome(x, z - 15, 18, 11, 11, ink);
      for (const s of [-1, 1]) {
        for (const dx of [6, 12, 17, 34, 40]) round(x + s * dx, z - 24, 0, 1.57, 19, 1.34, milk);
        box(x + s * 15, z - 22, 19, 10, 10, 4, milk);
        box(x + s * 37, z - 21, 19, 11, 8, 3, milk);
      }
      arch(x, z - 26, 19, 12, 12, 3, 4, cream);
      box(x, z - 26, 17, 25, 3, 3, milk);
      for (let i = 0; i < 9; i++) tree(-26, 55 + 11 * i, 14, 0xc85ee1);
      break;
    }
    case 2: {
      for (const [x, z, w, h] of [
        [105, 172, 40, 19],
        [2, 151, 31, 22],
        [48, 147, 25, 51],
      ]) {
        round(x, z, 0, w, h * 0.43, w * 0.79, 0x966978, 0, 17);
        round(x, z, h * 0.43, w * 0.79, h * 0.44, w * 0.56, 0x976473, 0, 17);
        dome(x, z, h * 0.87, w * 0.56, h * 0.13, 0x55966b, 4);
        for (let j = 0; j < 19; j++)
          dome(x + (r() - 0.5) * 2 * w, z - w * 0.73, 0, 6 + r() * 8, 5 + r() * 8, 0x388962, 4, false, 7);
      }
      for (const k of [0, 0.7]) beam([2, 24, 151 + k], [48, 53, 147 + k], 0.13, ink);
      box(28, 149, 36, 3.27, 2.6, 2.11, milk, 3);
      box(28, 149, 35, 3.3, 2.6, 1, ember);
      box(28, 149, 38, 0.18, 0.14, 3, ink);
      box(48, 147, 51, 6, 4, 2, milk);
      box(-91, 105, 0, 77, 161, 0.51, cream);
      for (let j = 0; j < 12; j++) {
        const z = 32 + j * 11;
        street(-69, z, 13, 8, 11 + r() * 9, true);
        const top = 9 + 5 * r();
        beam([-55, 0, z], [-51, top, z], 0.56, ink);
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4;
          const pt = (d) => [-51 + Math.cos(a) * d, top + d * (0.6 - 0.21 * d), z + Math.sin(a) * d];
          beam(pt(0), pt(2.4), 1.31, 0x288655);
          beam(pt(2.4), pt(5), 0.83, 0x307454);
        }
      }
      ships();
      break;
    }
    case 3: {
      box(53, 147, 0, 74, 59, 1.34, cream);
      lattice(50, 145, false);
      for (let j = 0; j < 17; j++) tree(18 + j * 4, 119, 6.1, 0x45945c);
      for (let j = -3; j < 3; j++) arch(j * 18, 174, 0, 7.92, 6.47, 1.58, 9, cream);
      box(0, 174, 7.1, 134, 9, 2, milk);
      ships();
      break;
    }
    case 4: {
      const x = 20,
        z = 157;
      round(x, z, 0, 2.7, 40, 1.19, cream);
      dome(x, z, 40, 4.6, 4.44, 0x9bafc6, 3, true);
      round(x, z, 44, 1.97, 4, 1.62, ink);
      mast(x, z, 48, 21, 0.76, ember);
      for (const z of [119, 135])
        for (const k of [-26, -16, -7, 7, 16, 26]) {
          round(51 + k, z, 0, 2.2, 18, 1.68, cream);
          box(51 + k, z, 18, 4.73, 4, 1.35, milk);
        }
      for (const [y, w, h, d] of [
        [18.9, 61, 5, 20],
        [23.9, 63, 1, 21],
        [24.9, 55, 4, 17],
        [28.8, 57, 0.74, 18],
        [29.5, 13, 2, 16],
      ])
        box(51, 127, y, w, d, h, cream);
      for (let j = -12; j <= 12; j++) box(51 + 2.38 * j, 116.77, 20, 0.67, 1, 3, 0xd89957);
      for (const dx of [-4, -1.4, 1.4, 4]) {
        const x = 51 + dx;
        box(x, 123, 33.2, 1.36, 5, 1.7, turquoise);
        for (const a of [-1, 1]) box(x + 0.46 * a, 121, 31.2, 0.31, 0.3, 2.6, ink);
        round(x, 121, 34, 0.69, 2, 0.44, turquoise);
        box(x, 120.36, 35.2, 0.72, 1.65, 0.58, turquoise);
      }
      round(51, 126, 32, 1.09, 5, 0.54, turquoise);
      box(52, 125, 35, 0.14, 0.13, 5, ink);
      beam([51, 40, 125], [53, 40, 125], 0.62, turquoise);
      break;
    }
    case 5: {
      arch(0, 61, -1, 18, 14, 2.9, 5, cream, 30);
      for (const z of [58.5, 63.5]) {
        arch(0, z, -1, 20.4, 16.3, 0.56, 1, milk, 30);
        arch(0, z, -1, 21, 18.74, 0.47, 0.59, cream, 30);
        for (let i = -20; i <= 20; i++) round(i, z, Math.sqrt(1 - (i / 21) ** 2) * 16.7 - 1, 0.23, 2.45, 0.27, milk, 0, 7);
      }
      for (const s of [-1, 1]) {
        box(s * 22, 61, -1, 6, 7, 8, cream);
        for (let i = 0; i < 8; i++) {
          const z = 32 + 13.3 * i;
          for (let j = 0; j < 9; j++) round(s * 20, z, j * 0.56, 0.32, 0.56, 0.32, j % 2 ? milk : ember, 0, 8);
        }
      }
      box(28, 174, 0, 93, 56, 1.42, cream);
      box(46, 166, 0, 10, 10, 40, 0xc05639);
      box(46, 166, 40, 12, 12, 7, milk, 2);
      box(46, 166, 47, 12, 12, 4, ember);
      box(46, 166, 51, 12, 12, 13, 0x228481, 0, 0.18, 0.18);
      box(21, 170, 0, 32, 23, 15, cream, 2);
      round(21, 170, 15, 9, 7, 8.8, milk, 2);
      dome(21, 170, 22, 9, 11, 0x699dad);
      round(21, 170, 33, 1.72, 4, 0.74, cream);
      for (const [x, z] of [
        [-11, 41],
        [14, 74],
        [-13, 105],
        [8, 125],
      ]) {
        box(x, z, 0, 1.9, 10, 0.98, ink, 0, 2.2, 12);
        box(x, z, 1, 1.5, 5, 0.16, ember);
        round(x, z - 5.8, 0.84, 0.32, 1.2, 0.14, cream);
      }
      break;
    }
    case 6: {
      for (let j = 0; j < 29; j++) street(-79 + j * 8, 171 + r() * 44, 10.4, 9, 9 + r() * 23, true);
      for (let j = 0; j < 17; j++) round(79, 160, 3.4 * j, 9.55 - 0.18 * j, 3.4, 9.37 - 0.18 * j, 0x516ad4, 3, 14, 0.85);
      box(58, 159, 0, 10, 11, 42, 0x207a9f, 3, 14, 6);
      for (const s of [-1, 1]) beam([58 + s * 5.9, 42, 159], [58 + s * 6.9, 52, 159], 1.55, 0x39d7fe, 1);
      box(58, 159, 52, 16, 6, 1.38, 0x39d7fe, 1);
      const x = 34,
        z = 134;
      for (let j = 0; j < 3; j++) {
        const a = (j * tau) / 3;
        beam([x + 10 * Math.cos(a), 0, z + 10 * Math.sin(a)], [x, 18, z], 0.94, cream);
        round(x + 1.3 * Math.cos(a), z + 1.3 * Math.sin(a), 11, 0.64, 26, 0.65, 0xefb0ee);
      }
      for (const [h, w] of [
        [13, 6.6],
        [35, 5.94],
        [48, 2.1],
      ]) {
        dome(x, z, h, w, w, 0xfa419f, 3, true, 24);
        round(x, z, h - 0.38, w * 1.01, 0.59, w * 1.02, 0xff5993, 1);
      }
      round(x, z, 35, 1.23, 13, 0.53, milk);
      mast(x, z, 49, 10, 0.43, 0xff52a6);
      ships();
      break;
    }
    case 7: {
      const x = 62,
        z = 167;
      dome(x, z, 0, 36, 26, 0x245976, 4, false, 11);
      round(x, z, 24, 2.33, 21, 1.44, milk);
      round(x, z, 45, 1.8, 3, 5.35, 0x27aafa, 1);
      round(x, z, 48, 5.35, 5, 5.35, 0x217df6, 3);
      round(x, z, 53, 5.53, 1, 5.5, 0x81dcff, 1);
      mast(x, z, 54, 17, 0.81, ember);
      box(30, 121, 0, 42, 18, 9, cream);
      for (const i of [-1, 0, 1]) {
        box(30 + 10 * i, 111.88, 0, 5, 0.34, 4, ink);
        dome(30 + 10 * i, 111.88, 4, 2.5, 2.5, ink);
      }
      for (const y of [9, 17]) {
        const w = y === 9 ? 38 : 32;
        box(30, 121, y, w, 14, 4, 0xb92e48);
        for (let j = -4; j <= 4; j++) round(30 + j * w * 0.11, 113, y, 0.46, 4, 0.44, ember);
        box(30, 121, y + 4, w + 4, 17, 1.38, turquoise);
        box(30, 121, y + 5.38, w + 11, 25, 4.42, ink, 0, w - 4, 3);
        box(30, 121, y + 9.82, w - 3, 3, 0.52, cream);
        for (const s of [-1, 1]) {
          const x = 30 + (s * (w + 11)) / 2;
          beam([30, y + 5, 108.41], [x, y + 5.86, 108.41], 0.5, amber, 1);
          beam([x, y + 5.86, 108.41], [x + s * 3, y + 7.3, 107.4], 0.58, ink);
        }
      }
      for (const x of [-31, 46]) for (let j = 0; j < 7; j++) tree(x, 41 + j * 9, 11, 0xff7dbc);
      break;
    }
    case 8: {
      lattice(50, 151, true);
      for (const s of [-1, 1])
        for (let j = 0; j < 6; j++) {
          const x = s * 37,
            z = 35 + j * 10,
            c = pick([0x38ddef, 0xff3faa, 0xff7042]);
          box(x, z, 1, 4.1, 2, 11, ink);
          box(x, z - 1, 1.45, 3.78, 0.22, 10, c, 1);
          for (let k = 0; k < 5; k++) box(x, z - 1.24, 2 + k * 1.84, 2, 0.28, 1.02, k % 3 ? milk : ink);
        }
      for (let i = -3; i <= 3; i++) street(i * 11, 151, 10, 9, 10 + r() * 13, true);
      break;
    }
  }
  return new Float32Array(verts);
}
