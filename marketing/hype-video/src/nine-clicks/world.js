import { linkProgram } from '../release-30/light.js';
import { ease, tau } from '../release-30/draw.js';
import { cityMesh } from './cities.js';

const header = `#version 300 es
precision highp float;
uniform vec3 eye;
uniform vec4 air; // bank, time of day, water, city
uniform vec3 sky, haze;
const vec2 halfSize=vec2(960.,540.);
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
`;
const texture = `
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1.,0)),u.x),mix(hash(i+vec2(0,1.)),hash(i+1.),u.x),u.y);
}
float cloud(vec2 p){return .52*noise(p)+.26*noise(p*2.41)+.16*noise(p*6.53)+.06*noise(p*14.21);}
float ramp(float x){return clamp(.5+x/max(.0001,fwidth(x)),0.,1.);}
vec3 pool(){return air.z>.5 ? mix(vec3(.042,.44,.56),vec3(.11,.054,.29),air.y):mix(sky*.5,haze*.7,.32);}
`;
const screen =
  header +
  `
out vec2 xy;
void main(){
  vec2 st=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  xy=st*halfSize;
  gl_Position=vec4(st,.9999,1.);
}`;
const sky =
  header +
  texture +
  `
in vec2 xy;
out vec4 pixel;
void main(){
  vec2 a=turn(-air.x)*xy+vec2(0.,126.);
  vec2 p=vec2(a.x,abs(a.y));
  float night=air.y;
  vec2 sun=vec2(528.+75.*cos(air.w),315.-67.*sin(air.w));
  vec2 src=p-sun;
  float radius=length(src);
  vec3 light=mix(vec3(1.,.86,.45),vec3(1.,.65,.7),night);
  vec3 c=mix(sky,haze,exp(-pow(p.y/329.,1.3)));
  c+=.32*light*exp(-radius*.002);
  float disc=154.-night*34.;
  c=mix(c,light+.42*clamp(src.y/disc+.53,0.,1.),ramp(disc-radius));
  float ring=abs(radius-disc-26.);
  c+=light*.34*ramp(.78-ring)+light*.43*exp(-abs(radius-disc)*.013);
  if(night>.5){
    vec2 st=p*.031;
    vec2 pos=vec2(hash(floor(st)),hash(floor(st)+98.));
    c+=.69*ramp(.057-length(fract(st)-(.8*pos+.1)))*step(.72,pos.x);
  }
  float vapor=cloud(p*vec2(.0031,.016)+air.w);
  float cloud=smoothstep(.54,.77,vapor)*(1.-smoothstep(180.,598.,p.y));
  c=mix(c,mix(haze,vec3(1.,.97,.86),.69-night*.37),.67*cloud);
  float ridge=(68.+76.*sin(p.x*.005+air.w)+90.*noise(vec2(p.x*.011,4.))) *
    ((air.w==1.|| air.w==2.||air.w==7.)?1.:.18);
  if(air.w==8.)ridge+=185.*clamp((350.-abs(p.x-49.))/310.,0.,1.);
  c=mix(c,mix(haze,sky,p.y/386.+.15),ramp(ridge-p.y));
  if(air.w==8.) c+=.29*ramp(min(ridge-p.y,p.y-152.+6.*sin(.15*p.x)));
  if(a.y<0.){
    vec2 pos=eye.xz+eye.y*vec2(p.x,1040.)/max(.004,p.y);
    float glint=exp(-.011*abs(src.x));
    if(air.z>.5){
      float waves=noise(pos*vec2(.28,4.7));
      c=mix(pool(),c, .39+.51*exp(-.011*p.y));
      c+=glint*light*(.13+max(0.,waves-.46)*2.26);
      c+=.16*smoothstep(.76,.94,waves);
    } else {
      c=mix(pool(),c,.14+.64*exp(-.012*p.y));
      c+=.18*light*glint;
      if(air.w==0.||air.w==8.) {
        float dash=ramp(1.85-abs(mod(pos.y,8.)-4.))*ramp(.14-abs(abs(pos.x)-11.));
        float median=ramp(.096-abs(abs(pos.x)-.23));
        c+=.59*max(dash,median)*light;
      }else{
        vec2 paver=abs(fract(.36*pos+.5)-.5);
        c-=.07*ramp(.019-min(paver.x,paver.y));
      }
    }
  }
  pixel=vec4(c,1.);
}`;
const streets =
  header +
  `
layout(location=0)in vec3 position;
layout(location=1)in vec4 finish;
uniform float side;
out vec3 point;
flat out vec4 tile;
void main(){
  point=position;tile=finish;
  vec3 d=position*vec3(1.,side,1.)-eye;
  vec2 local=vec2(d.x,d.y)*1040.+vec2(0.,-126.*d.z);
  gl_Position=vec4((turn(air.x)*local)/halfSize,d.z-1.,d.z);
}`;
const shades =
  header +
  texture +
  `
in vec3 point;
flat in vec4 tile;
uniform float side;
out vec4 pixel;
void main(){
  float night=air.y, kind=tile.w;
  vec3 n=normalize(cross(dFdx(point),dFdy(point)))*-side;
  float l=dot(n,normalize(vec3(-1.,.61,-.45)));
  float z=point.z-eye.z;
  vec3 warm=vec3(1.,.66,.31),skyLight=vec3(.24,.09,.27);
  vec3 color=tile.rgb;
  float amt=clamp(.68*l+.32,0.,1.);
  vec3 c=mix(color*.44+skyLight*.52,color*(1.16-.34*night)+vec3(.24,.147,.071),amt);
  if(kind==1.)c=1.06*color+.11;
  else {
    if(kind==2.||kind==3.){
      bool glass=kind==3.;
      float u=abs(n.x)>abs(n.z)?point.z:point.x;
      vec2 cell=vec2(u,point.y)*(glass?vec2(1.,.88):vec2(.44,.35));
      vec2 dp=(glass?vec2(.398,.336):vec2(.24,.304))-abs(fract(cell)-.5);
      float pane=ramp(min(dp.x,dp.y));
      float seed=hash(floor(cell));
      vec3 tint=seed>.515?warm:mix(haze,vec3(.4,.98,1.),night);
      float reflectance=.57+.45*cos(.23*(u-.59*point.y));
      vec3 film=glass?mix(c*.96,sky*.55,reflectance):mix(c*.19,vec3(.12,.033,.19),.29);
      film=mix(film,tint*(.92+amt*.31),smoothstep(.36-.22*night,.54,abs(seed-.5)));
      c=mix(c,film,pane);
      if(!glass)c+=.2*ramp(min(.31-abs(fract(cell.x)-.5),.039-abs(fract(cell.y)-.18)));
    }
    if(kind==4.) c*=.62+.32*max(0.,n.y)+.18*hash(floor(point.xy*4.));
    c*=mix(.42,1.,1.-exp(-point.y*.31));
    c+=.284*warm*max(0.,n.y)*amt;
    c=mix(c,c*vec3(.61,.56,.89)+vec3(.12,.054,.24),night*.54);
  }
  float far=smoothstep(111.,307.,z);
  c=mix(c,haze,.085+.56*far+.21*exp(-.003*point.y*point.y)*smoothstep(45.,132.,z));
  if(side<0.){
    float wave=air.z>.5?noise(vec2(point.x*.51,point.y*5.64)):0.5;
    float k=mix(.32,.71,air.z)+.36*(wave-.5);
    c=mix(pool(),c,k*(.31+.69*exp(-point.y/(6.+26.*air.z))));
    c+=.18*smoothstep(.74,.89,wave);
  }
  pixel=vec4(c,1.);
}`;

const earth =
  header +
  texture +
  `
in vec2 xy;
uniform sampler2D land;
uniform vec4 globe;
out vec4 pixel;
void main(){
  vec2 p=(xy-globe.xy)/globe.z;
  float radius=length(p), inside=ramp(1.-radius);
  float rim=exp(-abs(radius-1.)*18.);
  vec3 n=normalize(vec3(p,sqrt(max(.0001,1.-dot(p,p)))));
  vec3 pos=n;
  pos.xy=turn(.24)*pos.xy;
  pos.yz=turn(-.45)*pos.yz;
  vec2 geo=vec2(atan(pos.x,pos.z)+globe.w,asin(clamp(pos.y,-1.,1.)));
  vec2 t=vec2(.5)+geo/vec2(6.283185,-3.14159);
  float mask=textureLod(land,t,0.).r;
  float edge=mask-textureLod(land,t-vec2(.001,.003),0.).r;
  float l=dot(n,normalize(vec3(-.58,.78,.68)));
  float f=clamp(.6*l+.4,0.,1.);
  vec3 deep=vec3(.065,.06,.4),lit=vec3(.085,.48,1.);
  vec3 c=mix(mix(deep,lit,f*f),mix(vec3(.029,.21,.49),vec3(.16,.83,.72),f),mask);
  c+=clamp(edge,-1.,1.)*vec3(.39,.29,.11)*(.35+.65*f);
  vec2 grid=abs(fract(geo*(12./3.14159)+.5)-.5);
  c+=.16*ramp(.009-min(grid.x,grid.y));
  float haze=smoothstep(.61,.82,cloud(geo*vec2(3.8,10.)+sin(geo.x*3.)*.38));
  c+=haze*vec3(.22,.28,.36)*f*f;
  c+=rim*vec3(.27,.58,.66)+ (1.-n.z)*vec3(.1,.125,.25);
  c+=pow(max(0.,l),24.)*.28;
  vec3 air=vec3(.166,.58,1.)*rim;
  pixel=vec4(mix(air,c,inside),max(rim,inside));
}`;

// Each island on the public-domain land plate can contain interior rings (lakes).
async function coastline(gl) {
  const res = await fetch('../assets/nine-clicks/land.json');
  if (!res.ok) throw new Error(`Could not load Natural Earth (${res.status}).`);
  const map = new OffscreenCanvas(4096, 2048),
    c = map.getContext('2d');
  c.fillStyle = 'black';
  c.fillRect(0, 0, 4096, 2048);
  c.fillStyle = 'white';
  for (const { geometry } of (await res.json()).features) {
    c.beginPath();
    for (const loop of geometry.coordinates) {
      loop.forEach(([lon, lat], i) => c[i ? 'lineTo' : 'moveTo'](((lon + 180) * 4096) / 360, ((90 - lat) * 2048) / 180));
      c.closePath();
    }
    c.fill('evenodd');
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

const climates = [
  [0x154795, 0xff966b, 0, 0],
  [0x411c81, 0xffac69, 0.13, 0],
  [0x076aaa, 0x83efe1, 0, 1],
  [0x38419a, 0xffa194, 0, 1],
  [0x005185, 0xdbd1a7, 0, 0],
  [0xa53575, 0xffb45d, 0.16, 1],
  [0x241168, 0xfe518f, 0.87, 1],
  [0x182669, 0xc096ff, 0.61, 0],
  [0x110e41, 0x8854e6, 1, 0],
];
const rgb = (n) => [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
export async function makeWorld(width) {
  const canvas = new OffscreenCanvas(width, (width * 9) / 16);
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (!gl) throw new Error('The flight needs WebGL 2.');
  function prepare(vs, fs) {
    const prog = linkProgram(gl, vs, fs),
      vars = {};
    for (const varName of ['sky', 'haze', 'eye', 'air', 'globe', 'side'])
      vars[varName] = gl.getUniformLocation(prog, varName);
    return (i, pose, bank) => {
      if (gl.isContextLost()) throw new Error('Lost the world graphics context.');
      gl.useProgram(prog);
      if (pose) {
        const [top, base, night, wet] = climates[i];
        gl.uniform3fv(vars.eye, pose);
        gl.uniform4f(vars.air, bank, night, wet, i);
        gl.uniform3fv(vars.sky, rgb(top));
        gl.uniform3fv(vars.haze, rgb(base));
      }
      return vars;
    };
  }
  const ball = prepare(screen, earth),
    air = prepare(screen, sky),
    town = prepare(streets, shades);
  await coastline(gl);
  const meshes = climates.map((_, i) => {
    const data = cityMesh(i),
      vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const j of [0, 1]) {
      gl.enableVertexAttribArray(j);
      gl.vertexAttribPointer(j, 3 + j, gl.FLOAT, false, 28, 12 * j);
    }
    return { vao, count: data.length / 7 };
  });
  function plate() {
    gl.bindVertexArray(null);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return {
    globe(c, x, y, r, longitude) {
      gl.uniform4f(ball().globe, x - 960, 540 - y, r, longitude);
      plate();
      c.drawImage(canvas, 0, 0, 1920, 1080);
    },
    city(c, i, d) {
      let bend = Math.sin((d / 5 + i) * Math.PI),
        bank = -0.093 * bend,
        z = d * 10.2,
        y = 11.1 - 3 * bend;
      if (i === 5) {
        bank *= 0.48;
        z = d * 6 + 46 * ease(d, 2.93, 4.88);
        y = 5.6;
      }
      if (i === 8) {
        const p = Math.min(d, 2);
        z = 19 * p * (1 - 0.25 * p) + 20;
        bend = Math.sin(((d - 2) * tau) / 3);
        bank = -0.062 * bend;
        y = 8.5;
      }
      const pose = [-6 * bend, y, z];
      air(i, pose, bank);
      plate();
      const { vao, count } = meshes[i];
      gl.bindVertexArray(vao);
      gl.enable(gl.DEPTH_TEST);
      const { side } = town(i, pose, bank);
      for (const pass of [-1, 1]) {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(side, pass);
        gl.drawArrays(gl.TRIANGLES, 0, count);
      }
      c.drawImage(canvas, 0, 0, 1920, 1080);
    },
  };
}
