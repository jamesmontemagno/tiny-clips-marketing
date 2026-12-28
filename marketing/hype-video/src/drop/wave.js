import { linkProgram } from '../release-30/light.js';
import { ease, out, tau } from '../release-30/draw.js';

const space = `#version 300 es
precision highp float;
uniform vec3 eye;
uniform vec4 wave; // phase, strike envelope, fly-through, bank
const vec3 sun = vec3(0., 5.2, -19.);
const float aspect = 16./9.;
const float focal = 1.88;
vec4 project(vec3 p) {
  vec3 f = normalize(vec3(0., mix(1.,3.35,wave.z), -6.-9.*wave.z) - eye);
  vec3 x = normalize(cross(f, vec3(sin(wave.w), cos(wave.w), 0.)));
  vec3 y = cross(x, f);
  p -= eye;
  float depth = dot(p,f);
  return vec4(focal*dot(p,x)/aspect, focal*dot(p,y), depth-.24, depth);
}
float sq(float x) { return x*x; }
`;
const sky =
  space +
  `
out vec2 at;
void main() {
  vec2 xy = 2.*vec2(gl_VertexID & 1, gl_VertexID >> 1) - 1.;
  vec4 source = project(sun);
  at = (xy*source.w-source.xy) * vec2(aspect,1.) / focal;
  gl_Position = vec4(xy,.9999,1.);
}`;
const light =
  space +
  `
in vec2 at;
out vec4 pixel;
void main() {
  float phase = wave.x, power = wave.y;
  float r = length(at), a = atan(at.x,at.y);
  float radius = 2.55 + power*.3, edge = abs(r-radius);
  vec3 c = mix(vec3(.025,.08,.28),vec3(.21,.025,.37),smoothstep(-16.,14.,at.x));
  c *= .22 + exp(-sq(.26*at.y+.75));
  c += mix(vec3(.39,.18,.91),vec3(.76,.23,.52),power)*exp(-r*.122);
  float spokes = pow(.5+.5*cos(96.*a),8.);
  float tick = 1.2 + (.6+.4*sin(6.*a+phase)) * power * (1.2+cos(a*15.+2.*phase));
  c += vec3(.62,.61,.9)*spokes*smoothstep(-.06,.06,min(r-radius-.44,radius+tick-r));
  c += vec3(.39,.31,.68)*exp(-32.*abs(r-radius-3.65));
  c += vec3(.63,.65,.85)*exp(-28.*abs(r-radius-.22));
  vec3 ember = mix(vec3(.44,.76,1.), vec3(1.,.49,.13),power);
  c += ember*(exp(-edge*1.6)+.26*exp(-edge*.23));
  c = mix(c, mix(vec3(.45,.23,.55),ember*1.12+vec3(.24),smoothstep(-radius,.6*radius,at.y)),
          1.-smoothstep(-.03,.03,r-radius));
  c += vec3(.85,.8,.44)*exp(-14.*edge);
  c += ember*.56*exp(-abs(at.y)*24.-r*.08);
  pixel = vec4(c,1.);
}`;

const keys =
  space +
  `
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 normal;
out vec3 pos;
out vec3 face;
out vec3 local;
flat out vec2 energy;
void main() {
  float phase = wave.x, power = wave.y;
  float z = 16. - float(gl_InstanceID / 41);
  float x = float(gl_InstanceID % 41) - 20.;
  float trace = abs(x - sin(z*.32+phase)*1.22);
  float spread = 6.+1.3*sin(phase-1.1) + 1.4*cos(.31*z+phase);
  float ridge = exp(-sq((trace-spread)*.43));
  float roll = .68+.32*sin(phase*2.+.46*z+.2*x);
  float swell = power*ridge*roll;
  float h = -1.5+.43*sin(.29*x+phase+.47*z)+.26*sin(.61*x-.28*z+phase);
  h += 1.7*ridge+9.4*swell;
  h += power*(1.-ridge)*(.64+.58*sin(trace*.92-.57*z-phase*2.));
  // The white-hot streak follows the valley floor, not the camera.
  energy = vec2(swell, power*exp(-trace*.78));
  pos = vec3(x,h,z) + xyz;
  face = normal;
  local = xyz;
  gl_Position = project(pos);
}`;
const metal =
  space +
  `
in vec3 face;
in vec3 pos;
in vec3 local;
flat in vec2 energy;
out vec4 pixel;
float strip(float d, float w) { return 1.-smoothstep(w-.025,w+.025,abs(d)); }
void main() {
  vec3 n = normalize(face);
  vec3 r = reflect(normalize(pos-eye),n);
  float fresnel = pow(max(0.,1.-dot(n,normalize(eye-pos))),3.);
  float left = smoothstep(-5.,6.,pos.x);
  vec3 tint = mix(vec3(.11,.68,1.), vec3(.86,.24,1.),left);
  tint = mix(tint,vec3(1.,.52,.13),smoothstep(.02,.46,energy.y));
  vec3 c = mix(vec3(.04,.06,.15),vec3(.23,.22,.45),n.y*.56+.3*energy.x);
  vec3 shine = vec3(.33,.43,.98)*smoothstep(-.6,.3,r.y);
  shine += vec3(.99,.57,.9)*strip(r.y+.15*r.z-.22,.13);
  shine += vec3(.55,.97,1.)*strip(r.x-.27*r.z+.42,.12);
  shine += vec3(.72,.83,1.)*strip(r.y+.68,.12);
  shine += vec3(1.,.9,.65)*strip(r.x-.65,.045);
  c += shine*(.23+.42*fresnel+.23*energy.x);
  c += tint*(.045+energy.x*.37+energy.y*.91);
  float spec = max(dot(r,normalize(sun-pos)),0.);
  c += vec3(1.,.58,.21)*pow(spec,44.)*1.7;
  c += vec3(.73,.96,1.)*pow(spec,140.);
  float band = abs(local.y+.28);
  c *= (.34+.66*exp(.97*local.y))*(1.-.86*strip(band,.093));
  c += tint*(.45+energy.x*1.3)*(.46*exp(-12.*band)+strip(band,.036));
  float d = length(pos-eye);
  c = mix(c, vec3(.33,.13,.61)+vec3(.5,.28,.06)*exp(-sq(.12*pos.x)),min(.68,sq(.021*d)));
  pixel = vec4(c,1.);
}`;
const sparks =
  space +
  `
uniform float width;
out float energy;
float hash(float n) { return fract(419.2*sin(float(gl_VertexID)*74.6+n)); }
void main() {
  float travel = fract(hash(31.) + wave.x/6.283185);
  vec3 pos = vec3(hash(12.)*34.-17., travel*16.-3., hash(7.)*31.-19.);
  gl_Position = project(pos);
  gl_PointSize = clamp(width*.075*(.4+hash(15.))/max(gl_Position.w,1.),2.,width*.04);
  energy = (wave.y+.16)*hash(92.)*sin(travel*3.14159);
}`;
const sparkle =
  space +
  `
in float energy;
out vec4 pixel;
void main() {
  vec2 p = gl_PointCoord*2.-1.;
  float r = length(p);
  pixel = vec4(vec3(1.,.74,.39)*energy*(exp(-r*4.) + exp(-65.*sq(r))),1.);
}`;

// One rounded column, instanced across the entire field. Interpolate normals around the shoulder.
function column() {
  const vertices = [];
  function rim(i, angle, y) {
    const q = Math.floor(i / 3);
    const p = ((q + (i % 3) / 2) * tau) / 4;
    const x = Math.cos(p),
      z = Math.sin(p),
      c = Math.cos(angle),
      s = Math.sin(angle);
    const radius = 0.036 + 0.073 * c;
    return [
      (q === 0 || q === 3 ? 0.36 : -0.36) + radius * x,
      y + 0.073 * s,
      (q < 2 ? 0.36 : -0.36) + radius * z,
      c * x,
      s,
      c * z,
    ];
  }
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12;
    let a = rim(i, 0, -16),
      b = rim(j, 0, -16);
    for (const angle of [0, tau / 8, tau / 4]) {
      const c = rim(i, angle, -0.073),
        d = rim(j, angle, -0.073);
      vertices.push(...a, ...c, ...b, ...b, ...c, ...d);
      a = c;
      b = d;
    }
    vertices.push(...a, 0, 0, 0, 0, 1, 0, ...b);
  }
  return new Float32Array(vertices);
}

export const strike = (d) => out(d, 0, 1.75) * (1 - ease(d, 2.45, 3.94));

export function makeWave(width) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('DROP needs WebGL 2 to draw the wave.');
  function prepare(vs, fs) {
    const p = linkProgram(gl, vs, fs);
    gl.useProgram(p);
    gl.uniform1f(gl.getUniformLocation(p, 'width'), width);
    const eye = gl.getUniformLocation(p, 'eye');
    const wave = gl.getUniformLocation(p, 'wave');
    return (pos, mood) => {
      gl.useProgram(p);
      gl.uniform3fv(eye, pos);
      gl.uniform4fv(wave, mood);
    };
  }
  const field = prepare(keys, metal),
    dome = prepare(sky, light),
    dust = prepare(sparks, sparkle);
  const mesh = column();
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE);
  let last;
  return function view(d, flight = 0, bank = 0) {
    if (gl.isContextLost()) throw new Error('Lost the DROP wave buffer.');
    const key = `${d}:${flight}:${bank}`;
    if (key === last) return canvas;
    last = key;
    const phase = (tau * d) / 6;
    const eye = [1.65 * Math.sin(phase) * (1 - 0.75 * flight), 6.35 - 4.6 * flight, 15.6 - 21 * flight];
    const mood = [phase, strike(d), flight, bank];
    gl.clear(gl.DEPTH_BUFFER_BIT);
    field(eye, mood);
    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.length / 6, 41 * 34);
    gl.bindVertexArray(null);
    dome(eye, mood);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    dust(eye, mood);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS, 0, 850);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    return canvas;
  };
}
