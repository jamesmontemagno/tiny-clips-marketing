// Frames are pure functions of time, including SVG geometry, UI state, and cursor placement.
(() => {
  const creative = window.HYPE_CREATIVE;
  const content = window.HYPE_CONTENT;
  const problems = [];
  const choices = {
    campaign: ['all-in-one', 'new-release', 'creator', 'developer'],
    hypeLevel: ['polished', 'upbeat', 'full-send'],
    motionIntensity: ['subtle', 'punchy', 'high-impact'],
    musicStyle: ['ambient', 'organic', 'electronic', 'cinematic', 'funk', 'lofi', 'silent'],
    visualTheme: ['sunset', 'neon', 'ice'],
  };
  for (const [key, values] of Object.entries(choices)) {
    if (!values.includes(creative?.[key])) problems.push(`Unknown creative ${key}: ${creative?.[key]}`);
  }
  const bpm = creative?.timeline?.bpm;
  const bars = creative?.timeline?.bars;
  if (!Number.isFinite(bpm) || bpm <= 0 || !Number.isInteger(bars) || bars <= 0) {
    throw new Error('creative.timeline needs a positive bpm and integer bars.');
  }
  const beat = 60 / bpm;
  const bar = beat * 4;
  const duration = bar * bars;
  const rendering = new URLSearchParams(location.search).has('render');
  document.documentElement.classList.toggle('render', rendering);
  const stage = document.getElementById('stage');
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const ease = (v) => 1 - (1 - clamp(v)) ** 4;
  const between = (t, a, b) => ease((t - a) / (b - a));
  const mix = (a, b, p) => a + (b - a) * p;
  const glide = (t, start, end) => {
    const p = clamp((t - start) / (end - start));
    return p * p * (3 - 2 * p);
  };
  const mixHex = (a, b, p) => {
    const t = clamp(p);
    const ch = (h, i) => parseInt(h.slice(i, i + 2), 16);
    const out = [1, 3, 5].map((i) => Math.round(mix(ch(a, i), ch(b, i), t)).toString(16).padStart(2, '0'));
    return `#${out.join('')}`;
  };
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const cursor = '<svg class="cursor" viewBox="0 0 30 35" aria-hidden="true"><path d="M3 2L25 20l-11 1-5 10z"/></svg>';
  const logo = '<svg aria-hidden="true"><use href="#tc-icon"/></svg>';
  const themes = {
    sunset: {},
    ice: { '--bg': '#172331', '--ink': '#f0f8ff', '--muted': '#c1d4e5', '--accent': '#86d2ec' },
    neon: { '--bg': '#201b34', '--ink': '#f6f0ff', '--muted': '#d0c3e6', '--accent': '#c5adff' },
  };
  for (const [key, value] of Object.entries(themes[creative.visualTheme] ?? {})) {
    stage.style.setProperty(key, value);
  }
  const moveScale = { subtle: 1, punchy: 1.6, 'high-impact': 2 }[creative.motionIntensity] ?? 1;
  const scenes = [...document.querySelectorAll('[data-scene]')];
  if (!Array.isArray(content?.scenes) || content.scenes.length !== scenes.length) {
    problems.push('content.scenes must match the film scenes.');
  }
  for (const node of document.querySelectorAll('[data-copy]')) {
    const text = content?.[node.dataset.copy];
    if (typeof text !== 'string' || !text.trim()) problems.push(`Missing copy: ${node.dataset.copy}`);
    else node.textContent = text;
  }
  let end = 0;
  for (const scene of scenes) {
    const data = content?.scenes?.find((item) => item.id === scene.dataset.scene);
    if (!data || !Number.isInteger(data.bar) || !Number.isInteger(data.bars) || data.bar !== end || data.bars <= 0) {
      problems.push(`Missing, overlapping, or invalid scene: ${scene.dataset.scene}`);
      continue;
    }
    if (Number(scene.dataset.bar) !== data.bar || Number(scene.dataset.bars) !== data.bars) {
      problems.push(`HTML/content timing mismatch: ${data.id}`);
    }
    end = data.bar + data.bars;
    if (!data.title?.trim() || !data.subtitle?.trim()) problems.push(`Missing chapter copy: ${data.id}`);
    scene.querySelector('[data-title]').textContent = data.title ?? '';
    scene.querySelector('[data-subtitle]').textContent = data.subtitle ?? '';
  }
  if (end !== bars) problems.push(`Timeline ends at ${end}, expected ${bars} bars.`);

  function art(annotated = false) {
    return `<svg viewBox="0 0 1000 560" role="img" aria-label="Fictional Fieldnotes release document">
      <rect width="1000" height="560" rx="8" fill="#fffcf6"/>
      <path d="M8 0h214v560H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8" fill="#f2ece4"/>
      <text x="30" y="52" font-size="25" font-weight="750" fill="#4a3b46">Fieldnotes</text>
      <text x="30" y="111" font-size="16" fill="#7b6c71">WORKSPACE</text>
      <rect x="17" y="133" width="188" height="43" rx="6" fill="#e7d9d0"/>
      <g font-size="19" fill="#65515b"><text x="34" y="161">Release notes</text><text x="34" y="213">Project notes</text><text x="34" y="264">Shared with me</text></g>
      <circle cx="42" cy="507" r="13" fill="#b57b79"/><text x="66" y="514" font-size="17" fill="#65515b">Demo workspace</text>
      <text x="268" y="55" font-size="17" fill="#927f83">Release notes / November</text>
      <rect x="768" y="76" width="185" height="43" rx="7" fill="#815462"/>
      <text x="860" y="104" text-anchor="middle" font-size="19" font-weight="650" fill="#fffaf4">Share update</text>
      <text class="document-title" x="268" y="157" font-size="39" font-weight="700" letter-spacing="-1" fill="#44343d">A calmer way to launch.</text>
      <text x="269" y="201" font-size="19" fill="#89777c">A clear story. A few good details. Ready to share.</text>
      <path d="M269 232h683" stroke="#e8ddd3"/>
      <text x="269" y="282" font-size="24" font-weight="650" fill="#59434c">The launch checklist</text>
      <g fill="#e8d2c3"><rect x="269" y="312" width="22" height="22" rx="5"/><rect x="269" y="368" width="22" height="22" rx="5"/><rect x="269" y="424" width="22" height="22" rx="5"/></g>
      <g fill="none" stroke="#966365" stroke-width="2.5"><path d="M275 322l4 4 7-8M275 378l4 4 7-8"/></g>
      <g fill="#715b63" font-size="20"><text x="309" y="330">Make the important thing obvious</text><text x="309" y="386">Give every scene a purpose</text><text x="309" y="442">Share something worth a look</text></g>
      <text x="269" y="516" font-size="15" fill="#9a8387">Fictional demo content</text>
      ${annotated ? `<rect x="758" y="66" width="205" height="62" rx="12" fill="#edb07933" stroke="#e09577" stroke-width="3"/><path d="${arrowGeometry(1, 1, 1, 24).d}" fill="#9d5670" stroke="#fff5e5" stroke-width="3" stroke-linejoin="round"/><path d="M0 0L45 31 25 33 16 53z" transform="translate(886 100) scale(1.547)" fill="#514454" stroke="#fff9ee" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
    </svg>`;
  }
  for (const target of document.querySelectorAll('[data-art]')) target.innerHTML = art(true);

  const swatches = (selected = 0) => `<div class="swatches">${['#da836c', '#9d5670', '#e7af75', '#514454'].map((color, i) => `<i style="--swatch:${color}" class="${i === selected ? 'selected' : ''}"></i>`).join('')}</div>`;
  const field = (name, value, amount = 45) => `<div class="field"><div class="field-name">${name}<small>${value}</small></div><div class="slider"><b style="--value:${amount}%"></b></div></div>`;
  const segments = (values, selected) => `<div class="segmented">${values.map((name) => `<span class="${name === selected ? 'selected' : ''}">${name}</span>`).join('')}</div>`;
  function arrowInspector(preset, styled = false) {
    return `<h3>Arrow</h3><div class="field-name">Arrow</div>${segments(['Classic', 'Tapered', 'Custom'], preset)}
      <div class="field"><div class="field-name">Fill</div>${swatches(styled ? 1 : 0)}</div>
      ${field('Size', `<span data-arrow-size>${styled ? 24 : 18}</span> px`, styled ? 62 : 43)}
      <div class="field"><div class="field-name">Stroke color</div><div class="swatches"><i style="--swatch:#fff5e5" class="${styled ? 'selected' : ''}"></i><i style="--swatch:#514454"></i></div></div>
      ${field('Stroke', `<span data-arrow-stroke>${styled ? '3 px' : 'None'}</span>`, styled ? 24 : 0)}
      <div class="field"><div class="field-name">Stroke position</div>${segments(['Center', 'Inside', 'Outside'], 'Outside')}</div>
      <div class="advanced">Advanced</div><p class="inspector-note">Drag the middle handle to bend the arrow.</p>`;
  }
  function pointerInspector() {
    return `<h3>Pointer</h3><div class="field-name">Style</div><div class="pointer-options"><span class="selected">${icon('select')}</span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 12V3a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v5c0 5-12 5-13 2l-4-6a2 2 0 0 1 3-2z"/></svg></span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3h8M12 3v18M8 21h8"/></svg></span></div>
      ${field('Size', '<span data-pointer-size>50</span> px', 45)}
      <div class="field"><div class="field-name">Fill</div>${swatches(3)}</div>
      ${field('Opacity', '100%', 100)}
      <div class="field"><div class="field-name">Drop shadow<small>On</small></div></div>
      <p class="inspector-note">Resize the pointer.<br>Keep its tip on the target.</p>`;
  }
  function backgroundInspector() {
    return `<h3>Background</h3><div class="field-name">Background</div>${swatches(0)}
      ${field('Padding', '<span data-bg-pad>48</span> px', 58)}${field('Corners', '<span data-bg-rad>16</span> px', 40)}
      <div class="field"><div class="field-name">Frame</div>${segments(['None', 'Light', 'Dark'], 'Light')}</div>
      <p class="inspector-note">A little space.<br>A considered finish.</p>`;
  }
  function buildEditor(root) {
    root.innerHTML = `<div class="app-window editor-window">
      <div class="window-top"><div class="window-title">${logo} Screenshot editor</div><div class="window-actions"><span>Undo</span><span>Copy</span><span class="primary">Save image</span></div></div>
      <div class="window-body"><aside class="tool-rail" aria-label="Screenshot tools">${['move', 'background', 'arrow', 'shape', 'pen', 'text', 'select'].map((name) => `<div class="tool ${name === 'arrow' ? 'active' : ''}" data-tool="${name}">${icon(name)}</div>`).join('')}</aside>
      <div class="editor-workspace"><div class="art-mat"><div class="screenshot-art">${art()}
        <svg class="annotation-layer" viewBox="0 0 1000 560" aria-label="Editable arrow and pointer">
          <rect class="shape-demo" x="758" y="66" width="205" height="62" rx="12" fill="#edb07933" stroke="#e09577" stroke-width="3"/>
          <g class="bezier-guides" stroke="#bf7684" stroke-width="2" stroke-dasharray="6 6"><line class="bg1"/><line class="bg2"/></g>
          <path class="drawn-arrow" fill="#da836c" stroke-linejoin="round"/>
          <g class="arrow-handles" fill="#fffaf5" stroke="#b3616b" stroke-width="2"><circle class="tail-handle" r="6"/><path class="bend-handle" d="M0-8L8 0 0 8-8 0z"/><circle class="tip-handle" r="6"/></g>
          <circle class="pointer-reticle" cx="886" cy="100" r="14" fill="none" stroke="#e49473" stroke-width="3"/>
          <g class="placed-pointer"><path d="M0 0L45 31 25 33 16 53z" fill="#514454" stroke="#fff9ee" stroke-width="2.5" stroke-linejoin="round"/></g>
        </svg>
      </div></div></div><aside class="inspector">${arrowInspector('Classic')}</aside></div><div class="click-ripple"></div>${cursor}</div>`;
  }
  document.querySelectorAll('[data-editor]').forEach(buildEditor);

  const wave = '<svg class="clip-wave" viewBox="0 0 300 25" preserveAspectRatio="none"><path d="M0 14l4-2 4 4 4-9 4 13 4-8 4 1 4-10 4 18 4-12 4 8 4-4 4-4 4 10 4-7 4 2 4-9 4 13 4-8 4 1 4-10 4 18 4-12 4 8 4-4 4-4 4 10 4-7 4 2 4-9 4 13 4-8 4 1 4-10 4 18 4-12 4 8 4-4 4-4 4 10 4-7 4 2 4-9 4 13 4-8 4 1 4-10 4 18 4-12 4 8 4-4 4-4 4 10 4-7 4 2 4-9 4 13 4-8 4 1 4-10 4 18 4-12 4 8 4-4 4-4 4 10 4-7 4 2 4-9 4 13 4-8 4 1 4-10 4 18 4-12 4 8 4-4 4-4 4 10"/></svg>';
  function buildStudio(root) {
    root.innerHTML = `<div class="app-window studio-window">
      <div class="window-top"><div class="window-title">${logo} Studio <span style="font-weight:400;color:#837079">/ A calmer launch</span></div><div class="window-actions"><span>Save project</span><span class="primary" data-export>Export video</span></div></div>
      <div class="window-body"><aside class="plan-pane"><div class="pane-title"><h3>Plan</h3><span class="template-control">Templates</span></div><p class="plan-summary">3 segments</p>
        <div class="plan-segments">${['Intro', 'Demo Recording', 'Outro'].map((name, i) => `<div class="segment ${i === 1 ? 'active' : ''}" data-segment="${i}"><span class="segment-number">${i + 1}</span><div class="segment-copy"><strong>${name}</strong><small>Planned</small></div>${icon('check')}</div>`).join('')}</div>
        <div class="plan-fields"><label>Script</label><div class="script-field">Make the important thing obvious. Then share your update.</div><div class="capture-choice">${icon('screen')} Screen only</div><div class="capture-choice">${icon('layers')} Layout: Screen only</div><div class="record-actions"><span>${icon('record')} Record</span><span>${icon('import')} Import</span></div></div>
      </aside>
      <div class="studio-center"><div class="preview-toolbar"><span data-preview-label>Preview</span><span>1920 x 1080</span></div>
        <div class="studio-preview"><div class="preview-art">${art(true)}</div><div class="presenter"><div class="presenter-mark">Hello,<br>Fieldnotes.<span>A CALMER WAY TO LAUNCH</span></div></div><div class="empty-preview">${icon('layers')}<p>Your story starts here.</p><span>Record or import your first take.</span></div><div class="recording-status"><i></i> Recording Intro <span data-rec-time>00:01</span><span class="rec-bars"><b></b><b></b><b></b></span></div></div>
        <div class="transport">${icon('play')}<span data-transport>00:00 / 00:24</span></div>
        <div class="clip-strip">${['Intro', 'Demo Recording', 'Outro'].map((name, i) => `<div class="clip clip-${i}" data-clip="${i}"><strong>${name}</strong><small>${['00:05', '00:14', '00:05'][i]}</small>${wave}</div>`).join('')}<span class="join" style="left:29.5%">+</span><span class="join" style="left:70.5%">+</span><i class="timeline-playhead"></i></div>
        <div class="timeline-ruler"><span>00:00</span><span>00:05</span><span>00:10</span><span>00:15</span><span>00:20</span><span>00:24</span></div>
        <div class="transition-menu"><span>Cut</span><span>Fade Through Black</span><span>Fade Through White</span><span class="chosen">Cross-Dissolve</span></div>
      </div><aside class="studio-inspector"><div data-layout-inspector><h3>Layout</h3><p>Set the scene before you press record.</p><div class="field-name">Layout</div>${segments(['Screen only', 'Camera bubble'], 'Screen only')}${field('Padding', '48 px', 45)}<div class="field"><div class="field-name">Background</div>${swatches(0)}</div></div>
        <div data-takes-inspector><h3>Takes</h3><p>Keep the possibilities.<br>Choose your favorite.</p><div class="take" data-take="0"><div><strong>Take 1</strong><small>First import</small></div>${icon('check')}</div><div class="take" data-take="1"><div><strong>Take 2</strong><small>Alternate import</small></div>${icon('check')}</div><div class="take-button">Use take</div><div class="advanced">Your other take stays.</div></div>
      </aside></div>
      <div class="template-menu"><div>Basic video<small>Intro / Demo Recording / Outro</small></div><div>Tutorial</div><div>Feature announcement</div></div>
      <div class="export-status">${icon('check')} Ready to export. Project stays editable.</div><div class="click-ripple"></div>${cursor}</div>`;
  }
  document.querySelectorAll('[data-studio]').forEach(buildStudio);

  function show(node, visible) { node.style.opacity = visible ? '1' : '0'; }
  function showRipple(root, clicks, t) {
    const ring = root.querySelector('.click-ripple');
    if (!ring) return;
    let active = null;
    for (const [ct, x, y] of clicks) {
      if (t >= ct && t <= ct + .42) active = [(t - ct) / .42, x, y];
    }
    if (!active) { ring.style.opacity = '0'; return; }
    const [p, x, y] = active;
    ring.style.opacity = String((1 - p) * .85);
    ring.style.transform = `translate(${x}px, ${y}px) scale(${mix(.35, 1.75, ease(p))})`;
  }
  function setCaption(scene, html) {
    const host = scene.querySelector('[data-caption]');
    if (host.dataset.last !== html) {
      host.innerHTML = `<span class="scene-caption-pill">${html}</span>`;
      host.dataset.last = html;
    }
  }
  function localPoint(root, selector, x = .5, y = .5) {
    const app = root.querySelector('.app-window').getBoundingClientRect();
    const target = root.querySelector(selector).getBoundingClientRect();
    const scale = 1680 / app.width;
    return [(target.left + target.width * x - app.left) * scale, (target.top + target.height * y - app.top) * scale];
  }
  function moveCursor(root, points, t) {
    let position = points[0];
    for (let i = 1; i < points.length; i++) {
      if (t >= points[i][0]) position = points[i];
      else {
        const progress = between(t, position[0], points[i][0]);
        position = [t, mix(position[1], points[i][1], progress), mix(position[2], points[i][2], progress)];
        break;
      }
    }
    const node = root.querySelector('.cursor');
    node.style.transform = `translate(${position[1]}px, ${position[2]}px)`;
    node.style.opacity = t > .2 ? '1' : '0';
  }
  function arrowShape(start, control, end, taper, reveal, thickness) {
    const point = (t) => [
      (1 - t) ** 2 * start[0] + 2 * (1 - t) * t * control[0] + t ** 2 * end[0],
      (1 - t) ** 2 * start[1] + 2 * (1 - t) * t * control[1] + t ** 2 * end[1],
    ];
    const normal = (t) => {
      const dx = 2 * (1 - t) * (control[0] - start[0]) + 2 * t * (end[0] - control[0]);
      const dy = 2 * (1 - t) * (control[1] - start[1]) + 2 * t * (end[1] - control[1]);
      const length = Math.hypot(dx, dy) || 1;
      return [-dy / length, dx / length];
    };
    const tip = point(reveal);
    const headBase = Math.max(0, reveal - .075);
    const sides = [[], []];
    for (let i = 0; i <= 36; i++) {
      const t = headBase * i / 36;
      const p = point(t);
      const n = normal(t);
      const width = thickness * mix(1, .2 + t * .9, taper) / 2;
      for (let side = 0; side < 2; side++) {
        const direction = side === 0 ? 1 : -1;
        sides[side].push([p[0] + n[0] * width * direction, p[1] + n[1] * width * direction]);
      }
    }
    const base = point(headBase);
    const n = normal(headBase);
    const wings = [[base[0] + n[0] * thickness * 1.2, base[1] + n[1] * thickness * 1.2], [base[0] - n[0] * thickness * 1.2, base[1] - n[1] * thickness * 1.2]];
    const path = [...sides[0], wings[0], tip, wings[1], ...sides[1].reverse()];
    return { d: `M${path.map((p) => p.map((v) => v.toFixed(2)).join(',')).join('L')}Z`, start, control, end, middle: point(.5) };
  }
  function arrowGeometry(bend, taper, reveal, thickness) {
    return arrowShape([485, 424], [mix(665, 879, bend), mix(277, 433, bend)], [845, 131], taper, reveal, thickness);
  }
  function updateEditor(scene, t) {
    const details = scene.dataset.scene === 'details';
    const root = scene.querySelector('[data-editor]');
    const bend = details ? 1 : between(t, 3.8, 5.3);
    const taper = details ? 1 : between(t, 2.45, 3.05);
    const reveal = details ? 1 : between(t, .7, 2.0);
    const styleBlend = details ? between(t, .8, 1.55) : 0;
    const styled = details && t >= .8;
    const pointerPhase = details && t >= 3;
    const finishPhase = details && t >= 6.5;
    const thickness = mix(18, 24, styleBlend);
    const geometry = arrowGeometry(bend, taper, Math.max(.001, reveal), thickness);
    const arrow = root.querySelector('.drawn-arrow');
    arrow.setAttribute('d', geometry.d);
    arrow.setAttribute('fill', details ? mixHex('#da836c', '#9d5670', styleBlend) : '#da836c');
    arrow.setAttribute('stroke', styleBlend > .05 ? '#fff5e5' : 'none');
    arrow.setAttribute('stroke-width', (3 * styleBlend).toFixed(2));
    show(arrow, reveal > .01);
    const guides = root.querySelector('.bezier-guides');
    const guideOpacity = !details && t >= 3.6 && t <= 5.9 ? Math.sin(clamp((t - 3.6) / 2.3) * Math.PI) * .75 : 0;
    guides.style.opacity = guideOpacity.toFixed(3);
    const setLine = (sel, a, b) => {
      const ln = root.querySelector(sel);
      ln.setAttribute('x1', a[0]); ln.setAttribute('y1', a[1]);
      ln.setAttribute('x2', b[0]); ln.setAttribute('y2', b[1]);
    };
    setLine('.bg1', geometry.start, geometry.control);
    setLine('.bg2', geometry.control, geometry.end);
    const handles = root.querySelector('.arrow-handles');
    show(handles, !pointerPhase && reveal > .95);
    for (const [selector, point] of [['.tail-handle', geometry.start], ['.tip-handle', geometry.end]]) {
      root.querySelector(selector).setAttribute('cx', point[0]);
      root.querySelector(selector).setAttribute('cy', point[1]);
    }
    const grabScale = !details && t >= 3.7 && t <= 5.4 ? mix(1, 1.38, Math.sin(clamp((t - 3.7) / 1.7) * Math.PI)) : 1;
    root.querySelector('.bend-handle').setAttribute('transform', `translate(${geometry.middle.join(' ')}) scale(${grabScale.toFixed(3)})`);
    const pointer = root.querySelector('.placed-pointer');
    const pointerProgress = between(t, 3.8, 4.65);
    const size = mix(50, 82, between(t, 4.7, 5.65));
    pointer.setAttribute('transform', `translate(886 100) scale(${size / 53})`);
    pointer.style.filter = 'drop-shadow(2px 4px 2px #30202a35)';
    show(pointer, pointerPhase && pointerProgress > .1);
    const reticle = root.querySelector('.pointer-reticle');
    const retP = pointerPhase && t >= 3.9 && t <= 4.6 ? (t - 3.9) / .7 : -1;
    reticle.style.opacity = retP >= 0 ? String((1 - retP) * .85) : '0';
    if (retP >= 0) reticle.setAttribute('r', (12 + 34 * ease(retP)).toFixed(1));
    const finish = details ? between(t, 6.5, 7.8) : 0;
    root.querySelector('.shape-demo').style.opacity = String(finish);
    const mat = root.querySelector('.art-mat');
    mat.style.background = finishPhase ? 'linear-gradient(125deg,#dba076,#e9b5a2 50%,#b87891)' : '#e3dcda';
    const artBox = root.querySelector('.screenshot-art');
    artBox.style.transform = `scale(${mix(1, .91, finish)})`;
    artBox.style.borderRadius = `${(14 * finish).toFixed(1)}px`;
    artBox.style.outline = finish > .02 ? `${(8 * finish).toFixed(1)}px solid #fff4e9` : '0 solid transparent';
    const inspector = root.querySelector('.inspector');
    const inspectorState = finishPhase ? 'background' : pointerPhase ? 'pointer' : styled ? 'styled' : taper > .5 ? (bend > .5 ? 'Custom' : 'Tapered') : 'Classic';
    if (inspector.dataset.state !== inspectorState) {
      inspector.innerHTML = finishPhase ? backgroundInspector() : pointerPhase ? pointerInspector() : arrowInspector(styled ? 'Custom' : inspectorState, styled);
      inspector.dataset.state = inspectorState;
    }
    const sizeLabel = inspector.querySelector('[data-pointer-size]');
    if (sizeLabel) {
      sizeLabel.textContent = Math.round(size);
      const ptrSlider = inspector.querySelector('.slider b');
      if (ptrSlider) ptrSlider.style.setProperty('--value', `${mix(45, 86, (size - 50) / 32).toFixed(1)}%`);
    }
    const arrowSizeLabel = inspector.querySelector('[data-arrow-size]');
    if (arrowSizeLabel && details && !pointerPhase && !finishPhase) {
      arrowSizeLabel.textContent = Math.round(thickness);
      const sliders = inspector.querySelectorAll('.slider b');
      if (sliders[0]) sliders[0].style.setProperty('--value', `${mix(43, 62, styleBlend).toFixed(1)}%`);
      const strokeLabel = inspector.querySelector('[data-arrow-stroke]');
      if (strokeLabel) strokeLabel.textContent = styleBlend > .2 ? `${Math.max(1, Math.round(3 * styleBlend))} px` : 'None';
      if (sliders[1]) sliders[1].style.setProperty('--value', `${(24 * styleBlend).toFixed(1)}%`);
    }
    const bgPad = inspector.querySelector('[data-bg-pad]');
    if (bgPad) {
      bgPad.textContent = String(Math.round(mix(12, 48, finish)));
      const bgRad = inspector.querySelector('[data-bg-rad]');
      if (bgRad) bgRad.textContent = String(Math.round(mix(4, 16, finish)));
      const sliders = inspector.querySelectorAll('.slider b');
      if (sliders[0]) sliders[0].style.setProperty('--value', `${mix(16, 58, finish).toFixed(1)}%`);
      if (sliders[1]) sliders[1].style.setProperty('--value', `${mix(10, 40, finish).toFixed(1)}%`);
    }
    for (const tool of root.querySelectorAll('[data-tool]')) tool.classList.toggle('active', tool.dataset.tool === (finishPhase ? 'background' : pointerPhase ? 'select' : 'arrow'));
    setCaption(scene, details
      ? t < 3 ? '<b>Fill. Outline. Your style.</b> Keep every edit in your hands.'
        : t < 6.5 ? '<b>Editable pointers.</b> Right on target, at any size.'
          : '<b>Backgrounds, padding, frames.</b> Ready to share.'
      : t < 2.5 ? '<b>Start with an arrow.</b> Point to what matters.'
        : t < 3.8 ? '<b>Classic or Tapered.</b> Pick your starting point.'
          : '<b>Give it a curve.</b> Just drag the middle handle.');
    const imagePoint = (p) => localPoint(root, '.screenshot-art', p[0] / 1000, p[1] / 560);
    const initialMiddle = arrowGeometry(0, 1, 1, 18).middle;
    const finalMiddle = arrowGeometry(1, 1, 1, 18).middle;
    const pointerToolPt = localPoint(root, '[data-tool="select"]');
    const bgToolPt = localPoint(root, '[data-tool="background"]');
    const targetPt = imagePoint([886, 100]);
    moveCursor(root, details
      ? [[0, 1440, 207], [1.2, 1440, 207], [2.4, 1460, 328], [3.4, ...pointerToolPt], [4.1, ...targetPt], [4.8, 1460, 237], [5.8, 1510, 237], [6.8, ...bgToolPt], [7.6, 1480, 210], [10, 1480, 210]]
      : [[0, ...imagePoint(geometry.start)], [.7, ...imagePoint(geometry.start)], [2, ...imagePoint(geometry.end)], [2.5, 1494, 181], [3.2, 1494, 181], [3.8, ...imagePoint(initialMiddle)], [5.3, ...imagePoint(finalMiddle)], [7.5, ...imagePoint([910, 455])]], t);
    showRipple(root, details
      ? [[.8, 1440, 207], [2.25, 1460, 328], [3.35, ...pointerToolPt], [4.05, ...targetPt], [6.75, ...bgToolPt]]
      : [[2.48, 1494, 181], [3.78, ...imagePoint(initialMiddle)]], t);
  }
  function updateStudio(scene, t) {
    const id = scene.dataset.scene;
    const plan = id === 'plan';
    const takes = id === 'takes';
    const root = scene.querySelector('[data-studio]');
    const ready = plan ? 0 : takes ? (t < 1.65 ? 0 : t < 3.05 ? 1 : t < 5.7 ? 2 : 3) : 3;
    const selected = plan ? 1 : takes ? (t < 2.5 ? 0 : 1) : 1;
    const showPlan = plan ? between(t, .75, 2.15) : 1;
    const tplMenu = root.querySelector('.template-menu');
    const tplOpen = plan ? between(t, .15, .45) * (1 - between(t, 1.35, 1.65)) : 0;
    tplMenu.style.opacity = tplOpen.toFixed(3);
    tplMenu.style.transform = `translateY(${mix(-10, 0, tplOpen).toFixed(1)}px) scale(${mix(.95, 1, tplOpen).toFixed(3)})`;
    root.querySelector('.plan-summary').textContent = plan ? '3 segments / Basic video' : `${ready} of 3 segments ready`;
    for (const segment of root.querySelectorAll('[data-segment]')) {
      const i = Number(segment.dataset.segment);
      const segIn = plan ? between(t, .9 + i * .28, 1.5 + i * .28) : 1;
      segment.style.opacity = String(segIn);
      segment.style.transform = `translateX(${mix(-12, 0, segIn).toFixed(1)}px)`;
      segment.classList.toggle('active', i === selected);
      segment.querySelector('small').textContent = i < ready ? 'Ready' : 'Planned';
      show(segment.querySelector('.icon'), i < ready);
      segment.style.order = String(id === 'timeline' && t < 1.65 ? [0, 2, 1][i] : i);
    }
    root.querySelector('.plan-fields').style.opacity = String(plan ? between(t, 2, 2.7) : 1);
    const script = ['A calmer way to launch. Let me show you.', 'Make the important thing obvious. Then share your update.', 'Your next idea starts here.'][selected];
    const typed = plan ? script.slice(0, Math.floor(script.length * between(t, 2.65, 4.1))) : script;
    const scriptBox = root.querySelector('.script-field');
    const typing = plan && t >= 2.65 && t < 4.25;
    scriptBox.innerHTML = typing ? `${typed}<span class="script-caret" style="opacity:${Math.sin(t * 14) > 0 ? 1 : .2}"></span>` : typed;
    show(root.querySelector('.empty-preview'), ready === 0 && !(takes && t > .4));
    const dissolve = id === 'timeline' ? between(t, 2.8, 3.45) : 1;
    root.querySelector('.presenter').style.opacity = String(takes ? (t < 3.05 ? 1 : 0) : plan ? 0 : 1 - dissolve);
    root.querySelector('.preview-art').style.opacity = String(plan ? 0 : takes ? (t < 3.05 ? 0 : 1) : dissolve);
    root.querySelector('.preview-art .document-title').textContent = takes && t < 4.8 ? 'A clearer way to launch.' : 'A calmer way to launch.';
    const recBox = root.querySelector('.recording-status');
    const recording = takes && t > .4 && t < 1.65;
    show(recBox, recording);
    if (recording) {
      const recElapsed = Math.min(5, Math.max(1, Math.floor(1 + (t - .4) / 1.25 * 4.5)));
      recBox.querySelector('[data-rec-time]').textContent = `00:0${recElapsed}`;
      recBox.querySelector('i').style.opacity = (.45 + .55 * Math.abs(Math.sin(t * 7))).toFixed(2);
      recBox.querySelectorAll('.rec-bars b').forEach((barEl, idx) => {
        barEl.style.height = `${(4 + 9 * Math.abs(Math.sin(t * (9 + idx * 3) + idx))).toFixed(1)}px`;
      });
    }
    root.querySelector('.preview-toolbar').style.opacity = String(mix(.5, 1, showPlan));
    root.querySelector('[data-preview-label]').textContent = plan ? 'No take yet' : takes ? (t < 3.05 ? 'Intro / Take 1' : t < 4.8 ? 'Demo Recording / Take 1' : 'Demo Recording / Take 2') : 'Project preview';
    const projectTime = id === 'timeline' ? mix(4.75, 12, between(t, 2.8, 4.7)) : 0;
    root.querySelector('[data-transport]').textContent = plan ? '--:-- / --:--' : takes ? '00:00 / 00:24' : `00:${String(Math.floor(projectTime)).padStart(2, '0')} / 00:24`;
    root.querySelector('.transport').style.opacity = plan ? '.4' : '1';
    root.querySelector('[data-export]').style.opacity = ready ? '1' : '.35';
    show(root.querySelector('[data-layout-inspector]'), !takes);
    root.querySelector('[data-layout-inspector]').style.display = takes ? 'none' : 'block';
    root.querySelector('[data-takes-inspector]').style.display = takes ? 'block' : 'none';
    for (const take of root.querySelectorAll('[data-take]')) {
      const i = Number(take.dataset.take);
      const active = takes && (t < 4.8 ? i === 0 : i === 1);
      take.classList.toggle('selected', active);
      const takeIn = i === 1 ? between(t, 3.4, 3.85) : 1;
      take.style.opacity = String(takes ? takeIn : 1);
      take.style.transform = `translateY(${mix(8, 0, takeIn).toFixed(1)}px)`;
      show(take.querySelector('.icon'), active);
    }
    root.querySelector('.take-button').textContent = takes && t >= 4.8 ? 'Using Take 2' : 'Use take';
    root.querySelector('.take-button').style.opacity = takes && t < 3.5 ? '0' : '1';
    const reorder = id === 'timeline' ? between(t, .6, 1.65) : 0;
    const lifting = id === 'timeline' && t > .62 && t < 1.62;
    for (const clip of root.querySelectorAll('[data-clip]')) {
      const i = Number(clip.dataset.clip);
      const left = id === 'timeline' ? [0, mix(43, 22, reorder), mix(22, 79.5, reorder)][i] : [0, 22, 79.5][i];
      clip.style.left = `${left}%`;
      clip.style.width = `${[20.5, 57, 20.5][i]}%`;
      const clipReveal = takes ? between(t, [1.65, 3.05, 5.7][i], [2.05, 3.45, 6.1][i]) : (ready > i ? 1 : 0);
      const liftY = i === 1 ? -14 * Math.sin(Math.PI * reorder) : 0;
      const liftScale = i === 1 && lifting ? 1 + .035 * Math.sin(Math.PI * reorder) : 1;
      clip.classList.toggle('lifting', i === 1 && lifting);
      clip.style.transform = `translateY(${(liftY + mix(12, 0, clipReveal)).toFixed(1)}px) scale(${liftScale.toFixed(3)})`;
      clip.style.zIndex = i === 1 ? '3' : '2';
      clip.style.opacity = String(ready > i ? clipReveal : 0);
    }
    for (const join of root.querySelectorAll('.join')) {
      show(join, ready === 3);
      const dissolveOn = id === 'timeline' && t >= 2.5;
      join.classList.toggle('dissolve-active', dissolveOn);
      join.innerHTML = dissolveOn
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 5l16 14M4 19L20 5"/></svg>'
        : icon('plus');
    }
    root.querySelectorAll('.join').forEach((join, i) => { join.style.left = `${[21, 79][i]}%`; });
    const playhead = root.querySelector('.timeline-playhead');
    show(playhead, ready > 0);
    playhead.style.left = `${id === 'timeline' ? projectTime / 24 * 100 : 5}%`;
    root.querySelector('.timeline-ruler').style.opacity = ready ? '1' : '0';
    const trMenu = root.querySelector('.transition-menu');
    const trOpen = id === 'timeline' ? between(t, 1.7, 1.95) * (1 - between(t, 2.95, 3.2)) : 0;
    trMenu.style.opacity = trOpen.toFixed(3);
    trMenu.style.transform = `translateY(${mix(10, 0, trOpen).toFixed(1)}px) scale(${mix(.94, 1, trOpen).toFixed(3)})`;
    const expBox = root.querySelector('.export-status');
    const expIn = id === 'timeline' ? between(t, 3.65, 4.05) : 0;
    expBox.style.opacity = expIn.toFixed(3);
    expBox.style.transform = `translateY(${mix(-10, 0, expIn).toFixed(1)}px)`;
    setCaption(scene, plan
      ? t < 2.5 ? '<b>Start with a template.</b> Or build a plan of your own.'
        : '<b>Scenes. Scripts. Layouts.</b> A place for the whole idea.'
      : takes ? t < 2.5 ? '<b>Record any segment.</b> In the order that works for you.'
        : t < 4.8 ? '<b>Import a clip.</b> From a file or your Clips Library.'
          : '<b>Choose your take.</b> Keep the other possibilities.'
        : t < 1.7 ? '<b>One timeline.</b> Arrange every clip.'
          : t < 3.4 ? '<b>Transitions that flow.</b> Including Cross-Dissolve.'
            : '<b>Export the video.</b> Keep the editable project.');
    const tplPt = localPoint(root, '.template-menu div');
    const seg1Pt = localPoint(root, '[data-segment="1"]');
    const capPt = localPoint(root, '.capture-choice');
    const recPt = localPoint(root, '.record-actions span');
    const impPt = localPoint(root, '.record-actions span:last-child');
    const take1Pt = localPoint(root, '[data-take="1"]');
    const takeBtnPt = localPoint(root, '.take-button');
    const joinPt = localPoint(root, '.join');
    const chosenTrPt = localPoint(root, '.transition-menu .chosen');
    const exportPt = localPoint(root, '[data-export]');
    moveCursor(root, plan
      ? [[0, ...localPoint(root, '.template-control')], [.7, ...tplPt], [1.5, ...tplPt], [2.5, ...seg1Pt], [3.5, ...localPoint(root, '.script-field')], [5, ...capPt], [7.5, ...capPt]]
      : takes
        ? [[0, ...recPt], [1.9, ...recPt], [2.5, ...impPt], [3.5, ...take1Pt], [4.8, ...takeBtnPt], [6, 1128, 491], [7.5, 1128, 491]]
        : [[0, 1030, 538], [.6, 1030, 538], [1.65, 820, 538], [1.9, ...joinPt], [2.7, ...chosenTrPt], [3.5, 1130, 473], [4, ...exportPt], [5, ...exportPt]], t);
    showRipple(root, plan
      ? [[1.15, ...tplPt], [2.52, ...seg1Pt], [5.05, ...capPt]]
      : takes
        ? [[.38, ...recPt], [2.62, ...impPt], [4.78, ...takeBtnPt]]
        : [[1.86, ...joinPt], [2.66, ...chosenTrPt], [3.95, ...exportPt]], t);
  }

  function seek(raw) {
    if (!Number.isFinite(raw)) throw new TypeError('Seek time must be finite.');
    const time = clamp(raw, 0, duration - 1 / 6000);
    const progressEl = document.querySelector('.stage-progress');
    if (progressEl) progressEl.style.width = `${(time / duration * 100).toFixed(3)}%`;
    for (const scene of scenes) {
      const start = Number(scene.dataset.bar) * bar;
      const length = Number(scene.dataset.bars) * bar;
      const local = time - start;
      const active = local >= 0 && local < length;
      scene.style.visibility = active ? 'visible' : 'hidden';
      scene.setAttribute('aria-hidden', String(!active));
      if (!active) continue;
      const entry = between(local, 0, .55);
      const header = scene.querySelector('.chapter-heading');
      if (header) header.style.transform = `translateY(${(1 - entry) * 13 * moveScale}px)`;
      const app = scene.querySelector('.app-window');
      if (app) app.style.transform = `translateY(${(1 - entry) * 14 * moveScale}px)`;
      if (scene.querySelector('[data-editor]')) updateEditor(scene, local);
      if (scene.querySelector('[data-studio]')) updateStudio(scene, local);
      if (scene.dataset.scene === 'intro') {
        const badgeIn = glide(local, 0, .65);
        scene.querySelector('.intro-badge').style.opacity = String(badgeIn);
        scene.querySelector('.intro-badge').style.transform = `translate(-50%, ${mix(10, 0, badgeIn).toFixed(1)}px)`;
        const p0In = glide(local, .35, 1.5);
        const p1In = glide(local, 1.0, 2.2);
        const pillars = scene.querySelectorAll('.intro-pillar');
        pillars[0].style.opacity = String(p0In);
        pillars[0].style.transform = `translateY(${mix(16, 0, p0In).toFixed(1)}px)`;
        pillars[1].style.opacity = String(p1In);
        pillars[1].style.transform = `translateY(${mix(16, 0, p1In).toFixed(1)}px)`;
        pillars[0].classList.toggle('lit', local >= 1.2 && local < 4.1);
        pillars[1].classList.toggle('lit', local >= 3.8);
        const settle = glide(local, .35, 3.2);
        scene.querySelector('.intro-image').style.transform = `rotate(${mix(-3.2, -.6, settle).toFixed(2)}deg) translateY(${mix(10, 0, settle).toFixed(1)}px) scale(${mix(.97, 1.02, glide(local, 1.4, 3.5)).toFixed(3)})`;
        const sweep = glide(local, 3.2, 7.1);
        scene.querySelector('.intro-playhead').style.left = `${mix(6, 94, sweep).toFixed(2)}%`;
        scene.querySelectorAll('[data-ip]').forEach((pill, i) => {
          const activePill = sweep > [0.02, 0.3, 0.72][i] && sweep <= [0.3, 0.72, 1.05][i];
          pill.classList.toggle('lit', activePill);
        });
      }
      if (scene.classList.contains('chapter-card')) {
        const copyIn = glide(local, 0, .85);
        scene.querySelector('.chapter-copy').style.opacity = String(copyIn);
        scene.querySelector('.chapter-copy').style.transform = `translateY(${(14 * moveScale * (1 - copyIn)).toFixed(1)}px)`;
        scene.querySelectorAll('[data-cp]').forEach((pill, i) => {
          const pIn = glide(local, .45 + i * .28, 1.05 + i * .28);
          pill.style.opacity = String(pIn);
          pill.style.transform = `translateY(${mix(10, 0, pIn).toFixed(1)}px)`;
        });
        if (scene.dataset.scene === 'annotation-title') {
          const reveal = glide(local, .3, 1.65);
          const bend = glide(local, 1.55, 2.85);
          const ctrl = [mix(369, 488, bend), mix(230, 318, bend)];
          const g = arrowShape([252, 308], ctrl, [486, 152], 1, Math.max(.005, reveal), 15);
          const strokeEl = scene.querySelector('.chapter-stroke');
          strokeEl.setAttribute('d', g.d);
          strokeEl.style.opacity = reveal > .02 ? '1' : '0';
          const guideEl = scene.querySelector('.c1-guides');
          guideEl.style.opacity = String(glide(local, 1.35, 1.75) * (1 - glide(local, 3.0, 3.45)) * .75);
          scene.querySelector('.c1-g1').setAttribute('x2', ctrl[0]); scene.querySelector('.c1-g1').setAttribute('y2', ctrl[1]);
          scene.querySelector('.c1-g2').setAttribute('x1', ctrl[0]); scene.querySelector('.c1-g2').setAttribute('y1', ctrl[1]);
          scene.querySelector('.c1-handles').style.opacity = String(glide(local, 1.25, 1.65));
          scene.querySelector('.c1-bend').setAttribute('transform', `translate(${g.middle[0].toFixed(1)} ${g.middle[1].toFixed(1)})`);
          const ptrIn = glide(local, 2.75, 3.35);
          const ptrScale = mix(.95, 1.38, glide(local, 3.35, 4.15));
          const ptr = scene.querySelector('.c1-pointer');
          ptr.style.opacity = String(ptrIn);
          ptr.setAttribute('transform', `translate(508 126) scale(${ptrScale.toFixed(3)})`);
          const rip = local >= 2.85 && local <= 3.65 ? (local - 2.85) / .8 : -1;
          const ripEl = scene.querySelector('.c1-ripple');
          ripEl.style.opacity = rip >= 0 ? String((1 - rip) * .85) : '0';
          if (rip >= 0) ripEl.setAttribute('r', (10 + 28 * ease(rip)).toFixed(1));
          scene.querySelector('.c1-target-halo').style.opacity = String(glide(local, 2.2, 2.9));
          scene.querySelector('.c1-mat-rect').setAttribute('opacity', mix(.18, .62, glide(local, 3.1, 4.3)).toFixed(3));
          scene.querySelector('.c1-swatches').style.opacity = String(glide(local, .9, 1.6));
        } else {
          scene.querySelectorAll('[data-c2p]').forEach((item, i) => {
            const pIn = glide(local, .15 + i * .22, .85 + i * .22);
            item.style.opacity = String(pIn);
            item.setAttribute('transform', `translate(52 ${mix(104 + i * 46, 92 + i * 46, pIn).toFixed(1)})`);
          });
          scene.querySelectorAll('.chapter-clips > g').forEach((clip, i) => {
            const arrive = glide(local, .35 + i * .24, 1.35 + i * .24);
            clip.setAttribute('transform', `translate(0 ${(18 * (1 - arrive)).toFixed(1)})`);
            clip.style.opacity = String(mix(.25, 1, arrive));
          });
          scene.querySelector('.c2-joins').style.opacity = String(glide(local, 1.3, 1.85));
          const sweep = glide(local, 1.25, 4.65);
          const px = mix(58, 578, sweep);
          scene.querySelector('.chapter-playhead').setAttribute('transform', `translate(${px.toFixed(1)} 0)`);
          const xfade = glide(local, 2.1, 2.95);
          scene.querySelector('.c2-prev-intro').style.opacity = String(1 - xfade);
          scene.querySelector('.c2-prev-demo').style.opacity = String(xfade);
          scene.querySelector('.c2-badge-text').style.opacity = String(glide(local, 2.7, 3.25));
        }
      }
      if (scene.dataset.scene === 'outro') {
        const logoIn = glide(local, 0, .7);
        scene.querySelector('.outro-logo').style.transform = `translateY(${mix(12, 0, logoIn).toFixed(1)}px) scale(${mix(.92, 1, logoIn).toFixed(3)})`;
        scene.querySelector('.outro-features').style.opacity = String(glide(local, .35, 1.1));
        scene.querySelector('.outro-url').style.opacity = String(mix(.35, 1, glide(local, .45, 1.35)));
      }
      stage.dataset.activeScene = scene.dataset.scene;
    }
    stage.dataset.time = time.toFixed(4);
    return time;
  }

  const reviewOffsets = {
    intro: [.75, 3.5, 7], 'annotation-title': [.5, 1.6, 4.5],
    arrows: [.9, 2.4, 3.15, 4.6, 5.8, 7.2], details: [.1, 1.6, 3.4, 5.4, 7.1, 8.6, 9.8],
    'studio-title': [.3, 2.4, 4.6], plan: [.2, 1.3, 2.2, 4.3, 7.1],
    takes: [1, 2, 3.8, 5.3, 7.3], timeline: [.2, 1.3, 2.5, 3.8, 4.9], outro: [.3, 1.5, 4.95],
  };
  const reviewTimes = content.scenes.flatMap(({ id, bar: start }) =>
    (reviewOffsets[id] ?? [0]).map((offset) => start * bar + offset));
  function validateLayout() {
    const issues = [];
    for (const t of reviewTimes) {
      seek(t);
      const scene = scenes.find((node) => node.style.visibility === 'visible');
      if (!scene) { issues.push(`No scene at ${t}s.`); continue; }
      for (const node of scene.querySelectorAll('h1, .intro-pillar h2, .chapter-copy p, .chapter-plate, .chapter-heading p, .scene-caption, .app-window, .outro-features, .outro-url')) {
        const r = node.getBoundingClientRect();
        if (r.left < 75 || r.right > 1845 || r.top < 105 || r.bottom > 1010) {
          issues.push(`${scene.dataset.scene} at ${t}s: ${node.className || node.tagName} exceeds safe area.`);
        }
        if (node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2) {
          issues.push(`${scene.dataset.scene} at ${t}s: ${node.className || node.tagName} clips its content.`);
        }
      }
      const header = scene.querySelector('.chapter-heading');
      if (header && header.children[0].getBoundingClientRect().right > header.children[1].getBoundingClientRect().left - 25) {
        issues.push(`${scene.dataset.scene}: heading overlaps subtitle.`);
      }
      for (const node of scene.querySelectorAll('.inspector, .plan-pane, .studio-inspector')) {
        if (node.scrollHeight > node.clientHeight + 2) issues.push(`${scene.dataset.scene}: ${node.className} overflows vertically.`);
      }
    }
    return [...new Set(issues)];
  }

  function preview() {
    const controls = document.createElement('div');
    controls.id = 'preview-controls';
    controls.innerHTML = '<button type="button" aria-label="Play or pause video">Play</button><input type="range" min="0" step="0.01" value="0" aria-label="Video position"><span id="preview-time"></span>';
    document.body.append(controls);
    const button = controls.querySelector('button');
    const slider = controls.querySelector('input');
    slider.max = String(duration);
    const label = controls.querySelector('span');
    const audio = creative.musicStyle === 'silent' ? null : new Audio('../out/hype-beat.wav');
    let playing = false, position = 0, started = 0;
    const report = (message) => {
      let banner = document.getElementById('problems');
      if (!banner) { banner = document.createElement('div'); banner.id = 'problems'; document.body.append(banner); }
      banner.textContent = message;
    };
    if (problems.length) report(problems.join('\n'));
    audio?.addEventListener('error', () => report('Soundtrack could not load. Run npm run audio, then reload.'));
    const draw = (t) => {
      seek(t);
      slider.value = String(t);
      label.textContent = `${t.toFixed(2)} / ${duration.toFixed(2)} s`;
    };
    const pause = () => {
      position = audio ? audio.currentTime : clamp((performance.now() - started) / 1000, 0, duration);
      playing = false;
      audio?.pause();
      button.textContent = 'Play';
    };
    async function toggle() {
      if (playing) { pause(); return; }
      if (position >= duration - .02) position = 0;
      if (audio) {
        audio.currentTime = position;
        try { await audio.play(); } catch (error) { report(`Audio playback failed: ${error.message}`); return; }
      }
      started = performance.now() - position * 1000;
      playing = true;
      button.textContent = 'Pause';
    }
    button.addEventListener('click', toggle);
    slider.addEventListener('input', () => {
      if (playing) pause();
      position = Number(slider.value);
      if (audio) audio.currentTime = position;
      draw(position);
    });
    document.addEventListener('keydown', (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return;
      if (event.code === 'Space') { event.preventDefault(); void toggle(); }
      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
        event.preventDefault();
        if (playing) pause();
        position = clamp(position + (event.code === 'ArrowRight' ? beat : -beat), 0, duration);
        if (audio) audio.currentTime = position;
        draw(position);
      }
    });
    function tick() {
      if (playing) {
        const t = audio ? audio.currentTime : (performance.now() - started) / 1000;
        if (t >= duration - .015 || audio?.ended) { pause(); position = duration; draw(duration); }
        else draw(t);
      }
      requestAnimationFrame(tick);
    }
    function fit() {
      const scale = Math.min(innerWidth / 1920, Math.max(1, innerHeight - 62) / 1080);
      stage.style.transform = `scale(${scale})`;
      stage.style.left = `${(innerWidth - 1920 * scale) / 2}px`;
      stage.style.top = `${Math.max(0, (innerHeight - 62 - 1080 * scale) / 2)}px`;
    }
    addEventListener('resize', fit);
    fit();
    draw(0);
    tick();
  }
  async function init() {
    await document.fonts.ready;
    if (!document.fonts.check('500 24px Manrope')) problems.push('The local Manrope font did not load.');
    problems.push(...validateLayout());
    window.__duration = duration;
    window.__seek = seek;
    window.__problems = problems;
    window.__reviewTimes = reviewTimes;
    window.__validate = validateLayout;
    seek(0);
    if (!rendering) preview();
    window.__ready = true;
  }
  void init().catch((error) => {
    console.error(error);
    window.__problems = [...problems, error.message];
    window.__ready = true;
  });
})();
