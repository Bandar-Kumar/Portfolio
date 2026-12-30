/**
 * Every visual on the site is one full-screen fragment shader per scene.
 * No textures, models or video: the scenes are computed from maths, which keeps the download tiny.
 *
 * Shared uniforms: uP = scene parameters (meaning differs per scene, see lib/engine.ts),
 * uShift = where the subject sits on screen, uLocal = how far the reader is through the section.
 */
const COMMON = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes;
uniform vec2 uShift;
uniform float uTime, uAlpha, uDim, uLocal, uTone;
uniform int uSteps;
uniform vec4 uP;

float hash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float noise(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }

vec3 starLayer(vec3 d,float scale,float cut,float k){
  vec3 p=d*scale, id=floor(p), f=fract(p)-.5;
  float r=hash(id);
  if(r<cut) return vec3(0);
  vec3 off=(vec3(hash(id+3.1),hash(id+5.7),hash(id+9.2))-.5)*.6;
  float b=exp(-dot(f-off,f-off)*k)*pow((r-cut)/(1.-cut),3.)*2.6;
  return b*mix(vec3(1.,.86,.7),vec3(.78,.87,1.),hash(id+1.7));
}
vec3 sky(vec3 d){
  vec3 c=starLayer(d,42.,.93,420.)+starLayer(d.zxy,85.,.95,170.)*.6;
  float band=exp(-pow(dot(d,normalize(vec3(.3,.9,.25)))*3.2,2.));
  float n=fbm(d*3.+2.);
  c+=band*n*n*vec3(.052,.048,.055);
  return c;
}
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void emit(vec3 c){
  vec2 q=gl_FragCoord.xy/uRes-.5;
  c*=uDim*(1.-dot(q,q)*.7);
  c=pow(aces(c),vec3(1./2.2));
  c+=(hash(vec3(gl_FragCoord.xy,fract(uTime)*60.))-.5)/160.;
  outColor=vec4(c,uAlpha);
}
vec2 screen(){ return (2.*gl_FragCoord.xy-uRes)/min(uRes.y,uRes.x*1.35)-uShift; }
`;

/** Black hole. uP = (camera distance, inclination, azimuth, roll). Units: Schwarzschild radius = 1. */
const HOLE = /* glsl */ `
const float R_IN=2.7, R_OUT=11.;
float gas(float r,float a,float t){
  float w=a+t*4.2/pow(r,1.5);
  vec3 p=vec3(cos(w)*r,sin(w)*r,r*2.2);
  float streak=noise(vec3(r*7.,cos(w)*1.6,sin(w)*1.6));
  return fbm(p*vec3(.75,.75,1.5))*.65+streak*.5;
}
vec4 disk(vec3 p,vec3 v){
  float r=length(p.xz); if(r<R_IN||r>R_OUT) return vec4(0);
  float a=atan(p.z,p.x), cyc=24., t=uTime*.55;
  // Two copies of the flow, faded in turn, so differential rotation never winds up into noise.
  float f1=fract(t/cyc), f2=fract(t/cyc+.5), m=abs(2.*f1-1.);
  float n=mix(gas(r,a,f1*cyc+20.),gas(r,a+2.,f2*cyc+20.),m);
  float x=(r-R_IN)/(R_OUT-R_IN);
  float edge=smoothstep(0.,.05,x)*pow(1.-x,1.5);
  float d=edge*smoothstep(.22,.95,n);
  vec3 orbit=normalize(vec3(-p.z,0.,p.x));
  float beam=pow(1./(1.+dot(orbit,normalize(v))*.62/sqrt(r)),3.);
  vec3 hot=mix(vec3(1.,.34,.075),vec3(1.,.8,.52),pow(1.-x,2.6));
  return vec4(hot*d*beam*(1.1+5.*pow(1.-x,5.)),clamp(d*1.5,0.,.96));
}
void main(){
  vec2 uv=screen(); uv*=rot(uP.w);
  float inc=uP.y, az=uP.z+uTime*.006;
  vec3 ro=uP.x*vec3(cos(inc)*sin(az),sin(inc),cos(inc)*cos(az));
  vec3 f=normalize(-ro), s=normalize(cross(f,vec3(0,1,0))), u=cross(s,f);
  vec3 v=normalize(f*2.1+uv.x*s+uv.y*u), p=ro;
  vec3 h=cross(p,v); float h2=dot(h,h);
  vec3 col=vec3(0); float T=1., glow=0.; bool fell=false;
  for(int i=0;i<uSteps;i++){
    float r=length(p);
    if(r<1.){ fell=true; break; }
    if(r>uP.x+3.&&dot(p,v)>0.) break;
    float dt=max(.035,.085*(r-.55));
    if(r<R_OUT+2.) dt=min(dt,.12+abs(p.y)*.45);
    v+=-1.5*h2*p/(r*r*r*r*r)*dt;           // light bending (Schwarzschild null geodesic)
    vec3 q=p+v*dt;
    if(p.y*q.y<0.){ vec4 k=disk(mix(p,q,p.y/(p.y-q.y)),v); col+=T*k.rgb; T*=1.-k.a; if(T<.02) break; }
    float rr=length(p.xz);
    glow+=dt*exp(-abs(p.y)*2.6)*smoothstep(R_OUT,R_IN,rr)*smoothstep(1.6,3.2,rr)*T;
    p=q;
  }
  if(!fell&&T>.02) col+=T*sky(normalize(v));
  col+=glow*vec3(1.,.48,.17)*.045;
  emit(col);
}`;

/** Wormhole: a sphere showing a different sky. It grows with uLocal until it swallows the screen. */
const GATE = /* glsl */ `
void main(){
  vec2 uv=screen(); float g=clamp(uLocal*.5+.5,0.,1.);
  float R=mix(.16,3.4,pow(g,2.6)); float l=length(uv);
  vec3 col;
  if(l>R){
    float bend=R*R/(l*l);
    vec2 w=uv*(1.-1.15*bend);
    vec3 d=normalize(vec3(w,-2.1)); d.xz*=rot(uTime*.008);
    col=sky(d);
  } else {
    vec2 q=uv/R; float z=sqrt(max(0.,1.-dot(q,q)));
    vec3 d=normalize(vec3(q*(1.6-z*.95),z*1.2+.05)); d.yz*=rot(.4); d.xz*=rot(uTime*.03+g*1.1);
    float n=fbm(d*2.4+fbm(d*3.)*1.4), m=fbm(d*5.-3.);
    col=sky(d)*1.4+pow(n,3.2)*vec3(1.15,.62,.3)*1.7+pow(m,4.)*vec3(.28,.42,.72);
    col*=.35+.65*z;
  }
  col+=vec3(1.,.82,.6)*exp(-abs(l-R)*46./(.5+R))*.42;
  emit(col);
}`;

/** Planets share a frame; each kind supplies its own `shade`. uP = (-, radius, spin, light angle). */
const planet = (surface: string, air: string, extra = "") => /* glsl */ `
${surface}
void main(){
  vec2 uv=screen(); vec3 ro=vec3(0,0,5.2), rd=normalize(vec3(uv,-2.6));
  float R=uP.y, la=uP.w;
  vec3 L=normalize(vec3(cos(la),.28,sin(la))), air=${air};
  float b=dot(ro,rd), c2=dot(ro,ro)-b*b, disc=R*R-c2, sphereT=1e5;
  vec3 col;
  if(disc>0.){
    sphereT=-b-sqrt(disc);
    vec3 n=normalize(ro+rd*sphereT), m=n;
    m.xy*=rot(.32); m.xz*=rot(uP.z+uTime*.012+uLocal*.22);
    col=shade(n,m,L);
    col+=air*pow(1.-max(0.,dot(n,-rd)),3.)*smoothstep(-.25,.7,dot(n,L))*.75;
  } else {
    col=sky(rd)+air*exp(-(sqrt(c2)-R)*13.)*smoothstep(-.35,.8,dot(normalize(ro-rd*b),L))*.42;
  }
  ${extra}
  emit(col);
}`;

/** MediMind: layered strata, like stacked records. */
const STRATA = planet(/* glsl */ `
float height(vec3 m){ return fbm(m*2.1+noise(m*3.3)*.9+noise(m*7.)*.3); }
float terrace(float h){ float k=h*15.; return (floor(k)+smoothstep(0.,.35,fract(k)))/15.; }
vec3 shade(vec3 n,vec3 m,vec3 L){
  float h=height(m), k=h*15., layer=floor(k), e=fract(k);
  vec3 c=mix(vec3(.20,.165,.135),vec3(.62,.52,.40),smoothstep(.25,.72,h));
  c*=(.74+.5*hash(vec3(layer,2.,7.)))*(.42+.58*smoothstep(0.,.16,e));
  c=mix(c,vec3(.60,.62,.64),smoothstep(.64,.78,h)*.75)*(.86+.28*noise(m*38.));
  // Slope from the neighbouring pixels gives each terrace a lit and a shaded edge.
  float r=terrace(h); vec3 dx=dFdx(n), dy=dFdy(n);
  vec3 g=dx*dFdx(r)/max(dot(dx,dx),1e-7)+dy*dFdy(r)/max(dot(dy,dy),1e-7);
  g*=min(1.,9./max(length(g),1e-4));
  float day=dot(n,L), lit=mix(day,dot(normalize(n-g*.055),L),smoothstep(-.1,.2,day));
  // Threads of light on the night side: facts traced back to their source.
  float th=abs(fract(h*5.)-.5), pulse=.35+.65*pow(noise(m*9.+vec3(uTime*.22,0,0)),2.);
  return pow(c,vec3(1.55))*max(0.,lit)*1.75+vec3(1.,.62,.26)*exp(-th*70.)*pulse*smoothstep(.12,-.35,day)*1.1;
}`, "vec3(.95,.72,.46)");

/** Caption Express: a banded giant. Four tones, four bands; uTone lights one. */
const GIANT = planet(/* glsl */ `
vec3 pal(float i){ return i<.5?vec3(.58,.60,.62):i<1.5?vec3(.74,.53,.30):i<2.5?vec3(.45,.27,.19):vec3(.76,.68,.55); }
vec3 shade(vec3 n,vec3 m,vec3 L){
  float swirl=noise(m*5.)+.5*noise(m*11.);
  float warp=fbm(vec3(m.x*2.6,m.y*7.,m.z*2.6)+swirl*1.1)-.5, y=m.y+warp*.15;
  float b=clamp((.82-y)/1.64,0.,.9999)*4., id=floor(b);
  vec3 c=mix(pal(id),pal(min(id+1.,3.)),smoothstep(.72,1.,fract(b)));
  c*=.62+.72*fbm(vec3(m.x*3.,y*34.,m.z*3.)+warp*3.);
  if(uTone>=0.) c*=mix(.4,1.55,smoothstep(.75,.4,abs(b-uTone-.5)));
  return pow(c,vec3(1.7))*smoothstep(-.12,1.,dot(n,L))*1.5;
}`, "vec3(.72,.76,.86)", /* glsl */ `
  vec3 N=normalize(vec3(.30,1.,.24)); float t=-dot(ro,N)/dot(rd,N);
  if(t>0.&&t<sphereT){
    vec3 p=ro+rd*t; float r=length(p)/R;
    float a=smoothstep(1.42,1.5,r)*smoothstep(2.25,2.1,r)*(.25+.75*noise(vec3(r*42.,1.,1.)))*(1.-.85*smoothstep(.02,.0,abs(r-1.86)));
    float s=dot(p,L), sh=(s<0.&&length(p-L*s)<R)?.06:1.;
    col=mix(col,vec3(.66,.58,.48)*sh,a*.5);
  }`);

/** The lattice: an endless grid of light threads. uP = (speed, tilt, -, -). */
const LATTICE = /* glsl */ `
void main(){
  vec2 uv=screen(); vec3 rd=normalize(vec3(uv,-1.5));
  rd.xy*=rot(.35+uTime*.008); rd.xz*=rot(uP.y+sin(uTime*.03)*.12+uLocal*.12); rd.yz*=rot(.42);
  vec3 ro=vec3(1.6,1.6,-uTime*uP.x-uLocal*2.); vec3 col=vec3(0); float t=.25; const float C=3.2;
  for(int i=0;i<70;i++){
    vec3 p=ro+rd*t, c=floor(p/C+.5), q=p-c*C;
    float x=length(q.yz), y=length(q.xz), z=length(q.xy), d=min(x,min(y,z));
    float run=d==x?p.x:(d==y?p.y:p.z);
    float pulse=pow(.5+.5*sin(run*1.1-uTime*.8+hash(c)*6.28),10.);
    float g=.0016/(d*d+.0011);
    float fog=exp(-t*.13);
    col+=g*fog*(vec3(.62,.36,.16)*.22+vec3(1.,.72,.38)*pulse*.62)*min(t,1.);
    t+=max(.055,d*.62); if(t>26.) break;
  }
  emit(col*.52);
}`;

export type SceneName = "hole" | "gate" | "strata" | "giant" | "lattice";
export const FRAGMENTS: Record<SceneName, string> = {
  hole: COMMON + HOLE,
  gate: COMMON + GATE,
  strata: COMMON + STRATA,
  giant: COMMON + GIANT,
  lattice: COMMON + LATTICE,
};
export const VERTEX = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
