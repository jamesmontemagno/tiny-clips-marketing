import { linkProgram } from '../release-30/light.js';
import { ease } from '../release-30/draw.js';

// From inside the drum, intersect rays with a unit cylinder. Turn to look along the axle to exit.
const vertex = `#version 300 es
out vec2 st;
void main(){
  st=2.*vec2(gl_VertexID&1,gl_VertexID>>1)-1.;
  gl_Position=vec4(st,0.,1.);
}`;
const film = `#version 300 es
precision highp float;
in vec2 st;
uniform vec3 pose;
uniform highp sampler2DArray pages;
out vec4 pixel;
void main() {
  float a=pose.x, yaw=pose.y, slide=pose.z;
  vec3 ray=vec3(st*vec2(1.,9./16.),mix(2.19,1.,min(a,1.)));
  ray.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*ray.yz;
  float y=ray.y/max(.0001,length(ray.xz))-slide;
  if(abs(y)>.305)discard;
  float s=1.27324*atan(ray.x,ray.z)+yaw+.5;
  vec2 uv=vec2((fract(s)-.5)*1.05,-y/.443)+.5;
  vec3 copper=vec3(1.,.73,.36);
  float shine=pow(.5+.5*cos(2.6*ray.x+1.7*a),24.);
  vec3 c=vec3(.029,.059,.095);
  if(all(lessThan(abs(uv-.5),vec2(.5)))) c=texture(pages,vec3(uv,mod(floor(s),8.))).rgb;
  else {
    float x=abs(fract(9.*s)-.5);
    if(x<.284 && abs(abs(y)-.258)<.019)discard;
    if (abs(y)>.29||abs(abs(y)-.228)<.002) c=copper*(.81+.2*cos(y*978.));
  }
  pixel=vec4(c+shine*copper*.29,1.);
}`;

export function makeDrum(width, frames) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const gl = canvas.getContext('webgl2', { alpha: true, depth: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('No film drum context.');
  const program = linkProgram(gl, vertex, film),
    pose = gl.getUniformLocation(program, 'pose');
  gl.useProgram(program);
  const target = gl.TEXTURE_2D_ARRAY,
    w = frames[0].width,
    h = frames[0].height;
  gl.bindTexture(target, gl.createTexture());
  gl.texStorage3D(target, 1, gl.RGBA8, w, h, frames.length);
  frames.forEach((frame, i) => gl.texSubImage3D(target, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, frame));
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return (p) => {
    if (gl.isContextLost()) throw new Error('Lost the film drum context.');
    const tilt = ease(p, 0.12, 0.68);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(pose, (tilt * Math.PI) / 2, 3.9 * ease(p, 0, 1), 1.88 * tilt * (1 - ease(p, 0.65, 1)));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return canvas;
  };
}
