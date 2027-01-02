import { linkProgram } from '../release-30/light.js';
import { tau } from '../release-30/draw.js';

// One print spans the wood and the tops of all raised inserts. Chrome reflects this very print.
const vertex = `#version 300 es
layout(location=0)in vec3 p;
layout(location=1)in vec3 normal;
layout(location=2)in float kind;
uniform mat4 view;
uniform mat4 part;
uniform float focal;
out vec3 world,N;
flat out int material;
void main() {
  vec4 q=part*vec4(p,1.);
  vec4 v=view*q;
  gl_Position=vec4(focal*v.xy/vec2(960.,-540.),-v.z-400.,-v.z);
  world=q.xyz;
  N=mat3(part)*normal;
  material=int(kind);
}`;
const surface = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D picture;
uniform vec3 eye;
in vec3 world,N;
flat in int material;
out vec4 pixel;
const vec3 pink=vec3(.88,.085,.37), cyan=vec3(.09,.78,1.);
float panel(float d,float w){return 1.-smoothstep(.68*w,w,abs(d));}
float square(float t){return t*t;}
vec3 decal(vec2 p){
  vec2 t=p/vec2(1920.,1080.);
  if(any(lessThan(t,vec2(0.)))||any(greaterThan(t,vec2(1.)))) {
    vec2 edge=abs(p-vec2(960.,540.))-vec2(960.,540.);
    float d=length(max(vec2(0.),edge));
    vec3 color=mix(pink,cyan,clamp(p.x/1920.,0.,1.));
    return vec3(.042,.041,.147)+color*(panel(d-28.,4.)+.49*panel(d-51.,9.)+.33*exp(-d*.022));
  }
  return texture(picture,t).rgb;
}
vec3 reflection(vec3 r,vec2 d) {
  vec2 p=r.xy/max(.01,r.z)+d;
  vec3 bulb=vec3(1.,.95,.81);
  vec3 light=vec3(.035,.052,.145)+vec3(.63,.83,1.)*.48*smoothstep(.1,.88,-r.y);
  light+=1.6*bulb*panel(p.x+.63,.26)*panel(p.y+.56,.88);
  light+=1.4*vec3(.64,.86,1.)*panel(p.x-.27,.115)*panel(p.y+.7,.82);
  light+=.36*bulb*exp(-2.*dot(p+vec2(.02,.6),p+vec2(.02,.6)));
  float band=r.x*.71+r.z*.58+world.x*.000096;
  light+=pink*(.52*exp(-square(3.5*(band+.2)))+1.6*panel(band+.2,.06));
  light+=cyan*(.68*exp(-square(5.*(band-.96)))+1.43*panel(band-.96,.032));
  light+=bulb*(.19*exp(-square((r.y-.58)*4.))+.97*panel(p.y-.39*p.x-1.95,.25));
  light+=vec3(.73,.81,.99)*(.18+.34*smoothstep(-.42,.048,.3*r.x-r.y));
  if (r.z<0.) light=mix(light,decal(world.xy-world.z*r.xy/min(-.08,r.z)),.74*smoothstep(.0,.33,-r.z));
  return light;
}
void main(){
  vec3 n=normalize(N),v=normalize(eye-world);
  vec3 c=decal(world.xy);
  if(material==0){
    float sweep=exp(-square(21.*(v.x-v.y*.26-.11)));
    pixel=vec4(c+.046*sweep,1.); return;
  }
  vec3 r=reflect(-v,n);
  float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 l=reflection(r,(world.xy-vec2(960.,540.))*.00042);
  float shine=pow(max(0.,dot(n,normalize(vec3(-.41,-.74,.52)))),107.);
  if(material==1)c=vec3(.11,.12,.19)+l*.89+.38*rim+shine;
  if(material==2)c=vec3(.056,.036,.115)+l*.2+rim*.08;
  if(material==3)c=.22*vec3(.74,.91,1.)+.97*mix(cyan,pink,.5+.5*sin(world.x*.004));
  if(material==4)c=c*(.88+.1*n.z)+l*.093+shine*.43;
  pixel=vec4(c,1.);
}`;

function sphere() {
  const tri = [];
  const corner = (i, j) => {
    const a = (tau * i) / 80,
      b = (tau * j) / 80,
      p = [Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)];
    tri.push(...p, ...p, 1);
  };
  for (let j = 0; j < 40; j++)
    for (let i = 0; i < 80; i++) {
      corner(i, j);
      corner(i + 1, j);
      corner(i, j + 1);
      corner(i + 1, j);
      corner(i + 1, j + 1);
      corner(i, j + 1);
    }
  return tri;
}

// Sweep the same rubber, chrome and enamel profile round a disk or a tapered capsule.
function insert(length, tip, profile) {
  const tri = [];
  for (let k = 1; k < profile.length; k++) {
    const [r, z] = profile[k - 1],
      [r2, z2, dye] = profile[k];
    const rim = (i, top) => {
      const end = i > 40,
        angle = tau * ((end ? i - 41 : i) / 80 + (end ? 0.75 : 0.25));
      const x = Math.cos(angle),
        y = Math.sin(angle),
        scale = end ? tip : 1;
      const radius = (top ? r2 : r) * scale;
      tri.push((end ? length : 0) + x * radius, y * radius, top ? z2 : z, x * (z2 - z), y * (z2 - z), scale * (r - r2), dye);
    };
    for (let i = 0; i < 82; i++) {
      const j = (i + 1) % 82;
      rim(i, false);
      rim(j, false);
      rim(i, true);
      rim(j, false);
      rim(j, true);
      rim(i, true);
    }
  }
  return tri;
}
const pop = [
  [0.8, 0.0],
  [0.84, 0.36, 2],
  [1, 0.44, 1],
  [1.015, 0.54, 2],
  [0.94, 0.56, 1],
  [0.935, 0.63, 3],
  [1, 0.69, 1],
  [1, 0.84, 2],
  [0.958, 0.9, 1],
  [0.916, 0.96, 4],
  [0.72, 0.99, 4],
  [0, 1.03, 4],
];
const bar = [
  [0.86, 0],
  [0.91, 0.48, 1],
  [1, 0.52, 2],
  [1, 0.62, 3],
  [1, 0.9, 2],
  [0.952, 0.987, 1],
  [0.881, 1.04, 4],
  [0, 1.07, 4],
];

export function cabinet(width) {
  const h = (width * 9) / 16;
  const canvas = new OffscreenCanvas(width, h),
    gl = canvas.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('Multiball needs WebGL 2.');
  const decal = new OffscreenCanvas(width, h),
    c = decal.getContext('2d', { alpha: false });
  c.scale(width / 1920, h / 1080);
  gl.enable(gl.DEPTH_TEST);
  const program = linkProgram(gl, vertex, surface);
  gl.useProgram(program);
  const loc = (name) => gl.getUniformLocation(program, name);
  const eye = loc('eye'),
    view = loc('view'),
    part = loc('part'),
    focal = loc('focal');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const board = [
    [-4, -4],
    [-4, 4],
    [4, 4],
    [4, 4],
    [4, -4],
    [-4, -4],
  ].flatMap(([x, y]) => [960 + x * 1920, 540 + y * 1080, 0, 0, 0, 1, 0]);
  function build(vertices) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    for (let j = 0; j < 3; j++) {
      gl.enableVertexAttribArray(j);
      gl.vertexAttribPointer(j, j === 2 ? 1 : 3, gl.FLOAT, false, 28, j * 12);
    }
    return { vao, count: vertices.length / 7 };
  }
  const parts = {
    floor: build(board),
    pop: build(insert(0, 1, pop)),
    bat: build(insert(5.45, 0.59, bar)),
    pad: build(insert(2.28, 1, bar)),
    ball: build(sphere()),
  };
  return (paint, { x = 960, y = 540, tilt = 0, roll = 0, pitch = 0, zoom = 1 } = {}) => {
    if (gl.isContextLost()) throw new Error('Lost the pinball graphics context.');
    const pose = new DOMMatrix().translate(0, 0, -3300).rotate(tilt, pitch, roll).translate(-x, -y, 0);
    const at = pose.inverse();
    gl.uniform3f(eye, at.m41, at.m42, at.m43);
    gl.uniformMatrix4fv(view, false, pose.toFloat32Array());
    gl.uniform1f(focal, 3300 * zoom);
    const scene = [[parts.floor, new DOMMatrix()]];
    c.save();
    paint(c, (type, x, y, r, z = 0, angle = 0) => {
      const model = new DOMMatrix().translate(x, y, z).rotate(angle).scale(r, r, r);
      scene.push([parts[type], model]);
    });
    c.restore();
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, decal);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const [{ vao, count }, model] of scene) {
      gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(part, false, model.toFloat32Array());
      gl.drawArrays(gl.TRIANGLES, 0, count);
    }
    return canvas;
  };
}
