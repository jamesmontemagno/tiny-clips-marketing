import { clip, disc, glow, gradient, group, line, mix, path, random, rect, symbol, tau, text } from './draw.js';

// Alpine is the sample app being recorded. Its four-second cycle also runs in the GIF and PiP.
const horizon = 750;
const sunX = 1275;
export const switchX = 1710;
export const switchY = 127;

function skyline(points, seed, rugged) {
  const r = random(seed);
  const ridge = [points[0]];
  function split(a, b) {
    const dx = b[0] - a[0];
    if (Math.abs(dx) < 3) {
      ridge.push(b);
      return;
    }
    const f = 0.35 + r() * 0.3;
    const mid = [mix(a[0], b[0], f), mix(a[1], b[1], f) + (r() - 0.48) * rugged * Math.sqrt(Math.abs(dx))];
    split(a, mid);
    split(mid, b);
  }
  for (let i = 1; i < points.length; i++) split(points[i - 1], points[i]);
  return ridge;
}
function polygon(points) {
  const p = new Path2D();
  for (const [x, y] of points) p.lineTo(x, y);
  p.closePath();
  return p;
}

function peak(c, night, x, y, w, h, seed) {
  const r = random(seed),
    dir = x < sunX ? 1 : -1;
  const shadow = night ? ['#334c86', '#274782', '#6785ba'] : ['#7663a7', '#6365be', '#e09aba'];
  const light = night ? ['#bafaff', '#607fbc', '#9376c9'] : ['#ffd3bd', '#fe9091', '#aa7fa3'];
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  const ridge = skyline(
    [
      [-w, h],
      [-w * 0.55, h * 0.32],
      [-w * 0.39, h * 0.46],
      [-w * 0.18, h * 0.13],
      [-w * 0.1, h * 0.16],
      [0, 0],
      [w * 0.14, h * 0.32],
      [w * 0.29, h * 0.34],
      [w * 0.47, h * 0.63],
      [w * 0.6, h * 0.53],
      [w, h],
    ],
    seed,
    3.5
  );
  const perimeter = polygon([...ridge, [w, h + 80], [-w, h + 80]]);
  c.clip(perimeter);
  rect(c, -w, -h / 2, 2 * w, 2 * h, 0, gradient(c, 0, 0, 0, h, ...shadow));
  const face = gradient(c, 0, 0, w * 0.36, h, ...light);
  for (const [offset, top, reach] of [
    [-0.55, 0.26, 0.28],
    [-0.18, 0.04, 0.09],
    [0, 0, 0.55],
    [0.6, 0.42, 0.43],
  ]) {
    const l = w * offset,
      t = h * top;
    const crag = skyline(
      [
        [l, t],
        [l + 0.025 * w, t + 0.105 * h],
        [l - 0.015 * w, t + 0.18 * h],
        [l + 0.077 * w, t + 0.42 * h],
        [l + 0.058 * w, t + 0.5 * h],
        [l + reach * w * 0.6, h],
      ],
      seed,
      1.65
    );
    path(c, polygon([[l, -75], ...crag, [l + reach * w, h], [l + 0.55 * reach * w, h * 0.24]]), face);
  }
  for (let j = 0; j < 190; ++j) {
    const index = Math.floor(r() * ridge.length),
      [l, t] = ridge[index];
    const height = h * ((1 - Math.min(1, t / h)) * (0.11 + r() ** 1.55 * 0.62));
    const rel = l / w;
    const onLight = (l > 0 && rel < 0.49) || (rel > -0.56 && rel < -0.46) || rel > 0.6;
    const len = height * (onLight ? 0.23 + r() * 0.48 : -0.2 - r() * 0.86);
    const d = len * (r() * 0.24 + 0.015);
    const ice = t < h * 0.31 && r() < 0.63;
    const color = ice ? (onLight ? '#fffdfca5' : '#bdbdf77e') : r() > 0.3 ? '#20198230' : '#ffdfdd21';
    path(
      c,
      polygon([
        [l, t - 4],
        [l + len * 0.28, t + height * 0.35],
        [l + len * 0.18, t + height * 0.31],
        [l + len, t + height],
        [l + len * 0.34 + d, t + height * 0.4],
        [l + len * 0.43 + d, t + height * 0.46],
        [l + d, t - 4],
      ]),
      color
    );
  }
  c.restore();
}

function pine(c, x, y, h, color, r) {
  const p = new Path2D();
  p.rect(x - h * 0.009, y - h * 0.66, h * 0.018, h * 0.7);
  for (const side of [-1, 1]) {
    p.moveTo(x, y - h);
    for (let z = 0.11; z < 0.98; z += 0.013 + r() * 0.045) {
      const dx = h * (0.02 + z * (0.06 + r() * 0.12)) * side;
      p.lineTo(x + dx * 0.25, y + h * (z - 1.065));
      p.lineTo(x + dx * 0.65, y + h * (z - 1.02));
      p.lineTo(x + dx * 0.91, y + h * (z - 1.03));
      p.lineTo(x + dx * 0.79, y + h * (z - 1.014));
      p.lineTo(x + dx, y + h * (z - 1));
      p.lineTo(x + dx * 0.44, y + h * (z - 0.987));
    }
    p.lineTo(x, y);
    p.closePath();
  }
  path(c, p, color);
}

function bank(c, shape, tall, color, seed, depth) {
  const r = random(seed),
    a = skyline(shape, seed, tall < 22 ? 0.65 : 1.32);
  path(c, polygon([...a, [a.at(-1)[0], depth], [a[0][0], depth]]), color);
  for (const [x, y] of a) {
    const h = Math.min(1, (depth - y) / 38) * tall * (0.18 + 0.84 * r() ** 2);
    if (h > 27) pine(c, x, y + 2, h, color, r);
    else if (h > 0)
      path(
        c,
        polygon([
          [x - h * 0.14, y + 2],
          [x, y - h],
          [x + h * 0.18, y + 2],
        ]),
        color
      );
  }
}

function sky(c, dark) {
  const r = random(907);
  const colors = dark
    ? ['#080e37', '#102463', '#2753af', '#556de5', '#cb81c2']
    : ['#344eb4', '#9583ee', '#ff9493', '#ffcd7b', '#ffaf6c'];
  rect(c, -100, 0, 2120, horizon, 0, gradient(c, 0, 0, 0, horizon, ...colors));
  glow(c, 350, 430, 890, 400, dark ? '#9727ef50' : '#ff406835');
  if (dark) {
    c.save();
    c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 2; ++i) {
      for (let x = -90; x < 1970; x += 2) {
        const y = 298 - Math.sin(x / 270 + i) * 111 + Math.sin(x / 125) * 54 + i * 49 - x * 0.11;
        const h = 243 + Math.sin(x / 160) * 150 + 58 * r();
        const streak = gradient(c, 0, y - h, 0, y + 24, '#245db700', '#4b55e91d', '#06ffcb2a', '#09eebb77', '#11ffcf00');
        c.globalAlpha = 0.54 + 0.14 * Math.sin(x / 12) + 0.26 * Math.sin(x / 136 + i);
        rect(c, x, y - h, 2, h + 24, 0, streak);
      }
    }
    c.restore();
    for (let i = 0; i < 3000; ++i) disc(c, r() * 2100 - 90, Math.pow(r(), 1.36) * 583, 0.29 + r() ** 6 * 1.76, '#f1edff9a');
    for (let i = 0; i < 25; ++i) {
      const x = r() * 1920,
        y = r() * 490;
      glow(c, x, y, 18, 18, '#b8d4ff7c');
      path(c, `M${x - 7} ${y}l6 -1 1 -7 1 7 6 1 -6 1 -1 7 -1 -7Z`, '#fef7f5cc');
    }
  }
  const y = dark ? 351 : 437;
  glow(c, sunX, y, 740, 540, dark ? '#71ffff87' : '#ffe898df');
  glow(c, sunX, y, 223, 226, dark ? '#78f0ffc0' : '#ffeb8ceb');
  disc(c, sunX, y, dark ? 68 : 86, dark ? '#f1ffff' : '#fffad9');
  if (!dark) {
    glow(c, sunX, y, 650, 10, '#fffeab55');
    glow(c, sunX, y, 104, 104, '#fffeefcf');
  }
  const cloud = dark ? '#99b8ee38' : '#fff7d372';
  for (const [x, y, w, h] of [
    [1980, 141, -594, 54],
    [1408, 427, 520, 35],
    [1030, 514, 192, 15],
    [-130, 200, 764, 46],
    [890, 241, -253, 23],
    [1541, 349, 293, 19],
  ]) {
    for (let j = 0; j < 16; ++j) {
      const u = 1 - r() ** 2,
        px = x + w * (1 - u) * 0.85,
        py = y + r() * h * 0.5;
      const len = w * u * (0.47 + 0.52 * r()),
        ht = h * (0.1 + r() ** 4 * 0.46);
      path(
        c,
        `M${px} ${py}q${len * 0.2} ${-ht} ${len} ${ht * 0.42}q${-len * 0.8} ${ht * 0.64} ${-len} ${-ht * 0.42}Z`,
        gradient(c, px, 0, px + len, 0, `${cloud.slice(0, 7)}00`, cloud)
      );
    }
  }
}

function valley(c, dark, res) {
  sky(c, dark);
  const hills = dark ? ['#5555a3', '#524298', '#272778', '#1b2358'] : ['#cb80a1', '#9566bb', '#5657a5', '#253e83'];
  const distant = skyline(
    [
      [-90, 510],
      [359, 417],
      [622, 567],
      [767, 491],
      [1077, 652],
      [1351, 525],
      [1433, 572],
      [1823, 477],
      [2000, 531],
    ],
    11,
    3.4
  );
  path(c, polygon([...distant, [2020, 750], [-89, 750]]), hills[0]);
  for (const [x, y, w] of [
    [967, 537, 400],
    [467, 411, 470],
    [1514, 426, 523],
    [190, 315, 599],
    [1849, 251, 556],
  ])
    peak(c, dark, x, y, w, 750 - y, x);
  bank(
    c,
    [
      [-55, 520],
      [446, 625],
      [612, 581],
      [1030, 696],
      [1326, 614],
      [1659, 666],
      [1970, 413],
    ],
    10,
    hills[1],
    149,
    750
  );
  glow(c, 1218, 665, 789, 133, dark ? '#c6b3ff7c' : '#ffd299c0');
  bank(
    c,
    [
      [-57, 464],
      [315, 582],
      [474, 662],
      [631, 642],
      [1249, 739],
      [1498, 676],
      [1655, 589],
      [1740, 617],
      [1990, 528],
    ],
    18,
    hills[2],
    23,
    750
  );
  c.save();
  c.globalCompositeOperation = 'screen';
  for (const x of [220, 306, 653, 842, 1015, 1324, 1388]) {
    path(
      c,
      polygon([
        [sunX, 430],
        [x, 750],
        [x + ((x % 3) + 1) * 36, 750],
      ]),
      gradient(c, 0, 466, 0, 750, '#fffad700', dark ? '#abafff09' : '#ffefbf19')
    );
  }
  c.restore();
  glow(c, sunX, 732, 821, 104, dark ? '#e2b5ec73' : '#ff9c89b8');
  bank(
    c,
    [
      [-64, 602],
      [248, 642],
      [448, 681],
      [627, 732],
      [760, 725],
      [1011, 744],
      [1304, 748],
      [1649, 706],
      [1902, 618],
      [1984, 622],
    ],
    32,
    hills[3],
    42,
    752
  );
  glow(c, 1194, 743, 760, 43, dark ? '#d4d4ff55' : '#f1c4cb90');
  const r = random(551);
  for (let i = 0; i < 136; ++i) {
    const x = 670 + (i % 3) * 268 + r() ** 2 * 176;
    const y = horizon - 3 - r() ** 4 * 20;
    if (dark) glow(c, x, y, 8, 5, '#fdb77c98');
    rect(c, x, y, r() * 3.8, 0.65 + r(), 0, dark ? '#ffda8a' : '#fff6dc85');
  }

  c.save();
  c.translate(0, horizon);
  c.scale(1, -0.78);
  c.drawImage(c.canvas, 0, 0, 2048 * res, horizon * res, -64, -horizon, 2048, horizon);
  c.restore();
  rect(
    c,
    -64,
    horizon,
    2048,
    330,
    0,
    gradient(
      c,
      0,
      horizon,
      0,
      1080,
      ...(dark ? ['#5376da6d', '#136cafa6', '#11183bd6'] : ['#e1a9dd7e', '#6765bf84', '#17296be1'])
    )
  );
  glow(c, sunX, 838, 135, 296, dark ? '#b9edff5a' : '#ffbe9390');
  for (let i = 0; i < 1200; ++i) {
    const d = r() ** 2;
    const y = 751 + d * 330;
    const x = -64 + r() * 2024,
      len = (0.15 + r()) * (6 + 64 * d);
    line(c, x, y, x + len, y, r() < 0.48 ? '#f4e1fe24' : '#09174431', 0.8 + 1.5 * d);
  }
}

function shores(c, night) {
  const blue = night ? '#0b1842' : '#102665';
  bank(
    c,
    [
      [1164, 800],
      [1361, 784],
      [1422, 770],
      [1665, 713],
      [1823, 628],
      [1990, 571],
    ],
    66,
    blue,
    456,
    802
  );
  bank(
    c,
    [
      [-78, 611],
      [147, 687],
      [253, 661],
      [452, 784],
      [836, 812],
    ],
    84,
    blue,
    391,
    815
  );
  glow(c, 443, 809, 398, 21, night ? '#608bff58' : '#c599df71');
  glow(c, 1568, 796, 440, 20, night ? '#85acff51' : '#f7aec367');
  const trees = night ? '#070f31' : '#0c1850';
  bank(
    c,
    [
      [-101, 767],
      [194, 794],
      [389, 898],
      [622, 921],
    ],
    97,
    trees,
    334,
    922
  );
  for (const [x, y, len] of [
    [1210, 803, 601],
    [1489, 811, 553],
    [1344, 819, 765],
    [239, 818, 547],
    [127, 823, 599],
    [302, 833, 339],
    [267, 924, 344],
    [300, 935, 233],
  ]) {
    line(c, x, y, x + len, y, `${trees}67`, 3.7);
  }
}

function foreground(c, dark) {
  const color = dark ? '#050c24' : '#080f35';
  bank(
    c,
    [
      [-123, 761],
      [310, 1032],
      [570, 1082],
    ],
    99,
    color,
    135,
    1170
  );
  bank(
    c,
    [
      [1243, 1124],
      [1516, 1045],
      [1634, 938],
      [1748, 958],
      [1832, 848],
      [2040, 734],
    ],
    144,
    color,
    829,
    1172
  );
  for (const [x, y, h] of [
    [1722, 1029, 272],
    [1824, 982, 337],
    [1910, 962, 509],
    [1981, 956, 455],
    [-32, 948, 390],
    [27, 950, 298],
    [115, 968, 239],
    [242, 1010, 159],
  ]) {
    pine(c, x, y, h, color, random(y));
  }
}

const gore = (f) => `M0 -166C${86 * f} -166 ${144 * f} -104 ${144 * f} -28C${144 * f} 43 ${65 * f} 92 ${32 * f} 158`;
function balloon(c, dark) {
  c.translate(155, 190);
  const colors = dark
    ? [
        ['#7a2869', '#ff5942', '#ffb24f'],
        ['#fa766c', '#ffdc79', '#fff1ad'],
      ]
    : [
        ['#ff4560', '#ec204a', '#841443'],
        ['#ffdf6b', '#ffbc39', '#f57a2e'],
      ];
  for (const side of [-1, 1])
    for (const x of [15, 28]) line(c, x * side, 149, 16 * side, 202, dark ? '#c87a64' : '#481d49', 1.5);
  glow(c, 0, 172, 48, 40, dark ? '#ffba41d0' : '#ffb4257b');
  path(c, 'M-5 181Q-4 161 0 158Q7 177 4 181Z', '#fffad2');
  rect(c, -6, 180, 12, 9, 2, '#221530');
  path(c, 'M-21 198H21L17 220H-17Z', gradient(c, -20, 0, 20, 0, '#331833', '#78273d', '#e67f3d'));
  rect(c, -21, 195, 42, 6, 2, '#422145');
  for (const y of [207, 213, 219]) line(c, -16, y, 16, y, '#330c284d', 0.9);
  for (const x of [-11, 10]) line(c, x, 202, x, 219, '#201634', 2);
  const envelope = new Path2D(`${gore(1)} H-32C-65 92 -144 43 -144 -28C-144 -104 -86 -166 0 -166Z`);
  c.save();
  c.clip(envelope);
  const rainbow = colors.map((col) => gradient(c, 0, -160, 0, 128, ...col));
  for (let i = 0; i < 9; ++i) {
    const f = -Math.cos(Math.PI * (i / 9));
    path(c, `${gore(f)} H149 V-168 H0Z`, rainbow[i === 4 || i === 1 || i === 7 ? 1 : 0]);
    path(c, gore(f), null, '#53123f22', 5);
    path(c, gore(f + 0.023), null, '#fff0bd42', 1);
    path(c, gore(f + 0.048), null, '#ffe9ba1e', 8);
  }
  for (let k = 0; k < 14; k++) {
    const y = -156 + 24 * k;
    path(c, `M-160 ${y + 4}Q0 ${y - 33} 160 ${y + 4}`, null, '#76224927', 0.86);
  }
  rect(
    c,
    -147,
    -168,
    294,
    326,
    0,
    gradient(c, -142, 0, 141, 0, '#2e105678', '#2e10562f', '#ea5a4400', dark ? '#ffc1fb1a' : '#ffed8b99')
  );
  glow(c, 94, -114, 137, 146, dark ? '#acb9ff75' : '#ffe7a275');
  path(c, envelope, null, gradient(c, -143, 68, 143, -63, '#ca54d45e', '#ffc37f68', '#fffedfd6'), 7);
  path(c, 'M-49 132Q0 127 49 132L32 162H-32Z', gradient(c, -34, 0, 32, 0, '#251436', '#6c202d', '#e03f36'));
  if (dark) glow(c, 0, 155, 115, 110, '#fff86688');
  c.restore();
}

function control(c, dark) {
  group(c, switchX, switchY, 1, 0, 1, () => {
    rect(c, -108, -47, 216, 94, 47, '#0c163caa', '#e0edff6e', 2);
    rect(c, -100 + 98 * dark, -39, 102, 78, 38, '#fdfaff');
    symbol(c, 'sun', -49, 0, 48, dark > 0.5 ? '#fce8c1' : '#2a1b4e', 1.8);
    symbol(c, 'moon', 49, 0, 45, dark > 0.5 ? '#172456' : '#d8ddff', 1.8, dark > 0.5);
  });
  path(c, 'M84 146l34 -50 33 50h-25l-9 -12m23 -10 10 -15 24 37', null, '#ffffffe5', 4.5);
  text(c, 'Alpine', 194, 121, 49, '#ffffffed', 540, 'left', -0.012);
}

function raster(w, h, scale, draw) {
  const canvas = new OffscreenCanvas(w * scale, h * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  draw(c);
  return canvas.transferToImageBitmap();
}

export function makeAlpine(res) {
  const looks = [false, true].map((dark) => ({
    valley: raster(2048, 1080, res, (c) => {
      c.translate(64, 0);
      valley(c, dark, res);
    }),
    banks: raster(2048, 624, res, (c) => {
      c.translate(64, -456);
      shores(c, dark);
    }),
    front: raster(2112, 690, res, (c) => {
      c.translate(96, -390);
      foreground(c, dark);
    }),
    envelope: raster(310, 430, 3, (c) => balloon(c, dark)),
  }));
  const r = random(390);
  const ripples = Array.from({ length: 106 }, () => {
    const d = r() ** 2;
    return [sunX + (r() - 0.61) * (25 + d * 140), 751 + d * 344, 5 + r() ** 2 * (10 + 54 * d), 1 + d * 2.4];
  });
  function draw(c, t, night) {
    const a = (t * tau) / 4;
    const drift = Math.sin(a),
      height = Math.cos(a);
    for (const index of night === 1 ? [1] : night === 0 ? [0] : [0, 1]) {
      const art = looks[index];
      c.save();
      if (index) c.globalAlpha *= night;
      c.drawImage(art.valley, -64 + 4 * drift, 0, 2048, 1080);
      for (const [x, y, l, h] of ripples) {
        const light = Math.cos(a * 2 + y) * 0.44 + 0.56;
        line(c, x + 4 * drift - l * light, y, x + 4 * drift + l * light, y, index ? '#bfffffac' : '#fff099cf', h * light);
      }
      c.drawImage(art.banks, -64 - 16 * drift, 456, 2048, 624);
      const flight = (x, y, k, roll, opacity) =>
        group(c, x, y, k, roll, opacity, () => {
          if (index) glow(c, 0, 62, 252, 264, '#ff864b48');
          c.drawImage(art.envelope, -155, -190, 310, 430);
        });
      flight(1035 + 5 * height, 579 - 8 * drift, 0.085, 0, 0.84);
      flight(1449 - 12 * drift, 316 + 16 * height, 0.19, -0.034, 0.84);
      flight(418 + 14 * height, 562 + 20 * drift, 0.24, 0.027, 0.94);
      flight(649 + 60 * drift, 415 - 46 * height, 1 + 0.04 * height, -0.042 * height, 1);
      c.drawImage(art.front, -96 - 63 * drift, 390, 2112, 690);
      c.restore();
    }
    for (let i = 0; i < 7; i++) {
      const x = 905 + 48 * drift + i * 24;
      const y = 464 - 14 * height - 6 * i + 17 * Math.sin(i * 4);
      const f = Math.sin(6 * a + i) * 4;
      path(c, `M${x - 7} ${y + f}q5 -2 7 ${1 - f}q4 -4 8 ${f - 3}`, null, '#2b164eaa', 1.7);
    }
  }

  function screen(c, t, night = 0, ui = true) {
    draw(c, t, night);
    if (ui) control(c, night);
  }
  function view(c, x, y, w, h, t, night = 0, r = 0, ui = true) {
    const s = Math.max(w / 1920, h / 1080);
    clip(c, x, y, w, h, r, () => group(c, x + w / 2 - 960 * s, y + h / 2 - 540 * s, s, 0, 1, () => screen(c, t, night, ui)));
  }
  function finale(c, t) {
    const art = looks[1];
    c.save();
    c.translate(0, 236);
    const drift = Math.sin(t * 0.46);
    c.drawImage(art.valley, -64, 0, 2048, 1080);
    c.drawImage(art.banks, -64 - 12 * drift, 456, 2048, 624);
    c.drawImage(art.front, -96 - 21 * drift, 390, 2112, 690);
    c.globalCompositeOperation = 'destination-in';
    rect(c, 0, 0, 1920, 1080, 0, gradient(c, 0, 0, 0, 661, '#00000000', '#0000008b', '#000000f4'));
    rect(c, 0, 0, 1920, 1080, 0, gradient(c, 259, 0, 1700, 0, '#000', '#00000046', '#00000019', '#0000001c', '#000'));
    c.globalCompositeOperation = 'destination-out';
    glow(c, sunX, 351, 322, 291, '#000000');
    c.globalCompositeOperation = 'source-over';
    for (const [x, y, k] of [
      [355, 506, 0.55],
      [1560, 397, 0.21],
      [545, 619, 0.17],
    ]) {
      group(c, x + 43 * drift * k, y + 68 * Math.cos(t * 0.59) * k, k, -0.024 * drift, 0.93, () => {
        glow(c, 0, 74, 269, 249, '#fe875244');
        c.drawImage(art.envelope, -155, -190, 310, 430);
      });
    }
    c.restore();
  }
  return { screen, view, finale };
}
