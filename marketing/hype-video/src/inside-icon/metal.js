import { linkProgram } from '../release-30/light.js';
import { mix, tau } from '../release-30/draw.js';

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in mat4 model;
layout(location=6) in float finish;
uniform mat4 camera;
uniform vec3 optic;
out vec3 view, n, local;
flat out int dye;
void main() {
  mat4 pose=camera*model;
  view=(pose*vec4(position,1.)).xyz;
  float z=-view.z;
  vec2 xy=(view.xy*optic.x+optic.yz*z)/vec2(960.,-540.);
  gl_Position=vec4(xy,z-120.,z);
  n=normalize(transpose(inverse(mat3(pose)))*normal);
  local=position;
  dye=int(finish);
}`;

const surface = `#version 300 es
precision highp float;
precision highp int;
in vec3 view,n,local;
flat in int dye;
uniform bool plume;
uniform vec2 atmosphere;
out vec4 pixel;
const vec3 palette[7]=vec3[7](
  vec3(1.,.51,.12),vec3(.066,.081,.098),vec3(.014,.40,.39),
  vec3(.67,.023,.052),vec3(.019,.105,.26),vec3(.92,.84,.65),vec3(.012,.78,.58));
float panel(float d,float w){ return 1.-smoothstep(w*.75,w,abs(d)); }
float lines(float p){return cos(p)*(1.-smoothstep(.9,3.,fwidth(p)));}
void main() {
  vec3 v=normalize(-view), N=normalize(n);
  N*=dot(N,v)<0.?-1.:1.;
  vec3 r=reflect(-v,N);
  vec3 raw=palette[dye];
  float stroke=0.;
  if(plume){
    float s=sin(local.x*3.14159);
    float vein=abs(local.y+.31*s)/max(.01,pow(max(s,0.),.68));
    stroke=1.-smoothstep(.026,.064,vein)+smoothstep(.86,.94,vein);
    raw=mix(raw,palette[0],stroke);
    raw*=1.+.075*lines(local.x*300.-vein*17.);
  }
  // Reflected strip lights, one broad warm key and a cool grazing highlight.
  float f=pow(1.-clamp(dot(N,v),0.,1.),3.4);
  float u=r.x-.35*r.y+.05*sin(atmosphere.x);
  vec3 hot=vec3(1.,.73,.39), cool=vec3(.38,.76,1.);
  vec3 room=vec3(.02,.027,.038)+.34*smoothstep(.61,.92,-r.y)*cool;
  room+=hot*(.44*exp(-pow(abs(u+.6)*3.,2.))+3.2*panel(u+.7,.047)+1.1*panel(u+.49,.092));
  room+=cool*(1.65*panel(u-.82,.098)+.52*panel(r.y+.44,.11));
  room+=hot*(2.3*panel(r.y-.63,.041)+.34*panel(r.y-.78,.23));
  room+=vec3(.7,1.,1.2)*3.*pow(max(0.,dot(r,normalize(vec3(.58,-.36,.7)))),58.);
  vec3 l=normalize(vec3(-.35,-.75,.65));
  float shade=.098+.48*pow(max(0.,dot(N,l)),1.7)+.048*clamp(r.z,0.,1.);
  vec3 c=raw*shade+room*(raw*.77+.065+f*.72);
  c+=f*(.31*cool+.31*raw)+.03*stroke;
  c*=1.+.03*lines(length(local.xy)*1800.);
  c=pow(c/(.72+c*.64),vec3(.57));
  float fog=atmosphere.y*smoothstep(900.,4350.,-view.z);
  c=mix(c,vec3(.034,.154,.192),fog*.85);
  pixel=vec4(c,1.);
}`;

// Mesh in XY with Z toward the viewer. Keep a hard normal break across profile corners.
function mesh(rows, cols, point) {
  const verts = [],
    index = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const u = i / rows,
        v = j / cols;
      const a = point(u - 0.00001, v),
        b = point(u + 0.00001, v),
        c = point(u, v - 0.00001),
        d = point(u, v + 0.00001);
      const [x, y, z] = b.map((p, k) => p - a[k]);
      const [r, s, t] = d.map((p, k) => p - c[k]);
      verts.push(...point(u, v), (y * t - z * s) * 1e8, (z * r - x * t) * 1e8, (x * s - y * r) * 1e8);
      if (i < rows && j < cols) {
        const k = i * (cols + 1) + j;
        index.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
      }
    }
  return { verts, index };
}

function brass(inside, teeth = 0) {
  const bevel = Math.min(0.015, (1 - inside) / 5);
  const profile = [
    [inside, 0],
    [inside, 0.82],
    [inside + bevel, 1],
    [inside + bevel * 2, 1],
    [1 - 2 * bevel, 1],
    [1 - bevel, 1],
    [1, 0.82],
    [1, 0],
    [1, -0.82],
    [1 - bevel, -1],
    [inside + bevel, -1],
    [inside, -0.82],
  ];
  return mesh(teeth ? teeth * 10 : 96, profile.length, (u, v) => {
    const k = (v + 1) * profile.length,
      i = Math.floor(k),
      p = k - i;
    const a = profile[i % profile.length],
      b = profile[(i + 1) % profile.length];
    const peak = Math.max(0, Math.min(1, 0.5 + Math.cos(u * tau * teeth) * 1.7));
    const r = (h) => h + (teeth && h > 0.94 ? (peak * 1.67) / teeth : 0);
    const radius = mix(r(a[0]), r(b[0]), p);
    return [Math.cos(tau * u) * radius, Math.sin(tau * u) * radius, mix(a[1], b[1], p)];
  });
}

export const brassGold = 0,
  black = 1,
  enamel = 2,
  ruby = 3,
  sapphire = 4,
  silver = 5,
  jade = 6;
export function makeMetal(width) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const gl = canvas.getContext('webgl2', { alpha: true, depth: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('Inside the Icon requires WebGL 2.');
  const program = linkProgram(gl, vertex, surface);
  const loc = (name) => gl.getUniformLocation(program, name);
  const camera = loc('camera'),
    optic = loc('optic'),
    plume = loc('plume'),
    ambience = loc('atmosphere');
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const models = gl.createBuffer();
  function prepare({ verts, index }) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, models);
    for (let i = 0; i < 5; i++) {
      gl.enableVertexAttribArray(i + 2);
      gl.vertexAttribPointer(i + 2, i === 4 ? 1 : 4, gl.FLOAT, false, 68, 16 * i);
      gl.vertexAttribDivisor(i + 2, 1);
    }
    return { vao, count: index.length, poses: [] };
  }
  function sphere(n) {
    return mesh(n, n / 2, (u, v) => {
      const p = 0.002 + (Math.PI - 0.004) * v;
      return [Math.cos(tau * u) * Math.sin(p), Math.sin(tau * u) * Math.sin(p), Math.cos(p)];
    });
  }
  const blade = mesh(32, 20, (u, v) => {
    const s = Math.sin(Math.PI * u),
      r = Math.max(0.001, s) ** 0.68;
    return [u, r * Math.cos(tau * v) - 0.31 * s, r * (Math.sin(tau * v) + 0.52)];
  });
  const parts = {
    ball: prepare(sphere(56)),
    bolt: prepare(sphere(16)),
    plume: prepare(blade),
    bezel: prepare(brass(0.88)),
    ring: prepare(brass(0.966)),
    collar: prepare(brass(0.59)),
    gear: prepare(brass(0.78, 32)),
    pinion: prepare(brass(0.45, 16)),
  };
  function place(shape, pose, dye, x, y, z, rx, ry, rz, angle = 0) {
    const m = pose.translate(x, y, z).rotate(angle).scale(rx, ry, rz);
    parts[shape].poses.push(...m.toFloat32Array(), dye);
  }
  return {
    paint(view, focal, x, y, angle, tunnel, compose) {
      if (gl.isContextLost()) throw new Error('Lost the clockwork graphics context.');
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(camera, false, view.toFloat32Array());
      gl.uniform3f(optic, focal, x, y);
      gl.uniform2f(ambience, angle, tunnel);
      compose(place);
      for (const part of Object.values(parts)) {
        if (!part.poses.length) continue;
        gl.uniform1i(plume, part === parts.plume);
        gl.bindVertexArray(part.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, models);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(part.poses), gl.STREAM_DRAW);
        gl.drawElementsInstanced(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0, part.poses.length / 17);
        part.poses.length = 0;
      }
      return canvas;
    },
  };
}
