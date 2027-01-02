import { linkProgram } from '../release-30/light.js';

// Vary the exponent of one instanced unit sphere to get soft blocks, oval beads and tablets.
const vertex = `#version 300 es
layout(location=0) in mat4 model;
layout(location=4) in vec4 paint;
layout(location=5) in vec4 state;
out vec3 normal, p;
flat out vec3 color;
flat out vec4 voice;
void main() {
  float a=6.2831853*float(gl_VertexID%49)/48.;
  float b=3.14159265*float(gl_VertexID/49)/24.;
  vec3 unit=vec3(sin(b)*cos(a),cos(b),sin(b)*sin(a));
  float k=paint.w;
  p=sign(unit)*pow(abs(unit),vec3(k));
  vec4 pos=model*vec4(p,1.);
  gl_Position=vec4((pos.xy-vec2(960.,540.))/vec2(960.,-540.),-pos.z/4000.,1.);
  normal=transpose(inverse(mat3(model)))*(sign(unit)*pow(abs(unit),vec3(2.-k)));
  voice=state;
  color=paint.rgb;
}`;
const surface = `#version 300 es
precision highp float;
in vec3 normal, p;
flat in vec3 color;
flat in vec4 voice;
out vec4 pixel;
const vec3 ink=vec3(.078,.046,.164);
float coverage(float d){return clamp(.5-d/max(.001,fwidth(d)),0.,1.);}
float blob(vec2 p, vec2 size){return coverage(length(p/size)-1.);}
float dotAt(vec2 p,float r){return coverage(length(p)-r);}
vec3 expression(vec3 c) {
  vec2 q=vec2(abs(p.x),p.y);
  float open=voice.y, width=voice.z, blink=voice.w;
  float blush=length((q-vec2(.61,.22))*vec2(1.,1.35));
  c=mix(c,vec3(1.,.14,.35),.54*(1.-smoothstep(.04,.23,blush)));
  for(int i=0;i<3;i++) c=mix(c,vec3(1.),.63*dotAt(q-vec2(.54+float(i)*.073,.19-.042*float(i%2)),.016));
  vec2 e=q-vec2(.442,-.095);
  vec2 brow=e+vec2(-.016,.31+open*.08-.22*e.x-2.*e.x*e.x);
  c=mix(c,ink,.75*blob(brow,vec2(.082,.023)));
  e.y+=blink*(.028-3.85*e.x*e.x);
  vec2 sz=vec2(.109,.164-.142*blink);
  vec3 eye=ink+vec3(.014,.24,.44)*smoothstep(.012,.14,e.y);
  vec2 o=vec2(e.x*sign(p.x),e.y/(1.-.87*blink));
  float star=dotAt(o-vec2(-.035,-.067),.041)+dotAt(o-vec2(.043,.021),.019);
  eye=mix(eye,vec3(1.),star*(1.-blink));
  c=mix(c,c*1.16+.08,blob(e-vec2(0,.013),sz+.008));
  c=mix(c,eye,blob(e,sz));

  vec2 m=vec2(p.x,p.y-.12-.093*open);
  m.y+=mix(2.14,.6*width,open)*m.x*m.x;
  vec2 shape=vec2(.223+open*(width-.22),.026+.21*open);
  vec3 cavity=mix(ink,vec3(.51,.063,.26),smoothstep(0.,.18,m.y));
  cavity=mix(cavity,vec3(1.,.35,.46),blob(m-vec2(.027,shape.y),vec2(.147,.102))*open);
  cavity=mix(cavity,vec3(1.,.96,.86),blob(m+vec2(.052,shape.y),vec2(.047,.061))*open*step(.19,width));
  c=mix(c,c*1.15+.13,blob(m-vec2(0,.011),shape+.008));
  return mix(c,cavity,blob(m,shape));
}
void main() {
  vec3 n=normalize(normal), v=vec3(0.,0.,1.), r=reflect(-v,n);
  vec3 key=normalize(vec3(-.41,-.66,.46));
  float light=clamp(.43+.56*dot(key,n),0.,1.);
  float bounce=pow(max(0.,1.-abs(n.z)),3.);
  vec3 c=color*mix(vec3(.49,.31,.57),vec3(1.06,1.04,1.),light)+.034*light;
  c+=vec3(.24,.15,.24)*smoothstep(.62,1.,n.y);
  c+=vec3(.32,.41,.38)*smoothstep(.76,1.,dot(n,normalize(vec3(.85,-.52,.02))));
  c+=vec3(.49,.26,.14)*bounce;
  float spec=max(0.,dot(r,key));
  c+=pow(spec,7.)*.16+pow(spec,54.)*.18;
  if (voice.x==1. && p.z>.19)c=expression(c);
  if (voice.x==2.){ // Satin chrome for the microphone, rims and glasses.
    float stripe=abs(r.y+.34*r.x+.02);
    c*=.53+.45*smoothstep(.09,.23,stripe);
    c+=.59*smoothstep(.53,.8,abs(r.x))+.51*pow(spec,17.)+.39*coverage(abs(stripe-.47)-.033);
  }
  if(voice.x==3. && p.z>.2){
    vec2 xy=abs(p.xy)-.59;
    float d=length(vec2(min(xy.x,xy.y)-clamp(min(xy.x,xy.y),-.41,0.),max(xy.x,xy.y)))-.068;
    c=mix(c,vec3(1.),coverage(min(length(p.xy)-.196,d)));
  }
  pixel=vec4(c,1.);
}`;

export function makeVinyl(width) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const gl = canvas.getContext('webgl2', { alpha: true, depth: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL 2 is required for the toy stage.');
  gl.useProgram(linkProgram(gl, vertex, surface));
  gl.enable(gl.DEPTH_TEST);
  const indices = [];
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 48; x++) {
      const i = 49 * y + x;
      indices.push(i, i + 1, i + 49, i + 1, i + 50, i + 49);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (let i = 0; i < 6; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 96, i * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  const instances = [];
  function shape(root, color, x, y, z, w, h, d, angle = 0, round = 1, finish = 0, state = [0, 0, 0]) {
    const model = root.translate(x, y, z).rotate(angle).scale(w, h, d);
    const rgb = Number.parseInt(color.slice(1), 16);
    instances.push(
      ...model.toFloat32Array(),
      (rgb >> 16) / 255,
      ((rgb >> 8) & 255) / 255,
      (rgb & 255) / 255,
      round,
      finish,
      ...state
    );
  }
  return (c, cast) => {
    if (gl.isContextLost()) throw new Error('The toy stage lost its graphics context.');
    instances.length = 0;
    cast(shape);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(instances), gl.STREAM_DRAW);
    gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, instances.length / 24);
    c.drawImage(canvas, 0, 0, 1920, 1080);
  };
}
