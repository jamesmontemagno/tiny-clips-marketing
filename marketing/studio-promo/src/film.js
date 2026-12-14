// Scene boundaries use trailer seconds. clip() seeks the original Studio shot, less trimmed frames.
const SHIFT = 7.5; // 4 bars at 128 BPM for the launch + worked-example chapter.
const marked = (t) => clip('marked', t, 8);
const center = [W / 2, H / 2];
const rect = (x, y, w, h) => [x - w / 2, y - h / 2, w, h];
const mediaRect = (img) => [0, 0, img.naturalWidth, img.naturalHeight];
const sizeAt = (source, x, y, w) => rect(x, y, w, (w * source[3]) / source[2]);
const force = (t, a, b) => Math.sin(PI * range(t, a, b));
const remap = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
function keys(x, points) {
  for (let i = 1; i < points.length; i++) {
    const [a, c] = points[i - 1],
      [b, d] = points[i];
    if (x <= b) return mix(c, d, range(x, a, b));
  }
  return points.at(-1)[1];
}
function mask(bound, r, paint) {
  g.save();
  box(...bound, r);
  g.clip();
  paint();
  g.restore();
}
function shade(bounds, r, opacity = 0.34) {
  g.save();
  g.shadowOffsetY = 29;
  g.shadowColor = `rgba(0,4,26,${opacity})`;
  g.shadowBlur = 68;
  fill(ink, ...bounds, r);
  g.restore();
}
function panel(img, bounds, r = 28, crop = mediaRect(img), cast = true) {
  if (cast) shade(bounds, r);
  mask(bounds, r, () => g.drawImage(img, ...crop, ...bounds));
}
function trace(copy, x, y, align = 'left', size = 35) {
  const len = length(copy, size, 'Mono', 0) + 70,
    start = align === 'center' ? x - len / 2 : x;
  circle(start + 21, y - 13, 23, gold);
  star(start + 21, y - 13, 17, ink);
  text(copy, start + 68, y, size, '#F4F5FF', 'Mono', 'left', 0);
}
function accent(copy, x, y, size, align = 'left') {
  text(copy, x, y, size, gold, 'Italic', align, -0.021);
}
function duo(label, highlight, cx, y, sz, space = 0) {
  const w0 = length(label, sz),
    w1 = length(highlight, sz, 'Italic', -0.021),
    gap = 0.28 * sz + space;
  const left = cx - (w0 + w1 + gap) / 2;
  text(label, left, y, sz);
  accent(highlight, left + w0 + gap, y, sz);
}
function clippedLine(copy, x, y, sz, u, highlight = false) {
  if (!u) return;
  const cy = y + 1.28 * sz * (1 - u);
  mask([x - 0.19 * sz, y - 0.95 * sz, 880, 1.2 * sz], 0, () => {
    if (highlight) accent(copy, x, cy, sz);
    else text(copy, x, cy, sz);
  });
}
function ripple(x, y, t, color = gold, reach = 110) {
  if (t < 0 || t > 0.48) return;
  const u = lift(t, 0, 0.48);
  alpha((1 - t / 0.48) ** 1.6, () => circle(x, y, mix(9, reach, u), color, mix(10, 2, u)));
}
function check(x, y, r) {
  circle(x, y, r, gold);
  g.beginPath();
  g.moveTo(x - 0.44 * r, y);
  g.lineTo(x - 0.12 * r, y + 0.28 * r);
  g.lineTo(x + 0.46 * r, y - 0.38 * r);
  stroke(ink, 0.16 * r);
}

function pill(
  label,
  cx,
  cy,
  size = 32,
  bgColor = '#080D2578',
  textColor = paper,
  borderColor = '#B6C7FF88',
  dotColor = gold
) {
  const tw = length(label, size, 'Bold', -0.02);
  const padX = dotColor ? 36 : 28;
  const dotW = dotColor ? 26 : 0;
  const w = tw + padX * 2 + dotW;
  const h = Math.round(size * 1.95);
  const x = cx - w / 2;
  const y = cy - h / 2;
  fill(bgColor, x, y, w, h, h / 2);
  if (borderColor) {
    box(x, y, w, h, h / 2);
    stroke(borderColor, 2.2);
  }
  if (dotColor) circle(x + padX + 5, cy, 6.5, dotColor);
  text(label, x + padX + dotW, cy + size * 0.34, size, textColor, 'Bold', 'left', -0.02);
  return w;
}

async function reveal(t) {
  bg('night');
  const u = slide(t, 2.25, 3.19),
    flow = smooth(t, 3.05, 5.03);
  const fromWidth = 1236;
  const studio = await clip('opening', Math.min(0.53 * (t - 2.25), 1.49));
  const icon = await png('icon');
  tunnel(960, 575, -0.27 * u - 0.019 * flow, 0.105);
  lockup(icon, 960, 86, 94);
  const badge = pop(t, 3.05, 3.45);
  if (badge > 0) {
    g.save();
    around(960, 166, badge);
    fill(gold, 960 - 152, 166 - 22, 304, 44, 22);
    text('NOW AVAILABLE', 960, 175, 24, ink, 'Mono', 'center', 0.1);
    g.restore();
  }
  const k = mix(W / fromWidth, 0.742 - 0.014 * flow, u);
  const x = mix((-517 * W) / fromWidth, 960 - 960 * k, u);
  const y = mix((-190 * W) / fromWidth, 636 - 510 * k, u);
  const win = [x, y, 1920 * k, 1020 * k];
  panel(studio, win, 31);
  if (t < 3.01) {
    g.save();
    g.translate(x + 517 * k, y + 190 * k);
    g.scale((k * fromWidth) / W, (k * fromWidth) / W);
    box(0, 0, W, H, 24 * smooth(t, 2.31, 2.7));
    g.clip();
    g.globalAlpha = 1 - smooth(t, 2.77, 3.01);
    await hook(t);
    g.restore();
  }
  alpha(smooth(t, 2.93, 3.22), () => corners(960, 636, win[2] + 54, win[3] + 53, 52, '#D3D9FFB3', 3.5));
}

async function launch(t) {
  const icon = await png('icon');
  const morph = slide(t, 8.72, 9.28);

  // Act 1: Studio is now available.
  if (morph < 1) {
    bg('day');
    tunnel(960, 540, -0.045 * (t - 4.8) - 0.14 * morph, 0.25);
    alpha(1 - morph, () => {
      g.save();
      g.translate(0, -140 * morph);
      corners(960, 540, 1748, 916, 76, paper, 6);

      const ey = lift(t, 5.05, 5.45);
      alpha(ey, () => {
        const label = 'TINY CLIPS STUDIO';
        const tw = length(label, 30, 'Mono', 0.09);
        const start = 960 - (tw + 66) / 2;
        brand(icon, start + 24, 212 - 36 * (1 - ey), 48);
        text(label, start + 64, 223 - 36 * (1 - ey), 30, '#E8EEFF', 'Mono', 'left', 0.09);
      });

      const l1 = lift(t, 5.1, 5.58);
      const l2 = lift(t, 5.26, 5.78);
      mask([120, 290, 1680, 180], 0, () => {
        text('Studio is now', 960, 428 + 160 * (1 - l1), 134, '#FFFFFF', 'Heavy', 'center', -0.036);
      });
      mask([120, 435, 1680, 195], 0, () => {
        accent('available.', 952, 582 + 180 * (1 - l2), 154, 'center');
      });
      const sp = pop(t, 5.62, 6.04);
      if (sp > 0) {
        const w2 = length('available.', 154, 'Italic', -0.021);
        star(952 + w2 / 2 + 24, 488, 36 * sp, gold, -1.6 * (1 - sp));
      }

      const items = [
        ['Product demos', 512, 6.2],
        ['Walkthroughs', 952, 6.67],
        ['Feature launches', 1404, 7.14],
      ];
      for (const [label, cx, at] of items) {
        const u = pop(t, at, at + 0.36);
        if (u <= 0) continue;
        g.save();
        around(cx, 738 + 44 * (1 - u), u);
        pill(label, cx, 738 + 44 * (1 - u), 33);
        g.restore();
      }

      const sub = lift(t, 7.35, 7.82);
      alpha(sub, () =>
        text(
          'Plan, record, zoom, annotate & export — on Mac & Windows.',
          960,
          870 + 28 * (1 - sub),
          33,
          '#EDF1FF',
          'Medium',
          'center',
          -0.016
        )
      );
      g.restore();
    });
  }

  // Act 2: Worked example bridge -> Record any app. Polish with an agent.
  if (morph > 0) {
    alpha(morph, () => {
      bg('night');
      tunnel(960, 540, -0.05 * (t - 8.7), 0.16);
      corners(960, 540, 1748, 916, 76, '#B6C7FF9F', 4.5);

      g.save();
      g.translate(0, 110 * (1 - morph));

      const ey = lift(t, 8.95, 9.35);
      alpha(ey, () => {
        const label = 'WORKED EXAMPLE';
        const tw = length(label, 31, 'Mono', 0.08);
        const start = 960 - (tw + 52) / 2;
        star(start + 16, 214, 18, gold);
        text(label, start + 48, 225, 31, gold, 'Mono', 'left', 0.08);
      });

      const a1 = lift(t, 9.0, 9.48);
      const a2 = lift(t, 9.16, 9.66);
      mask([120, 290, 1680, 180], 0, () => {
        text('Record any app.', 960, 428 + 160 * (1 - a1), 130, '#FFFFFF', 'Heavy', 'center', -0.036);
      });
      mask([120, 440, 1680, 185], 0, () => {
        duo('Polish with an', 'agent.', 960, 578 + 165 * (1 - a2), 130);
      });

      // 4-step workflow bar synced to the 128 BPM beats
      const steps = [
        ['01', 'Plan', 390, 10.0],
        ['02', 'Record', 770, 10.47],
        ['03', 'Edit', 1150, 10.94],
        ['04', 'Export', 1530, 11.41],
      ];
      const barIn = lift(t, 9.7, 10.05);
      alpha(barIn, () => {
        line(390, 758, 1530, 758, '#879CFF55', 4);
        const fillProgress = slide(t, 10.0, 11.55);
        line(390, 758, mix(390, 1530, fillProgress), 758, gold, 4.5);
        for (const [idx, [num, name, cx, at]] of steps.entries()) {
          const lit = smooth(t, at - 0.08, at + 0.14);
          const handoff = idx === 0 ? smooth(t, 11.68, 11.98) : 0;
          const active = Math.max(lit * (idx === 0 ? 1 : 0.72), handoff);
          const bw = 278,
            bh = 78;
          const bx = cx - bw / 2,
            by = 758 - bh / 2;
          if (idx === 0) ripple(cx, 758, t - 11.82, gold, 165);
          fill(handoff > 0.5 ? gold : '#121942', bx, by, bw, bh, 39);
          box(bx, by, bw, bh, 39);
          stroke(active > 0.3 ? gold : '#879CFF66', handoff > 0.5 ? 4 : 2.5);
          const nw = length(num, 26, 'Mono', 0.04);
          const lw = length(name, 34, 'Bold', -0.02);
          const startX = cx - (nw + 18 + lw) / 2;
          text(num, startX, 769, 26, handoff > 0.5 ? ink : gold, 'Mono', 'left', 0.04);
          text(name, startX + nw + 18, 770, 34, handoff > 0.5 ? ink : paper, 'Bold', 'left', -0.02);
        }
      });

      g.restore();
    });
  }
}

async function planning(t) {
  bg('night');
  const turn = slide(t, 6.53, 7.08),
    detail = slide(t, 9.55, 10.01);
  const label = t < 6.99 ? 'studio.plan.create' : t < 9.73 ? 'studio.plan.edit' : 'recording.startVideo';
  const left = 138;
  tunnel(1351, 541, -0.02 * t - 0.082 * turn, 0.2);
  const enter = lift(t, 5.0, 5.4);
  alpha(enter, () => trace(label, left + 10, 804));
  if (detail < 1) {
    g.save();
    g.translate(0, -115 * detail);
    g.globalAlpha *= 1 - smooth(detail, 0.02, 0.52);
    ['Plan it', 'with your', 'agent.'].forEach((w, i) =>
      clippedLine(w, left, 360 + 142 * i, 128, lift(t, 4.97 + 0.045 * i, 5.5 + 0.045 * i), i === 2)
    );
    g.restore();
  }
  if (detail > 0) {
    const u = lift(t, 9.7, 10.03);
    clippedLine('Record', left + 74, 453, 141, u);
    clippedLine('VS Code.', left, 607, 144, lift(t, 9.78, 10.13), true);
    alpha(u, () => {
      circle(left + 24, 406, 24, '#FF595B');
      ripple(left + 24, 406, t - 9.94, '#FFA4A3', 81);
    });
  }
  const a = lift(t, 5.1, 6.63);
  if (turn < 1) {
    const brief = await png('brief'),
      crop = [3, 2, 841, 778];
    g.save();
    g.translate(1355 + 312 * turn, 544 + 43 * turn);
    g.rotate(mix(0.035, -0.021, a) + 0.19 * turn);
    alpha(1 - turn, () => {
      const dst = sizeAt(crop, 0, 0, (917 + 25 * a) * (1 - 0.24 * turn));
      const l = dst[2] / crop[2];
      panel(brief, dst, 37, crop);
      box(...dst, 37);
      stroke('#8B9CF994', 2.5);
      const y = dst[1] + 223 * l,
        x = dst[0] + 380 * l;
      line(x, y, x + 312 * l * slide(t, 5.26, 5.89), y, gold, 4.1);
    });
    g.restore();
  }
  if (turn > 0) {
    const startY = mix(1500, 535, turn);
    const u = smooth(t, 7.07, 9.56),
      width = mix(907 + 16 * u, 864, detail);
    const crop = remap([0, 0, 450, 368], [0, 383, 450, 443], detail);
    const dst = sizeAt(crop, 1352, startY - 8 + 8 * detail, width);
    // Hold each completed edit, skipping the blank WinUI rows between native repaints.
    const changes = [7.45, 7.91, 8.4, 8.86];
    if (!detail) crop[1] = 368 * changes.filter((at) => t >= at).length;
    const ins = await png(detail > 0 ? 'script' : 'plan');
    g.save();
    around(1352, startY, 1, 0.047 * (1 - turn));
    panel(ins, dst, 40, crop);
    const focus = span(t, 7.04, 7.39, 9.23, 9.51);
    if (focus > 0) {
      let sourceY = 119;
      for (const point of changes.slice(1)) sourceY += 67 * slide(t, point - 0.19, point + 0.06);
      const cy = dst[1] + (sourceY * width) / 450;
      alpha(focus, () => {
        corners(dst[0] + width / 2, cy, width + 25, 122, 27, gold, 7);
        circle(dst[0] - 18, cy, 24, gold);
        star(dst[0] - 18, cy, 17, ink);
      });
    }
    alpha(span(t, 6.9, 7.18, 9.43, 9.69), () =>
      text('Feature announcement template', 1352, 971, 34, '#DBE4FF', 'Medium', 'center', -0.02)
    );
    if (detail > 0.98) {
      const l = width / 450,
        x = dst[0] + 55 * l,
        y = dst[1] + (642 - crop[1]) * l;
      line(x, y, x + 279 * l * lift(t, 10.01, 10.7), y, blue, 5);
    }
    g.restore();
  }
}

function exampleTag(t) {
  const u = lift(t, 11.42, 11.78),
    w0 = length('EXAMPLE', 36, 'Mono', 0.06),
    w1 = length('VS Code', 44, 'Bold'),
    x = 960 - (48 + w0 + 62 + w1) / 2;
  alpha(u, () => {
    g.save();
    g.translate(x, -60 * (1 - u));
    star(14, 71, 16, gold);
    text('EXAMPLE', 44, 83, 36, gold, 'Mono', 'left', 0.06);
    line(44 + w0 + 28, 51, 44 + w0 + 28, 91, '#879CFFAA', 2);
    text('VS Code', 44 + w0 + 60, 85, 44, paper, 'Bold');
    g.restore();
  });
}

async function contrast(t) {
  const u = range(t, 11.38, 12.97),
    img = await clip('contrast', mix(0.16, 2.38, u), 4);
  bg('night');
  const dst = sizeAt(mediaRect(img), 960, 571, 1630 + 26 * smooth(u, 0.3, 1));
  panel(img, dst, 28);
  corners(960, 571, dst[2] + 54, dst[3] + 55, 64, paper, 4);
  exampleTag(t);
}

// Track the blue pixels in the photographed pet. This loupe is an editorial insert, not a Studio control.
const tracker = draw(offscreen(560, 740));
const positionCache = new WeakMap();
function locate(img, t) {
  if (!positionCache.has(img)) {
    tracker.drawImage(img, 0, 0);
    const { width, height } = tracker.canvas;
    const d = tracker.getImageData(0, 0, width, height).data;
    let x = 0,
      y = 0,
      n = 0;
    for (let p = 0; p < d.length; p += 4) {
      if (d[p] < 83 && d[p + 1] > 70 && d[p + 2] > 145 && d[p + 2] - d[p + 1] > 20) {
        x += (p / 4) % width;
        y += Math.floor(p / 4 / width);
        n++;
      }
    }
    if (n < 4) throw new Error(`Lost Blobby at ${t.toFixed(3)}s; check the tracker crop and colors.`);
    positionCache.set(img, [x / n, y / n]);
  }
  return positionCache.get(img);
}
async function toss(t) {
  bg('night');
  const u = range(t, 12.88, 14.98),
    tail = slide(t, 14.93, 15.42),
    rise = pop(t, 12.78, 13.21);
  const st =
    t < 14.98
      ? keys(t, [
          [12.78, 0.16],
          [13.45, 0.59],
          [13.69, 1.2],
          [14.15, 1.66],
          [14.98, 2.68],
        ])
      : mix(3.66, 4.43, range(t, 14.98, 15.4));
  // Four leading frames and 28 more between the throw and landing aren't in the public clip.
  const img = await clip('toss', st, t < 14.98 ? 4 : 32),
    [tx, ty] = locate(img, t);
  const w = mix(560, 1630, tail),
    h = mix(938, 878, tail),
    cw = mix(550, 553, tail);
  const crop = [mix(6, 1, tail), 590 * tail, cw, (cw * h) / w];
  const dst = rect(mix(1444, 960, tail), mix(542, 571, tail), w, h);
  const toX = dst[0] + ((tx - crop[0]) / crop[2]) * w,
    toY = dst[1] + ((ty - 10 - crop[1]) / crop[3]) * h;
  const lx = 630 - 920 * tail,
    ly = 483 - 62 * clamp((696 - ty) / 600);
  const radius = (298 + 35 * force(t, 13.64, 14.43)) * rise;
  if (tail < 1) {
    tunnel(645, 450, u * 0.173, 0.2);
    alpha(1 - tail, () => {
      circle(lx, ly, radius + 32, '#EBF3FF61', 2.5);
      circle(lx, ly, radius + 74, '#EBF3FF29', 1.8);
      const angles = [0, PI / 2, PI, PI * 1.5];
      for (const a of angles) {
        const dx = Math.cos(a + u),
          dy = Math.sin(a + u);
        line(
          lx + dx * (radius + 61),
          ly + dy * (radius + 61),
          lx + dx * (radius + 87),
          ly + dy * (radius + 87),
          paper,
          2.7
        );
      }
      duo('Hi,', 'Blobby.', lx, 962, 108);
    });
  }
  panel(img, dst, 31, crop);
  corners(dst[0] + dst[2] / 2, dst[1] + dst[3] / 2, w + 54, h + 55, 65, '#B0CCFFDB', 3.2);
  if (tail > 0.48) {
    recordTag(t);
    return;
  }
  alpha(1 - smooth(tail, 0, 0.48), () => {
    const bounce = smooth(st, 1.92, 2.19),
      half = mix(51, 72, bounce);
    const cx = Math.min(img.naturalWidth - 72, tx + 13 * bounce),
      cy = ty - mix(20, 10, smooth(st, 1.23, 1.56));
    const dir = Math.atan2(toY - ly, toX - lx);
    const x = lx + Math.cos(dir) * radius,
      y = ly + Math.sin(dir) * radius;
    const endx = toX - Math.cos(dir) * 51,
      endy = toY - Math.sin(dir) * 51;
    line(x, y, endx, endy, blue, 6);
    line(x, y, endx, endy, '#FFFFFFBF', 1.7);
    corners(toX, toY, 102, 104, 23, blue, 5.3);
    circle(endx, endy, 7.5, blue);
    g.save();
    g.beginPath();
    g.arc(lx, ly, radius, 0, PI * 2);
    g.clip();
    g.drawImage(
      img,
      cx - half,
      cy - half,
      2 * half,
      2 * half,
      lx - radius,
      ly - radius,
      2 * radius,
      2 * radius
    );
    g.restore();
    circle(lx, ly, radius, blue, 10);
    circle(lx, ly, radius + 7, paper, 2.5);
    const spin = span(st, 1.25, 1.62, 1.7, 2.12);
    if (spin > 0) {
      star(lx - radius - 46, ly - 185, 39 * spin, gold, u * 3);
      star(lx + radius - 24, ly + 174, 27 * spin, paper, -u * 3);
    }
  });
}

function recordTag(t) {
  const u = lift(t, 15.27, 15.58),
    x = 960 - (185 + length('Copilot Chat', 48, 'Bold')) / 2;
  alpha(u, () => {
    g.translate(x, -70 * (1 - u));
    circle(12, 71, 13, '#FF6664');
    text('REC', 43, 85, 41, '#FF928C', 'Mono', 'left', 0.05);
    line(150, 51, 150, 91, '#879CFFAA', 2);
    text('Copilot Chat', 185, 86, 48, paper, 'Bold');
  });
}
async function chat(t) {
  const src = keys(t, [
    [15.42, 7.26],
    [17.41, 9.54],
    [18.26, 10.72],
    [18.53, 11.31],
    [19.95, 13.04],
    [21.25, 14.52],
  ]);
  const img = await clip('chat', src, 217);
  bg('night');
  const crop = [1, 1, 1863, 1004];
  const w = 1630 - 22 * smooth(t, 17.98, 18.28) + 27 * smooth(t, 18.54, 19.84);
  const dst = sizeAt(crop, 960, 571, w);
  panel(img, dst, 30, crop);
  corners(960, 571, w + 54, dst[3] + 55, 65, '#B0CCFFDB', 3.2);
  recordTag(t);
}

async function takes(t) {
  bg('day');
  tunnel(540, 520, -0.028 * t, 0.19);
  const light = g.createLinearGradient(330, 159, 1560, 768);
  light.addColorStop(0, '#18137100');
  light.addColorStop(1, '#10026270');
  fill(light);
  const flip = slide(t, 22.66, 23.06),
    next = slide(t, 23.56, 24.01);
  const state = t < 21.83 ? 'waiting' : t < 22.39 ? 'taken' : 'both';
  const ins = await png(state);
  const w = mix(852, 802, flip),
    crop = remap(mediaRect(ins), [0, 1, 450, 67], flip);
  const dst = sizeAt(crop, 548, mix(550, 217, flip), w);
  panel(ins, dst, mix(38, 24, flip), crop);
  if (!flip) {
    const targetX = dst[0] + w * 0.165,
      targetY = dst[1] + w * 0.104;
    ripple(targetX, targetY, t - 21.84, blue, 64);
    ripple(targetX, targetY, t - 22.4, blue, 70);
  }
  if (flip > 0) {
    const bounds = rect(548, 655 + 744 * (1 - flip), 883, 497);
    const raw = await png('brief');
    const chosen = await marked(1.36 + 0.8 * smooth(t, 23.72, 24.86));
    shade(bounds, 29);
    mask(bounds, 29, () => {
      const [x, y, bw, bh] = bounds;
      if (next < 1) g.drawImage(raw, x - next * bw * 0.64, y, bw, bh);
      g.drawImage(chosen, x + bw * (1 - next), y, bw, bh);
      if (next > 0 && next < 1) line(x + (1 - next) * bw, y, x + (1 - next) * bw, y + bh, gold, 6);
    });
    g.save();
    g.translate(548, bounds[1] - 38);
    text(t < 23.78 ? 'Take 1' : 'Take 2', 0, 0, 53, paper, 'Bold', 'center', -0.03);
    const r = 23 * pop(t, 23.91, 24.23);
    if (r > 0) check(123, -18, r);
    g.restore();
    alpha(smooth(t, 23.84, 24.06), () => corners(548, 655, 911, 522, 57, gold, 7));
  }
  const x = 1093;
  clippedLine('Keep both.', x, 457, 126, lift(t, 21.09, 21.55));
  clippedLine('Pick one.', x, 622, 141, lift(t, 22.56, 22.95), true);
  trace(t < 23.02 ? 'studio.plan.segment.record' : 'studio.plan.take.select', x + 4, 775, 'left', 37);
}

async function cutaway(t) {
  const art = await png('cut');
  const enter = slide(t, 24.64, 25.14),
    snap = slide(t, 25.71, 26.02);
  bg('night');
  const gap = 260 * (1 - enter);
  duo('Cut the', 'pause.', 960, 374, 159, gap);
  const k = mix(2.32, 2.6, enter);
  const [x, y, w, h] = rect(960, 610, art.naturalWidth * k, art.naturalHeight * k);
  const grab = pop(t, 24.83, 25.22),
    x1 = x + 53 * k,
    x2 = x + 581 * k;
  panel(art, [x, y, w, h], 32);
  for (const [point, offset] of [
    [x1, -70],
    [x2, 70],
  ]) {
    const xp = mix(point + offset * (1 - grab), 960, snap);
    const a = 1 - smooth(snap, 0.55, 1);
    alpha(grab * a, () => {
      line(xp, y - 29, xp, y + h + 27, blue, 4.8);
      fill(gold, xp - 12, y - 38, 24, 24, 6);
      fill(gold, xp - 12, y + h + 15, 24, 24, 6);
    });
  }
  trace('studio.project.edit', 960, 905, 'center', 37);
}

async function annotation(t) {
  const bar = await png('tools');
  bg('night');
  text('Annotate.', 960, 300, 163, gold, 'Italic', 'center', -0.02);
  trace('studio.project.edit', 960, 905, 'center', 37);
  for (let i = 2; i >= 0; i--) {
    const u = pop(t, 26.08 + i * 0.058, 26.55 + i * 0.058),
      selected = i === 0;
    if (!u) continue;
    const point = (i - 1) * 412 + 960,
      focus = smooth(t, 26.73, 27.08);
    const press = force(t, 26.91, 27.19);
    const w = (334 + (selected ? 40 : -25) * focus - (selected ? 42 : 0) * press) * u;
    const dst = rect(point, 583 - 170 * (1 - u), w, (w * 69) / 72);
    const crop = [360 * i, 0, 360, 345];
    alpha(selected ? 1 : 1 - 0.26 * focus, () => panel(bar, dst, w * 0.127, crop));
    if (selected) {
      alpha(focus, () => corners(point, 583, w + 30, (w * 69) / 72 + 30, 50, gold, 7));
      ripple(point, 541, t - 26.98, blue, 165);
    }
  }
}
function readout(factor, dy, opacity = 1) {
  alpha(opacity, () => {
    g.save();
    g.translate(0, dy);
    text('Zoom', 962, 154, 107, paper, 'Bold', 'right');
    accent(factor.toFixed(1) + '\u00d7', 1012, 154, 107);
    const n = (factor - 1) / 2.8;
    g.save();
    g.translate(587, 126);
    g.scale(-1, 1);
    ruler(n, 0, 0, 325);
    g.restore();
    ruler(n, 126, 1333, 1658);
    g.restore();
  });
}
async function magnify(t) {
  bg('night');
  const sec = Math.max(0.27, t - 27.01),
    img = await marked(sec);
  const n = 1 / mix(1, 1 / 3.8, smooth(Math.floor(sec * 30) / 30, 1.57, 2.99));
  readout(n, 0);
  const w = mix(1360, 1424, smooth(t, 28.15, 30.17));
  panel(img, rect(960, 610, w, (w * 9) / 16), 25);
  corners(960, 610, w + 53, (w * 9) / 16 + 50, 60, '#BBCEFFB9', 3.8);
}

async function sequence(t) {
  bg('night');
  const frame = await clip('sequence', 1.89 * range(t, 31.05, 33.25));
  const z = slide(t, 31.11, 31.89),
    margin = slide(t, 32.64, 33.24);
  const focal = mix(1424 / 718, 0.897, z);
  // Map the full-size Studio export onto the preview in the recorded window.
  const scale = mix(focal, 1.346, margin);
  const x = mix(mix(960 - focal * 1135, 960 - 960 * focal, z), 960 - 618 * scale, margin);
  const y = mix(mix(610 - focal * 341, 540 - 510 * focal, z), 514 - 716 * scale, margin);
  const target = [x + 776 * scale, y + 139 * scale, 718 * scale, 404 * scale];
  const bounds = [x, y, 1920 * scale, 1020 * scale];
  const outer = remap(target, bounds, smooth(z, 0, 0.66));
  const visible = remap(outer, [x, y + 630 * scale, 1236 * scale, 148 * scale], margin);
  shade(visible, 25);
  mask(visible, 25, () => g.drawImage(frame, ...bounds));
  if (z < 0.93) {
    const direct = await marked(4.12);
    alpha(1 - smooth(z, 0.47, 0.93), () =>
      panel(direct, target, 25 * (1 - smooth(z, 0, 0.17)), mediaRect(direct), false)
    );
    readout(3.8, -290 * lift(t, 31.1, 31.62), 1 - z);
    alpha(1 - smooth(z, 0, 0.24), () => corners(960, 610, 1477, 851, 60, '#BBCEFFB9', 3.8));
  }
  if (t > 32.89) exportTitle(t);
}
function exportTitle(t) {
  const u = lift(t, 32.91, 33.41);
  alpha(u, () => duo('Four shots.', 'One MP4.', 960, mix(133, 281, u), 121));
}
async function ship(t) {
  bg('night');
  exportTitle(t);
  const timeline = await png('timeline');
  const k = 1.346,
    strip = [960 - 618 * k, 514 - 86 * k, k * 1236, k * 148];
  panel(timeline, strip, 25);
  const head = slide(t, 33.18, 34.38),
    tail = range(t, 33.3, 33.6);
  alpha(tail, () => ruler(head, 665, 164, 1756));
  const u = pop(t, 33.34, 33.75);
  if (u > 0) {
    const button = await png('button'),
      bx = 1164,
      by = 849;
    g.save();
    g.translate(0, 70 * (1 - u));
    alpha(u, () => {
      trace('studio.export', 809, by + 14, 'center', 36);
      const w = 242 - 24 * force(t, 34.6, 34.83);
      panel(button, rect(bx, by, w, (w * 40) / 93), 13);
      ripple(bx, by, t - 34.68, gold, 140);
    });
    g.restore();
  }
}

async function draft(t) {
  bg('night');
  const dock = slide(t, 35.93, 36.74),
    gone = slide(t, 39.08, 39.67),
    icon = await png('icon');
  const saved = await clip('replay', Math.min(3.66, Math.max(0, t - 35.07)));
  const pocket = rect(638, 624, 1050, 590.625);
  const before = remap([0, 0, W, H], pocket, dock);
  const bounds = remap(before, rect(960, 254, 224, 224), gone);
  const [vx, vy, vw, vh] = bounds,
    cx = vx + vw / 2,
    cy = vy + vh / 2;
  const title = lift(t, 36.17, 36.83) * (1 - smooth(t, 39.02, 39.42));
  alpha(title, () => {
    text('BUILT IN TINY CLIPS STUDIO', 960, 122 - 70 * (1 - title), 29, gold, 'Mono', 'center', 0.09);
    duo('Ready to', 'publish.', 960, 228 - 115 * (1 - title), 116);
  });
  if (dock > 0 && gone < 0.99) {
    const open = lift(t, 36.25, 36.99);
    const dx = 1093 + 518 * (1 - open) + 975 * gone,
      dy = 279;
    alpha(open, () => {
      g.save();
      g.translate(dx, dy);
      around(344, 365, 1, 0.13 * (1 - open) + 0.085 * gone);
      shade([0, 0, 712, 692], 34, 0.33);
      fill('#F4F6FE', 0, 0, 712, 692, 34);
      const x = 123;
      star(x + 18, 124, 23, blue);
      text('Agent', x + 55, 137, 42, ink, 'Bold');
      text('POST DRAFT', 660, 137, 38, '#252B9E', 'Mono', 'right', 0.035);
      line(x, 185, 660, 185, '#C7CBDE', 2);
      const lines = ['This promo started', 'as four shots in', 'Tiny Clips Studio.'];
      let count = Math.ceil(smooth(t, 36.8, 37.68) * lines.join('').length);
      for (let i = 0; i < lines.length; i++) {
        const s = lines[i].slice(0, count),
          y = 287 + i * 73;
        text(s, x, y, 52, ink, 'Bold', 'left', -0.03);
        if (count < lines[i].length) {
          const px = x + length(s, 52, 'Bold', -0.03) + 7;
          line(px, y - 40, px, y + 4, blue, 4);
          break;
        }
        count -= lines[i].length;
      }
      alpha(lift(t, 37.68, 37.96), () => {
        text('tinyclips.app', x, 583, 44, blue, 'Bold');
        line(x, 597, x + length('tinyclips.app', 44, 'Bold'), 597, blue, 2.5);
      });
      g.restore();
    });
  }
  const radius = mix(mix(0, 32, dock), 51, gone);
  shade(bounds, radius, 0.32);
  mask(bounds, radius, () => {
    g.drawImage(saved, ...rect(cx, cy, (vh * 16) / 9, vh));
    alpha(smooth(gone, 0.23, 0.75), () => fill('#5156EC', ...bounds, radius));
  });
  if (gone > 0) {
    alpha(smooth(gone, 0, 0.48), () => {
      corners(
        cx,
        cy,
        mix(0.872, 0.623, gone) * vw,
        mix(0.822, 0.623, gone) * vh,
        mix(43, 50, gone),
        paper,
        10
      );
      circle(cx, cy, 22 * gone, paper);
    });
    alpha(smooth(gone, 0.65, 1), () => {
      g.save();
      g.shadowBlur = 104;
      g.shadowColor = '#344CFFE8';
      brand(icon, cx, cy, vh);
      g.restore();
    });
    alpha(gone, () => corners(960, 540, 1738, 898, 96, '#B6C7FF9F', 4.2));
  }
}

async function push(before, after, t, a, b, horizontal) {
  const u = slide(t, a, b);
  const [dx, dy] = horizontal ? [W, 0] : [0, H];
  g.save();
  g.translate(-0.41 * dx * u, -0.41 * dy * u);
  await before(t);
  g.restore();
  alpha(0.55 * u, () => fill(ink));
  g.save();
  g.translate(dx * (1 - u), dy * (1 - u));
  box(0, 0, W, H);
  g.clip();
  await after(t);
  g.restore();
}
async function iris(before, after, t, a, b, x, y) {
  await before(t);
  const r = slide(t, a, b) * Math.hypot(Math.max(W - x, x), Math.max(H - y, y));
  if (!r) return;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.clip();
  await after(t);
  g.restore();
  circle(x, y, r, gold, 13 * (1 - range(t, a, b)));
}
async function slice(t) {
  const d = 754 * slide(t, 25.94, 26.42);
  await annotation(t);
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * 0.36 * d, side * d);
    g.beginPath();
    g.moveTo(-450, 817);
    g.lineTo(2370, 403);
    g.lineTo(2370, 600 + side * 1100);
    g.lineTo(-450, 600 + side * 1100);
    g.closePath();
    g.clip();
    await cutaway(t);
    line(-450, 817, 2370, 403, gold, 8);
    g.restore();
  }
}

async function film(t) {
  if (t < 2.25) return hook(t);
  if (t < 4.8) return reveal(t);
  if (t < 5.45) return push(reveal, launch, t, 4.8, 5.45, true);
  if (t < 12.3) return launch(t);
  if (t < 12.95) return push(launch, (u) => planning(u - SHIFT), t, 12.3, 12.95, true);
  const s = t - SHIFT;
  if (s < 11.13) return planning(s);
  if (s < 11.58) return iris(planning, contrast, s, 11.13, 11.58, 1330, 575);
  if (s < 12.78) return contrast(s);
  if (s < 13.2) return push(contrast, toss, s, 12.78, 13.2, true);
  if (s < 15.42) return toss(s);
  if (s < 21.0) return chat(s);
  if (s < 21.48) return push(chat, takes, s, 21, 21.48, false);
  if (s < 24.64) return takes(s);
  if (s < 24.97) return push(takes, cutaway, s, 24.64, 24.97, false);
  if (s < 25.94) return cutaway(s);
  if (s < 26.42) return slice(s);
  if (s < 27.25) return annotation(s);
  if (s < 27.73) return iris(annotation, magnify, s, 27.25, 27.73, 548, 540);
  if (s < 31.05) return magnify(s);
  if (s < 33.25) return sequence(s);
  if (s < 34.9) return ship(s);
  if (s < 35.29) {
    const look = smooth(s, 34.9, 35.09);
    return iris(ship, draft, s, 34.9, 35.29, mix(1164, 984, look), mix(849, 498, look));
  }
  if (s < 39.64) return draft(s);
  return endCard(s - 40);
}
const rushes = [
  [0.17, 0.94],
  [2.4, 3.07],
  [4.89, 5.38],
  [8.78, 9.24],
  ...[
    [4.89, 5.38],
    [6.63, 7.02],
    [9.6, 9.96],
    [11.21, 11.55],
    [12.83, 13.18],
    [15.02, 15.4],
    [18.27, 18.55],
    [21.08, 21.41],
    [22.7, 23.01],
    [23.6, 23.92],
    [24.64, 24.93],
    [26.02, 26.39],
    [27.31, 27.69],
    [31.22, 31.8],
    [32.69, 33.21],
    [34.95, 35.25],
    [36.02, 36.62],
    [39.08, 39.63],
  ].map(([a, b]) => [a + SHIFT, b + SHIFT]),
];
const filmBlur = (t) => rushes.some(([a, b]) => a <= t && t <= b);
