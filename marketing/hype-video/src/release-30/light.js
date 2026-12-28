// Logical pixels, origin at the top left. Plates are rasterized at the delivery resolution.
const header = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
`;
const quad = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`;
const rotations = `
mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
`;
const backdrop =
  header +
  `
uniform vec3 air;
vec3 fold(vec2 q, float phase, vec3 key, vec3 rim) {
  float w = sin(q.x*1.6-phase);
  float edge = -.94 + .34*q.x*q.x + .20*w;
  float d = q.y - edge;
  float spec = exp(-abs(d)*150.);
  float haze = exp(-abs(d)*5.8);
  float inside = max(0., -d);
  float ribbon = pow(.5+.5*cos(inside*9. + w*2.), 4.);
  float striae = .92+.08*cos(inside*206. + w*7.);
  float pool = mix(.14, 1., smoothstep(.55, 1.7, abs(q.x)));
  return pool*(key*(.48*haze + (.15+.64*ribbon)*striae*(1.-smoothstep(0.,.02,d))*exp(-inside*1.8))
             + rim*spec*(.44+.28*w));
}
void main() {
  vec2 p = (uv * 2. - 1.) * vec2(16./9.,1.);
  float t = air.x*.6;
  vec3 ink = vec3(.019,.025,.061);
  ink += vec3(.018,.05,.16)*exp(-.6*dot(p-vec2(.8,.4),p-vec2(.8,.4)));
  vec3 body = mix(vec3(.64,.20,.64),vec3(.09,.26,.99),smoothstep(-1.8,.0,p.x));
  vec3 edge = mix(vec3(1.,.64,.28),vec3(.48,.92,1.),uv.x);
  vec3 light = fold(p,t,body,edge);
  light += fold(vec2(p.x-.12,p.y+.23), t+1.6, vec3(.095,.28,.85), vec3(.6,.92,1.))*.65;
  light += fold(vec2(-.86*p.x,p.y+.44),t*.7,vec3(.32,.14,.82),edge);
  light += fold(vec2(.82*p.x, .52-p.y),t*.27,vec3(.19,.14,.97),edge)*.42;
  light *= air.z;
  vec3 paper = vec3(.986,.964,.993) - vec3(.15,.065,0.)*uv.x - vec3(.082,.055,.008)*(1.-uv.y);
  paper += light*.45 - light.b*vec3(.21,.22,.33);
  pixel = vec4(mix(ink + light, paper, air.y),1.);
}`;

// An extruded version of the app mark. The studio strip lights are evaluated in reflection space.
const enamel =
  header +
  rotations +
  `
uniform vec4 pose;
uniform vec4 tilt;
float extrusion(float d, float z, float r) {
  vec2 v = vec2(d, z);
  return min(max(d,z),0.) + length(max(v,0.)) - r;
}
float squircle(vec2 p) {
  vec2 q = abs(p)-.505;
  return min(max(q.x,q.y),0.) + length(max(q,0.))-.495;
}
float marks(vec2 p) {
  vec2 f = abs(p)-.625;
  f = vec2(min(f.x,f.y),max(f.x,f.y));
  float elbow = length(vec2(f.x-clamp(f.x,-.437,0.), f.y))-.05;
  return min(length(p)-.2,elbow);
}
float blue(vec3 p) { return extrusion(squircle(p.xy)+.085,abs(p.z)-.095,.085); }
float white(vec3 p) { return extrusion(marks(p.xy)+.014, abs(p.z-.191)-.012, .014); }
float surface(vec3 p) { return min(blue(p),white(p)); }
vec3 local(vec3 p) {
  p.xy = turn(-tilt.z)*p.xy;
  p.xz = turn(-tilt.y)*p.xz;
  p.yz = turn(-tilt.x)*p.yz;
  return p;
}
vec3 world(vec3 p) {
  p.yz = turn(tilt.x)*p.yz;
  p.xz = turn(tilt.y)*p.xz;
  p.xy = turn(tilt.z)*p.xy;
  return p;
}
float boxLight(float d, float w) { return 1.-smoothstep(w-.018,w+.025,abs(d)); }
vec3 lights(vec3 r) {
  float a = abs(r.x);
  vec3 cold = vec3(.60,.87,1.);
  vec3 warm = vec3(1.,.67,.56);
  vec3 c = vec3(.008,.015,.04);
  c += 1.5*cold*boxLight(a - .56 + .26*r.y,.105);
  c += 1.4*vec3(.48,.38,1.)*boxLight(r.x-.82-.08*r.y,.11);
  c += (cold+warm)*smoothstep(.55,.85,r.y);
  c += boxLight(r.y+.68,.04) * (1.8 + .8*r.x) * warm;
  c += boxLight(r.y+.78,.013)*warm;
  c += mix(warm,cold,.5+.5*r.x)*1.22*boxLight(r.z-.17,.18);
  return c;
}
vec4 trace(vec2 xy, float aa) {
  vec3 rd = local(normalize(vec3(xy,-6.)));
  vec3 ro = local(vec3(0.,0.,6.));
  float t = 4.55, nearest = 2.;
  vec3 p = ro;
  for (int i=0; i<72; i++) {
    vec3 hit = ro + rd*t;
    float d = surface(hit);
    if (d < nearest) { p = hit; nearest = d; }
    if (d<aa*.05 || t>7.5) break;
    t += d;
  }
  if (nearest>aa) return vec4(0.);
  vec2 e = vec2(max(.0002,aa*.22),.0);
  vec3 n = normalize(vec3(surface(p + e.xyy)-surface(p-e.xyy),
                          surface(p + e.yxy)-surface(p-e.yxy),
                          surface(p + e.yyx)-surface(p-e.yyx)));
  float fresnel = pow(1.-clamp(dot(n,-rd),0.,1.), 4.);
  vec3 r = world(reflect(rd, n));
  vec3 shine = lights(r);
  float key = .63 + .4*dot(world(n),normalize(vec3(-.5,1.,2.)));
  float band = p.x-.44*p.y - tilt.w;
  float gloss = exp(-band*band*11.) + .4*exp(-pow(abs(band-.46)*15.,2.));
  vec3 dye = mix(vec3(.415,.255,.90),vec3(.135,.387,.98),clamp(.52+.28*(p.x+p.y),0.,1.));
  vec3 c = dye*key;
  float side = 1.-smoothstep(.07,.15,abs(p.z));
  c = mix(c,vec3(.026,.043,.13),side*.65);
  c += (.10+ .63*fresnel + .32*side)*shine;
  float track = 1.-smoothstep(.003,.009,abs(abs(p.z)-.077));
  c += track*(vec3(.12,.31,.92) + shine*.5);
  c += pow(max(0.,1.-abs(n.z)),.75) * vec3(.06,.08,.2);
  if (p.z>.1) {
    c += vec3(.23,.27,.32)*gloss + .05*exp(-8.*max(.0,-squircle(p.xy)));
    vec2 s = abs(p.xy);
    float reticle = length(vec2(min(s.x,s.y),max(.0,max(s.x,s.y)-.25)))-.019;
    c = mix(c,vec3(1.),.52*smoothstep(-aa,aa,-reticle));
    c *= 1.-.22*exp(-max(.0,marks(p.xy+vec2(-.007,.023)))*45.);
    c *= 1.-.31*exp(-max(.0,marks(p.xy))*90.);
    vec3 porcelain = vec3(.98,.99,1.)*max(.55,key) + (.13+fresnel*.42)*shine + .11*gloss;
    c = mix(c,porcelain,smoothstep(-aa,aa,blue(p)-white(p)));
  }
  float a = pose.w*(1.-smoothstep(.05*aa,aa,nearest));
  return vec4(clamp(c,0.,1.)*a,a);
}
void main() {
  vec2 xy = vec2(uv.x*1920.-pose.x,uv.y*1080.-1080.+pose.y)*2./pose.z;
  float aa = fwidth(xy.y);
  if (max(abs(xy.x),abs(xy.y))>1.48) discard;
  if (pose.z>650.) {
    pixel = trace(xy,aa);
  } else {
    pixel = vec4(0.);
    vec2 offset = aa * vec2(.375,.125);
    for (int i=0; i<4; i++) {
      pixel += .25 * trace(xy+offset,aa*.5);
      offset = vec2(offset.y,-offset.x);
    }
  }
}`;

const plane = `#version 300 es
out vec2 uv;
uniform vec3 rotation;
uniform vec3 placement;
${rotations}
void main() {
  uv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec3 p = vec3((uv-.5)*vec2(1920.,1080.)*placement.z,0.);
  p.yz = turn(rotation.x)*p.yz;
  p.xz = turn(rotation.y)*p.xz;
  p.xy = turn(rotation.z)*p.xy;
  float w = 1. - p.z/2300.;
  vec2 xy = (p.xy + (placement.xy-vec2(960.,540.))*w) / vec2(960.,-540.);
  gl_Position = vec4(xy,0.,w);
}`;
const composite =
  header +
  `
uniform sampler2D plate;
uniform float opacity;
void main() { pixel = texture(plate,uv)*opacity; }`;
const shutter =
  header +
  `
uniform sampler2D plate;
uniform vec4 exposure;
float hash(vec2 p) { return fract(52.982*fract(dot(vec2(.06711056,.00583715),p))); }
void main() {
  float grain = hash(gl_FragCoord.xy);
  vec2 v = exposure.xy/vec2(1920.,-1080.) + (uv-.5)*exposure.z;
  vec3 c;
  if (abs(exposure.x)+abs(exposure.y)+abs(exposure.z)*960.>1.) {
    c = vec3(0.);
    for (int i=0; i<12; ++i) c += texture(plate,uv+v*((float(i)+grain)/12.-.5)).rgb;
    c *= 1./12.;
  } else c = texture(plate,uv).rgb;
  c = mix(c, vec3(.995,.923,.854),exposure.w);
  pixel = vec4(c + (grain-.5)*.009, 1.);
}`;

export function linkProgram(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

export function makeStage(canvas) {
  const { width, height } = canvas;
  const gl = canvas.getContext('webgl2', { alpha: false, depth: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('This cut requires WebGL 2.');

  function program(vs, fs) {
    const p = linkProgram(gl, vs, fs);
    const locations = {};
    return (uniforms) => {
      gl.useProgram(p);
      for (const [name, value] of Object.entries(uniforms)) {
        locations[name] ??= gl.getUniformLocation(p, name);
        gl[`uniform${value.length}fv`](locations[name], value);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  }

  const sky = program(quad, backdrop);
  const icon = program(quad, enamel);
  const place = program(plane, composite);
  const expose = program(quad, shutter);
  function texture() {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const edge of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, edge, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
    return t;
  }
  const layer = texture();
  const image = texture();
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw new Error('Cannot allocate the film buffer.');
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const c = new OffscreenCanvas(width, height).getContext('2d');
  c.scale(width / 1920, height / 1080);
  return {
    begin(seconds, paper = 0, light = 1) {
      if (gl.isContextLost()) throw new Error('GPU context lost while rendering.');
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.disable(gl.BLEND);
      sky({ air: [seconds, paper, light] });
      gl.enable(gl.BLEND);
    },
    logo(x, y, size, rx, ry, rz, glint, a = 1) {
      icon({ pose: [x, y, size, a], tilt: [rx, ry, rz, glint] });
    },
    draw(paint, { x = 960, y = 540, scale = 1, rx = 0, ry = 0, rz = 0, a = 1 } = {}) {
      if (!a) return;
      c.clearRect(0, 0, 1920, 1080);
      c.save();
      paint(c);
      c.restore();
      gl.bindTexture(gl.TEXTURE_2D, layer);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas);
      place({ rotation: [rx, ry, rz], placement: [x, y, scale], opacity: [a] });
    },
    end(zoom = 0, x = 0, y = 0, flare = 0) {
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, image);
      expose({ exposure: [x, y, zoom, flare] });
    },
  };
}
