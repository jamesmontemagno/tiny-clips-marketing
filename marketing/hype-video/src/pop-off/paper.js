import { linkProgram } from '../release-30/light.js';
import { buildings, height, right } from './map.js';
import { ease, mix, out, pulse, span } from '../release-30/draw.js';

const vertex = `#version 300 es
precision highp float;
uniform vec3 eye, aim;
uniform vec4 block;
uniform float bank, tower;
uniform int face;
out vec2 uv;
out vec2 size;
void main() {
  vec2 st=vec2(gl_VertexID&1,gl_VertexID>>1);
  uv=st;
  vec3 p=vec3(st,1.);
  size=block.zw;
  if(face>0) {
    size=vec2(face<3?block.z:block.w,tower);
    p.z=1.-st.y;
    if(face==1)p.xy=vec2(st.x,1.);
    if(face==2)p.xy=vec2(1.-st.x,0.);
    if(face==3)p.xy=vec2(0.,st.x);
    if(face==4)p.xy=vec2(1.,1.-st.x);
  }
  p=vec3(block.xy+p.xy*block.zw,p.z*tower)-eye;
  vec3 forward=normalize(aim-eye), across=vec3(cos(bank),sin(bank),0.);
  across=normalize(across-forward*dot(forward,across));
  vec3 up=cross(forward,across);
  float depth=dot(p,forward);
  gl_Position=vec4(1.7*dot(p,across)*9./16.,1.7*dot(p,up),depth-8.,depth);
}`;
const faceColor = `#version 300 es
precision highp float;
uniform sampler2D page;
uniform vec4 block;
uniform float tower;
uniform highp int face, palette;
in vec2 uv,size;
out vec4 pixel;
const vec3 ink=vec3(.078,.075,.16);
const vec3 dyes[5]=vec3[5](vec3(.08,.84,1.),vec3(.54,.4,1.),vec3(1.,.32,.61),vec3(.79,.07,.36),vec3(1.,.62,.05));
vec3 art(vec2 v){return texture(page,(block.xy+v*block.zw)/vec2(1400.,840.)).rgb;}
float ramp(float n) {return clamp(.5+n/max(fwidth(n),.1),0.,1.);}
void main(){
  vec2 p=uv*size;
  if(face==-1){
    vec2 v=(abs(uv-.5)-.5)*size;
    float a=.47*smoothstep(0.,16.,-max(v.x,v.y));
    pixel=vec4(ink*a,a);
    return;
  }
  vec3 c=art(uv);
  if(face>0){
    vec3 dye=dyes[palette];
    vec2 edge=min(p,size-p);
    c=dye;
    vec2 dots=vec2(p.x-p.y,p.x+p.y)*.07;
    c=mix(c,ink,ramp(.42*uv.y-length(fract(dots)-.5))*.72);
    c*=.6+.48*(1.-uv.y);
    if(face==1||face==3){
      vec2 box=vec2(.78*size.x,.78*size.x*block.w/block.z);
      vec2 label=(p-vec2(.5*size.x,20.+box.y*.5))/box+.5;
      if(all(lessThan(abs(label-.5),vec2(.5)))) c=art(label);
    }
    if(face>2) c=mix(c,ink,.36);
    c=mix(c,vec3(.98),ramp(2.-abs(p.y-8.)));
    c=mix(c,ink,ramp(3.-min(edge.x,edge.y)));
  }
  pixel=vec4(c,1.);
}`;

// Visible sheet length is flat below the drum and follows an arc above the tangent.
const rollerVertex = `#version 300 es
out vec2 xy;
void main(){
  vec2 st=vec2(gl_VertexID&1,gl_VertexID>>1);
  xy=st*vec2(1920.,1080.);
  gl_Position=vec4(st*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const rollerColor = `#version 300 es
precision highp float;
uniform sampler2D page;
uniform vec3 sheet;
in vec2 xy;
out vec4 pixel;
void main(){
  float y=xy.y-258.;
  float sine=clamp(-y/172.,0.,1.);
  if(sine>=1.)discard;
  float a=asin(sine), curve=cos(a);
  vec2 p=vec2((xy.x-960.)*(1.+.1*(1.-curve)),(y<0.?-172.*a:y)-sheet.z);
  vec2 uv=p/sheet.xy+vec2(.5,0.);
  vec2 d=(abs(uv-.5)-.5)*sheet.xy;
  float margin=max(d.x,d.y);
  vec3 ink=vec3(.078,.075,.16);
  if(margin>23.){
    float alpha=.64*exp(-(margin-23.)*.052);
    pixel=vec4(ink*alpha,alpha);
    return;
  }
  vec3 c=texture(page,uv).rgb;
  if(margin>0.) c=(margin>19. || margin<3.) ? ink : vec3(.99,.96,.88);
  c=c*mix(.34,1.,curve)+.24*(1.-smoothstep(0.,.23,abs(sine-.47)));
  pixel=vec4(c,1.);
}`;

export function makePaper(width, images) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('The paper stage needs WebGL 2.');
  function upload(page) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const edge of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, edge, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const scene = linkProgram(gl, vertex, faceColor),
    roller = linkProgram(gl, rollerVertex, rollerColor);
  const uniforms = Object.fromEntries(
    ['eye', 'aim', 'bank', 'tower', 'face', 'palette', 'block'].map((n) => [n, gl.getUniformLocation(scene, n)])
  );
  const sheet = gl.getUniformLocation(roller, 'sheet');
  const floor = upload(images.map),
    pages = images.prints.map(upload);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function begin(p) {
    if (gl.isContextLost()) throw new Error('Lost the paper stage context.');
    gl.useProgram(p);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  function quad(i) {
    gl.uniform1i(uniforms.face, i);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return {
    city(b, cues) {
      begin(scene);
      gl.bindTexture(gl.TEXTURE_2D, floor);
      const dive = ease(b, 0.3, 4.7),
        leap = out(b, cues.stage, 9.4),
        end = ease(b, 10.48, cues.flat);
      const speed = span(b, 2, cues.stage);
      const move = (a, k, h, z) => mix(mix(mix(a, k, dive), h, leap), z, end);
      gl.uniform3f(
        uniforms.eye,
        move(724, 551 + 174 * speed, 510 + 22 * b, 700),
        move(926, 863 - speed * 246, 1160, 420),
        move(617, 162, 635, 714)
      );
      gl.uniform3f(uniforms.aim, move(916, 892, 925, 700), move(400, 470, 288, 420), move(42, 135, 174, 0));
      gl.uniform1f(uniforms.bank, move(-0.16, 0.36 - 0.63 * speed, -0.12, 0));
      const towers = buildings.map(([, y, , , h]) => {
        const start = cues.unfold - y / 480;
        return h * (0.12 + 0.88 * out(b, start, start + 2) + 0.13 * pulse(b, start + 1, 0.36)) * (1 - end);
      });
      gl.disable(gl.DEPTH_TEST);
      gl.uniform4f(uniforms.block, 0, 0, right, height);
      gl.uniform1f(uniforms.tower, 0);
      quad(0);
      buildings.forEach(([x, y, w, h], i) => {
        const a = towers[i] * 0.29;
        gl.uniform4f(uniforms.block, x - 5, y, w + a, h + 0.63 * a);
        quad(-1);
      });
      gl.enable(gl.DEPTH_TEST);
      buildings.forEach(([x, y, w, h, , palette], i) => {
        gl.uniform1f(uniforms.tower, towers[i]);
        gl.uniform1i(uniforms.palette, palette);
        gl.uniform4f(uniforms.block, x, y, w, h);
        for (let face = 0; face <= 4; face++) quad(face);
      });
      return canvas;
    },
    feed(scroll) {
      begin(roller);
      gl.disable(gl.DEPTH_TEST);
      for (let i = 0; i < 3; i++) {
        const offset = scroll - i * 810;
        if (offset < -1060 || offset > 946) continue;
        const { width, height } = images.prints[i];
        gl.bindTexture(gl.TEXTURE_2D, pages[i]);
        gl.uniform3f(sheet, (720 * width) / height, 720, offset);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      return canvas;
    },
  };
}
