(function(){let e={liquidTop:`#0D0610`,liquidBottom:`#2C0B1F`,bulb:`#FF7A45`,bulbPower:.6,wax:[[`#FC5A3E`,.42],[`#FF7A45`,.24],[`#F0465C`,.2],[`#FF9C66`,.14]],hot:`#FFC27A`,sss:`#C0182C`,spec:`#FFF3E8`,halo:.3,glass:.55,spill:.1,spillPx:60,pool:{height:.19,soft:.16,wobble:.055},wobble:.018,radius:[.22,.52],density:.15,rMax:.74,split:.56,mergeAt:.62,mergeRate:1.1,recolor:.12,splitRest:1.6,introScale:.78,idle:.32,heat:.55,buoyancy:2,drag:2.2,drift:.2,rest:.6,touch:.95,repel:14,stick:3.2,couple:2.4,wall:90,wallIn:.78,stretch:.42,squash:.16,pointer:{radius:.2,reach:.22,push:2.6,stir:1.6,heat:1.6},slosh:.9,scenario:{fade:[0,.55],shrink:[1.85,3.35],ui:2.85,end:3.55},replay:{expand:[0,.95],burst:.45,shrink:[2.35,3.85],ui:3.35,end:4.05},skipSpeed:3.5,maxDpr:2,maxPixels:42e5,seed:20261223};function t(e,t){let n={...e};for(let r in t||{}){let i=t[r];n[r]=i&&typeof i==`object`&&!Array.isArray(i)&&e[r]&&typeof e[r]==`object`&&!Array.isArray(e[r])?{...e[r],...i}:i}return n}let n=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),r=(e,t,n)=>e+(t-e)*n,i=(e,t,r)=>{let i=n((r-e)/(t-e));return i*i*(3-2*i)},a=function(e,t,r,i){let a=3*e,o=3*(r-e)-a,s=1-a-o,c=3*t,l=3*(i-t)-c,u=1-c-l,d=e=>((s*e+o)*e+a)*e;return e=>{if(e<=0)return 0;if(e>=1)return 1;let t=e;for(let n=0;n<6;n++){let n=(3*s*t+2*o)*t+a;if(Math.abs(n)<1e-6)break;t-=(d(t)-e)/n}return t=n(t),((u*t+l)*t+c)*t}}(.77,0,.175,1),o=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255].map(e=>e/255)},s=e=>e.map(e=>e**2.2);function c(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}let l=(e,t,n,r,i)=>{i=Math.min(i,n,r);let a=Math.abs(e)-n+i,o=Math.abs(t)-r+i;return Math.hypot(Math.max(a,0),Math.max(o,0))+Math.min(Math.max(a,o),0)-i};function u(u,d,f){let p=t(e,d.config||{}),m=e=>(f(`fail`,{why:e}),null),h=u.getContext(`webgl2`,{antialias:!1,alpha:!0,premultipliedAlpha:!0,depth:!1,stencil:!1,powerPreference:`high-performance`,failIfMajorPerformanceCaveat:!0});if(!h)return m(`webgl2`);let g=h.getExtension(`WEBGL_debug_renderer_info`),_=g?String(h.getParameter(g.UNMASKED_RENDERER_WEBGL)):``;if(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(_))return m(`software`);let v=h.getExtension(`KHR_parallel_shader_compile`),y=(e,t)=>{let n=h.createShader(e);return h.shaderSource(n,t),h.compileShader(n),n},b=y(h.VERTEX_SHADER,`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`),x=y(h.FRAGMENT_SHADER,`#version 300 es
precision highp float;
#define MAXB 24
uniform vec4 u_mask;      // window centre x, y (device px, origin bottom left), half width, half height
uniform float u_maskR;    // corner radius, device px
uniform vec4 u_cam;       // world origin x, y (device px), device px per world unit, time
uniform int u_n;
uniform vec4 u_b[MAXB];   // drop x, y, radius (device px), heat 0..1
uniform vec4 u_e[MAXB];   // stretch axis x, y, stretch factor
uniform vec3 u_c[MAXB];   // drop colour, linear
uniform vec4 u_pool;      // top, softness of its edge, wave height (world units)
uniform float u_wob;      // surface wobble, world units
uniform vec3 u_poolC, u_liqT, u_liqB, u_bulb, u_hot, u_sss, u_spec;
uniform float u_bulbP, u_halo, u_glass, u_spill, u_spillR, u_fade, u_px, u_open;
out vec4 o;

float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 srgb(vec3 c) { return pow(c, vec3(1.0 / 2.2)); }

void main() {
  vec2 p = gl_FragCoord.xy;
  float md = sdRound(p - u_mask.xy, u_mask.zw, min(u_maskR, min(u_mask.z, u_mask.w)));
  if (md > u_spillR) { o = vec4(0.0); return; }
  vec2 w = (p - u_cam.xy) / u_cam.z;
  float y01 = clamp((w.y + 1.0) * 0.5, 0.0, 1.0);

  // lamp light on the page around the window
  float sa = u_spillR > 0.5 ? u_spill * u_open * exp(-max(md, 0.0) / (0.3 * u_spillR)) * (0.5 + 0.5 * (1.0 - y01)) : 0.0;
  vec3 sc = srgb(aces(u_bulb * 0.8));
  if (md > u_px) { o = vec4(sc * sa, sa) * u_fade; return; }

  // the wax: a metaball field falling off as (r/d)^4, so drops flow together only where they touch;
  // colour, radius and heat follow the nearest drop smoothly
  float t = u_cam.w;
  float f = 0.0, ws = 0.0, cw = 0.0, R = 0.0, heat = 0.0;
  vec2 g = vec2(0.0);
  vec3 col = vec3(0.0);
  for (int i = 0; i < MAXB; i++) {
    if (i >= u_n) break;
    vec4 b = u_b[i];
    vec4 e = u_e[i];
    vec2 d = p - b.xy;
    vec2 v = vec2(-e.y, e.x);
    vec2 q = vec2(dot(d, e.xy) / e.z, dot(d, v) * e.z);
    float d2 = dot(q, q) + 1.0;
    float c1 = b.z * b.z / d2;
    float c = c1 * c1;
    f += c;
    g -= (4.0 * c / d2) * (e.xy * (q.x / e.z) + v * (q.y * e.z));
    float k = c * c * b.z * b.z;
    float kc = c * b.z;
    col += kc * u_c[i]; cw += kc; R += k * b.z; heat += k * b.w; ws += k;
  }
  // the pool: a soft wavy layer of wax along the bottom, in the same field
  float a1 = w.x * 1.3 + t * 0.35, a2 = w.x * 2.7 - t * 0.52 + 1.7;
  float top = u_pool.x + u_pool.z * (0.6 * sin(a1) + 0.4 * sin(a2));
  float dtop = u_pool.z * (0.78 * cos(a1) + 1.08 * cos(a2));
  float pe = (top - w.y) / u_pool.y;
  float pc = exp(clamp(pe * 4.0, -60.0, 30.0));
  f += pc;
  g += (4.0 * pc) * vec2(dtop, -1.0) / (u_pool.y * u_cam.z);
  float pR = u_pool.y * u_cam.z;
  float pk = pc * pc * pR * pR;
  float pkc = pc * pR;
  col += pkc * u_poolC; cw += pkc; R += pk * pR; heat += pk; ws += pk;
  float iw = 1.0 / max(ws, 1e-30);
  col /= max(cw, 1e-30); R *= iw; heat *= iw;
  float pool = pk * iw;

  // distance to the surface (device px, positive inside): s = f^(-1/4) is a drop's distance over its radius
  float s = inversesqrt(sqrt(max(f, 1e-20)));
  float dd = R * (1.0 - s);
  vec2 gd = (0.25 * R * s * s * s * s * s) * g;
  // a slow wobble of the surface
  dd += u_wob * u_cam.z * sin(w.x * 2.3 + t * 0.6) * sin(w.y * 2.9 - t * 0.45);

  // the liquid, lit from below, with the wax glowing into it
  vec3 liquid = mix(u_liqB, u_liqT, smoothstep(0.0, 1.0, y01));
  liquid += u_bulb * (u_bulbP * 0.3 * exp(-(w.y + 1.0) * 1.8));
  liquid += col * (u_halo * exp(min(dd, 0.0) / (0.16 * u_cam.z)) * (0.35 + 0.65 * heat));

  // a rounded height over the wax
  float dc = clamp(dd, 0.0, R * 0.995);
  float h = sqrt(max(dc * (2.0 * R - dc), 1e-4));
  float slope = min((R - dc) / h, 12.0);
  vec3 n = normalize(vec3(-gd * slope, 1.0));
  float thick = clamp(h / max(R, 1e-3), 0.0, 1.0);

  // wax: soft key light, the bulb from below, light through thin edges, glossy highlights
  vec3 L = normalize(vec3(-0.35, 0.75, 0.55));
  float wrap = clamp((dot(n, L) + 0.4) / 1.4, 0.0, 1.0);
  float under = clamp(dot(n, normalize(vec3(0.0, -0.9, 0.45))), 0.0, 1.0);
  vec3 alb = mix(col, u_hot, heat * heat * 0.28);
  float nh = max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0);
  float spec = pow(nh, 220.0) * 1.6 + pow(nh, 40.0) * 0.12;
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  float strip = smoothstep(0.45, 0.75, r.y) * smoothstep(0.98, 0.8, r.y) * smoothstep(0.7, 0.15, abs(r.x));
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  float bw = u_bulbP * (0.45 + 0.55 * exp(-(w.y + 1.0) * 1.2));
  vec3 wax = alb * (0.1 + 0.72 * wrap)
           + alb * u_bulb * (under * 0.9 * bw)
           + alb * ((0.16 + 0.5 * heat) * bw)
           + u_sss * (pow(1.0 - thick, 2.0) * 0.55)
           + u_spec * ((spec + strip * 0.2) * (1.0 - 0.7 * pool))
           + alb * (fres * 0.25);
  vec3 c = mix(liquid, wax, clamp(dd / (1.2 * u_px) + 0.5, 0.0, 1.0));

  // glass: inner shadow, a reflection band near the top of the tube, a thin rim
  float gs = u_glass * u_open;
  c *= 1.0 - 0.45 * gs * exp(md / (18.0 * u_px));
  float band = exp(-pow((w.y - 0.68) / 0.09, 2.0));
  float rim = exp(-pow((md + 1.5 * u_px) / u_px, 2.0));
  c += u_spec * (gs * (band * 0.05 + rim * (0.08 + 0.25 * smoothstep(-0.2, 1.0, w.y))));

  vec3 oc = srgb(aces(c * 1.05));
  float a = clamp(0.5 - md / u_px, 0.0, 1.0);
  oc += (hash(p) - 0.5) / 255.0;
  o = vec4(oc * a + sc * sa * (1.0 - a), a + sa * (1.0 - a)) * u_fade;
}`),S=h.createProgram();h.attachShader(S,b),h.attachShader(S,x),h.linkProgram(S);let C={},w=e=>e in C?C[e]:C[e]=h.getUniformLocation(S,e),ee=h.createVertexArray(),T=e=>s(o(p[e])),E=p.wax.map(([e,t])=>({c:s(o(e)),w:t})),te=E.reduce((e,t)=>e+t.w,0),D=T(`hot`),ne=E[0].c.map((e,t)=>r(e,D[t],.25)),O=E[1].c.map((e,t)=>r(e,D[t],.3)),k=c(p.seed),re=()=>{let e=k()*te;for(let t of E)if((e-=t.w)<=0)return t.c;return E[0].c},[A,ie]=p.radius,ae=()=>A+(ie-A)*k()**1.3,oe=(e,t,n)=>e.map((e,i)=>r(e,t[i],n)),j={w:d.w,h:d.h,dpr:d.dpr,q:1,px:1,still:!!d.still,win:null,A:3,ready:!1,started:!1,visible:!0,frozen:!1,t:0,last:0,raf:0,frame:0,times:[],mode:`idle`,mt:0,speed:1,uiSent:!1,burst:!1,k:1,ke:1,E:p.idle,fade:1,bulb:1,cam:null,scroll:0,scrollLast:null,budT:1,ptr:{tx:0,ty:0,on:!1,a:0,wx:0,wy:0,vx:0,vy:0}},M=[];function N(){let e=re();return{x:0,y:0,vx:0,vy:0,ax:0,ay:0,r:ae(),c:e.slice(),base:e,T:k(),up:k()<.5,hr:.7+k()*.6,b:.8+k()*.4,p1:k()*6.283,p2:k()*6.283,f1:.13+k()*.18,f2:.31+k()*.27,qx:0,qy:0,life:1,ns:0,temp:!1,away:!1,gone:!1}}let P=()=>p.density*(4*j.A-.86)/Math.PI*(j.A<3?1.35:1),F=()=>M.reduce((e,t)=>e+(t.away||t.temp?0:t.r*t.r*t.life),0);function se(){for(;F()<P()&&M.length<20;){let e=N();e.x=(k()*2-1)*Math.max(0,j.A-e.r),e.y=(k()*2-1)*.7,e.T=e.up?.8:.2,M.push(e)}}function ce(){let e=N();e.x=(k()*2-1)*Math.max(0,j.A-.6),e.y=-1-e.r*.15,e.up=!0,e.T=.4,e.life=0,e.ns=.6,M.push(e)}function I(e){if((j.budT-=e)>0)return;j.budT=.9+k()*1.4;let t=F(),n=P();if(t<n*.9&&M.length<20)ce();else if(t>n*1.15){let e=null;for(let t of M)!t.away&&!t.temp&&!t.up&&(!e||t.y<e.y)&&(e=t);e&&(e.away=!0)}}function L(e){let t=Math.min(j.A,j.w/Math.max(1,j.h)),n=22-M.length,i=Math.min(n,Math.max(2,Math.round(2*t/1.05)));for(let e=0;e<i;e++){let n=N();n.temp=!0,n.x=r(-t,t,(e+.5)/i)+(k()-.5)*.25,n.y=-1-n.r*.1+k()*.12,n.up=!0,n.T=.42+k()*.2,n.hr*=1.3,n.life=.35,n.ns=1.4,M.push(n)}let a=Math.min(22-M.length,e);for(let e=0;e<a;e++){let n=N();n.temp=!0,n.x=r(-t,t,(e+.5)/a)+(k()-.5)*.4,n.y=1+n.r*.25,n.up=!1,n.T=.05,n.life=1,M.push(n)}}let R=()=>M.forEach(e=>{e.temp&&(e.temp=!1,e.away=!0)});function le(){for(let e of M)e.y<.15?(e.up=!0,e.T=Math.max(e.T,.8),e.vy+=.3):(e.up=!1,e.T=Math.min(e.T,.2));L(0)}function z(e){let t=j.E,n=j.A,r=j.ptr,a=M.length,o=p.pointer.radius;for(let i of M){i.T+=(+!!i.up-i.T)*Math.min(1,e*p.heat*i.hr*t);let a=1-i.r*.8;i.up&&!i.away&&i.y>a-.06?i.up=!1:!i.up&&!i.away&&i.y<-a+.08&&(i.up=!0),i.away&&(i.up=!1,i.y<-a+.1&&(i.gone=!0));let s=p.buoyancy*i.b*t*(2*i.T-1),c=(p.drift*t*(Math.sin(j.t*i.f1+i.p1)+.6*Math.sin(j.t*i.f2+i.p2))/1.6-i.vx)*.9,l=Math.max(Math.abs(i.x)-(n-1),0)*Math.sign(i.x),u=Math.hypot(l,i.y)||1e-6,d=u-1+i.r*p.wallIn;if(d>0){let t=l/u,n=i.y/u;c-=t*d*p.wall,s-=n*d*p.wall;let r=i.vx*t+i.vy*n;if(r>0){let a=r*Math.min(1,e*20);i.vx-=t*a,i.vy-=n*a}}if(r.a>.01){let t=i.x-r.wx,n=i.y-r.wy,a=Math.hypot(t,n)||1e-6,l=o+i.r+p.pointer.reach;if(a<l){let o=1-a/l,u=o*o*r.a;c+=t/a*p.pointer.push*u+(r.vx-i.vx)*p.pointer.stir*u,s+=n/a*p.pointer.push*u+(r.vy-i.vy)*p.pointer.stir*u,i.T=Math.min(1,i.T+e*p.pointer.heat*u),i.T>.62&&!i.away&&(i.up=!0)}}i.ax=c,i.ay=s}for(let t=0;t<a;t++)for(let n=t+1;n<a;n++){let r=M[t],a=M[n],o=a.x-r.x,s=a.y-r.y,c=r.r*r.life+a.r*a.life;if(Math.abs(o)>c*1.2||Math.abs(s)>c*1.2)continue;let l=Math.hypot(o,s)||1e-6;if(l>c*1.2)continue;let u=r.ns>0||a.ns>0,d=!u&&!r.away&&!a.away&&r.up===a.up&&r.r*r.r+a.r*a.r<p.rMax*p.rMax,f=o/l,m=s/l,h=c*(d?p.rest:p.touch),g=l<h?(l-h)*p.repel*(u?.35:1):d?(l-h)*p.stick*i(c*1.2,c*.95,l):0,_=r.r*r.r,v=a.r*a.r,y=_+v;r.ax+=f*g*2*v/y,r.ay+=m*g*2*v/y,a.ax-=f*g*2*_/y,a.ay-=m*g*2*_/y;let b=d?i(c*1.1,c*.8,l):0;if(d&&l<c*p.mergeAt){let[t,n]=r.r>=a.r?[r,a]:[a,r],i=n.r*n.r*Math.min(1,e*p.mergeRate),o=t.r*t.r;t.r=Math.sqrt(o+i),n.r=Math.sqrt(Math.max(0,n.r*n.r-i)),t.c=oe(t.c,n.c,i/(o+i)),t.vx=(t.vx*o+n.vx*i)/(o+i),t.vy=(t.vy*o+n.vy*i)/(o+i);let s=Math.min(1,e*2.5);n.x+=(t.x-n.x)*s,n.y+=(t.y-n.y)*s,n.r<.06&&(t.r=Math.sqrt(t.r*t.r+n.r*n.r),n.r=0,n.life=0)}if(b>0){let t=b*Math.min(1,e*p.couple),n=a.vx-r.vx,i=a.vy-r.vy;r.vx+=n*t*v/y,r.vy+=i*t*v/y,a.vx-=n*t*_/y,a.vy-=i*t*_/y;let o=(a.T-r.T)*b*Math.min(1,e*.4);r.T+=o*v/y,a.T-=o*_/y}}let s=Math.exp(-p.drag*e),c=Math.min(1,e*3.5);for(let n of M){n.vx=(n.vx+n.ax*e)*s,n.vy=(n.vy+n.ay*e)*s,n.x+=n.vx*e,n.y+=n.vy*e;let r=Math.hypot(n.vx,n.vy),a=Math.min(p.stretch,r/(.25+.8*t)*p.stretch),o=r>1e-5?(n.vx*n.vx-n.vy*n.vy)/(r*r):0,l=r>1e-5?2*n.vx*n.vy/(r*r):0,u=i(.84,.98,Math.abs(n.y)+n.r*.8);n.qx+=(o*a+u*p.squash-n.qx)*c,n.qy+=(l*a-n.qy)*c,n.ns>0&&(n.ns-=e);let d=Math.min(1,e*p.recolor);n.c=n.c.map((e,t)=>e+(n.base[t]-e)*d),n.r>p.split&&n.life>=1&&n.ns<=0&&!n.temp&&!n.away&&M.length<21&&Math.hypot(n.qx,n.qy)>.12&&r>.1&&k()<e*.9&&ue(n,r),n.gone?n.life-=e*.7:n.life<1&&(n.life=Math.min(1,n.life+e*(n.temp?1.6:.6)))}for(let e=M.length-1;e>=0;e--)M[e].life<=0&&M.splice(e,1)}function ue(e,t){let n=e.vx/t,i=e.vy/t,a=e.r/Math.SQRT2,o=N();o.r=a,e.r=a,o.c=e.c.slice(),o.x=e.x-n*a*.5,o.y=e.y-i*a*.5,e.x+=n*a*.5,e.y+=i*a*.5,o.vx=e.vx*.35,o.vy=e.vy*.35,o.up=e.up,o.T=r(e.T,.5,.45),o.qx=e.qx,o.qy=e.qy,e.ns=o.ns=p.splitRest,M.push(o)}function B(){let e=j.w,t=j.h,n=j.win,a=j.ke,o=t/2+2,s=e/2+2,c=Math.exp(r(Math.log(o),Math.log(n.hh),a)),l=r(s/o,n.hw/n.hh,a)*c;return{cx:n.cx*a,cy:n.cy*a,hw:l,hh:c,r:c*i(0,.6,a),scale:c}}function V(){let e=1,t=1,o=1,s=j.mt;if(j.mode===`intro`){let r=p.scenario;e=n((s-r.shrink[0])/(r.shrink[1]-r.shrink[0])),t=i(r.fade[0],r.fade[1],s),o=.3+.7*i(0,r.fade[1]*2.4,s),!j.uiSent&&s>=r.ui&&(j.uiSent=!0,f(`ui`)),s>=r.end&&(j.mode=`idle`,j.speed=1,R(),f(`end`))}else if(j.mode===`replay`){let t=p.replay;e=s<t.expand[1]?1-n((s-t.expand[0])/(t.expand[1]-t.expand[0])):n((s-t.shrink[0])/(t.shrink[1]-t.shrink[0])),!j.burst&&s>=t.burst&&(j.burst=!0,le()),!j.uiSent&&s>=t.ui&&(j.uiSent=!0,f(`ui`)),s>=t.end&&(j.mode=`idle`,j.speed=1,R(),f(`end`))}j.k=e,j.ke=a(e),j.fade=t,j.bulb=o,j.E=r(1,p.idle,j.ke)}function de(e){let t=j.ptr,n=j.cam,r=t.tx-n.cx,i=t.ty-n.cy,a=t.on&&l(r,i,n.hw,n.hh,n.r)<-4,o=r/n.scale,s=i/n.scale;a&&t.a<.02&&(t.wx=o,t.wy=s,t.vx=0,t.vy=0);let c=2*Math.sqrt(140);t.vx+=((o-t.wx)*140-t.vx*c)*e,t.vy+=((s-t.wy)*140-t.vy*c)*e,t.wx+=t.vx*e,t.wy+=t.vy*e,t.a+=(+!!a-t.a)*Math.min(1,e*5)}function et(){if(j.scrollLast===null){j.scrollLast=j.scroll;return}let e=(j.scroll-j.scrollLast)/j.cam.scale;if(j.scrollLast=j.scroll,!e)return;let t=n(-e*p.slosh,-.6,.6);for(let e of M)e.vy+=t*(.7+.3*e.b)}let H=/* @__PURE__ */ new Float32Array(96),U=/* @__PURE__ */ new Float32Array(96),W=/* @__PURE__ */ new Float32Array(72);function tt(){h.useProgram(S),h.uniform3fv(w(`u_liqT`),T(`liquidTop`)),h.uniform3fv(w(`u_liqB`),T(`liquidBottom`)),h.uniform3fv(w(`u_bulb`),T(`bulb`)),h.uniform3fv(w(`u_hot`),D),h.uniform3fv(w(`u_sss`),T(`sss`)),h.uniform3fv(w(`u_spec`),T(`spec`)),h.uniform3fv(w(`u_poolC`),ne),h.uniform1f(w(`u_halo`),p.halo),h.uniform1f(w(`u_glass`),p.glass),h.uniform1f(w(`u_spill`),p.spill)}function G(){let e=Math.min(j.dpr,p.maxDpr,Math.sqrt(p.maxPixels/Math.max(1,j.w*j.h)))*j.q,t=Math.max(1,Math.round(j.w*e)),n=Math.max(1,Math.round(j.h*e));(u.width!==t||u.height!==n)&&(u.width=t,u.height=n),j.px=t/j.w}function K(){let e=u.width,t=u.height,n=j.px,i=j.cam;if(h.viewport(0,0,e,t),h.disable(h.SCISSOR_TEST),h.clearColor(0,0,0,0),h.clear(h.COLOR_BUFFER_BIT),j.fade<=0)return;let a=e/2+i.cx*n,o=t/2+i.cy*n,s=i.scale*n,c=r(p.introScale,1,j.ke),l=0;for(let e of M){if(l>=23)break;let t=e.r*e.life*c;if(t<.001)continue;let n=Math.hypot(e.qx,e.qy),r=Math.atan2(e.qy,e.qx)/2;H[l*4]=a+e.x*s,H[l*4+1]=o+e.y*s,H[l*4+2]=t*s,H[l*4+3]=e.T,U[l*4]=Math.cos(r),U[l*4+1]=Math.sin(r),U[l*4+2]=1+n,U[l*4+3]=0,W[l*3]=e.c[0],W[l*3+1]=e.c[1],W[l*3+2]=e.c[2],l++}let d=j.ptr;if(d.a>.01){let e=Math.hypot(d.vx,d.vy),t=Math.min(.5,e*.12),n=Math.atan2(d.vy,d.vx);H[l*4]=a+d.wx*s,H[l*4+1]=o+d.wy*s,H[l*4+2]=p.pointer.radius*d.a*c*s,H[l*4+3]=1,U[l*4]=Math.cos(n),U[l*4+1]=Math.sin(n),U[l*4+2]=1+t,U[l*4+3]=0,W[l*3]=O[0],W[l*3+1]=O[1],W[l*3+2]=O[2],l++}let f=p.spill>0?p.spillPx*n*j.ke:0,m=e/2+i.cx*n,g=t/2+i.cy*n,_=f+2,v=Math.max(0,Math.floor(m-i.hw*n-_)),y=Math.max(0,Math.floor(g-i.hh*n-_)),b=Math.min(e,Math.ceil(m+i.hw*n+_)),x=Math.min(t,Math.ceil(g+i.hh*n+_));if(b<=v||x<=y)return;h.enable(h.SCISSOR_TEST),h.scissor(v,y,b-v,x-y),h.useProgram(S),h.uniform4f(w(`u_mask`),m,g,i.hw*n,i.hh*n),h.uniform1f(w(`u_maskR`),i.r*n),h.uniform4f(w(`u_cam`),a,o,s,j.t),h.uniform1i(w(`u_n`),l),h.uniform4fv(w(`u_b`),H),h.uniform4fv(w(`u_e`),U),h.uniform3fv(w(`u_c`),W);let C=p.pool;h.uniform4f(w(`u_pool`),-1+C.height,C.soft,C.wobble,0),h.uniform1f(w(`u_wob`),p.wobble),h.uniform1f(w(`u_bulbP`),p.bulbPower*j.bulb),h.uniform1f(w(`u_spillR`),f),h.uniform1f(w(`u_fade`),j.fade),h.uniform1f(w(`u_px`),n),h.uniform1f(w(`u_open`),j.ke),h.bindVertexArray(ee),h.drawArrays(h.TRIANGLES,0,3),h.disable(h.SCISSOR_TEST)}function nt(e){j.t+=e,j.mode!==`idle`&&(j.mt+=e*j.speed),V(),j.cam=B(),de(e),et();let t=Math.max(1,Math.ceil(e*120));for(let n=0;n<t;n++)z(e/t);j.mode===`idle`&&I(e)}function rt(e){j.times.push(e);let t=j.times.reduce((e,t)=>e+t,0);if(j.times.length<8||t<500&&j.times.length<30)return;let n=t/j.times.length;j.times.length=0,j.t>.6&&f(`stats`,{fps:Math.round(1e3/n),q:+j.q.toFixed(2),n:M.length,w:u.width,h:u.height,renderer:_}),n>40&&j.q>.5?(j.q=Math.max(.5,j.q*.75),G()):n>21&&j.q>.55?(j.q=Math.max(.55,j.q-.12),G()):n<12.5&&j.q<1&&(j.q=Math.min(1,j.q+.1),G())}let q=typeof requestAnimationFrame==`function`?requestAnimationFrame:e=>setTimeout(()=>e(performance.now()),16),it=typeof cancelAnimationFrame==`function`?cancelAnimationFrame:clearTimeout;function J(e){if(j.raf=0,!j.visible||!j.started||j.frozen)return;let t=j.last?Math.min(.05,(e-j.last)/1e3):1/60;j.last=e,nt(t),K(),j.frame++,j.frame>3&&rt(t*1e3),j.raf=q(J)}let Y=()=>{!j.raf&&j.visible&&j.started&&!j.frozen&&!j.still&&(j.last=0,j.raf=q(J))},X=()=>{j.raf&&=(it(j.raf),0)},Z=()=>{V(),j.cam=B(),K()};function at(e){let t=j.E;j.E=p.idle;for(let t=0,n=Math.round(e*60);t<n;t++)j.t+=1/60,z(1/120),z(1/120),I(1/60);j.E=t}function Q(e){j.ready&&j.win&&!j.started&&(j.started=!0,G(),tt(),at(e?5:14),j.still?(Z(),f(`start`,{intro:!1})):(e&&(j.mode=`intro`,j.mt=0,j.uiSent=!1,L(2)),V(),j.cam=B(),f(`start`,{intro:!!e}),Y()))}u.addEventListener&&u.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),X(),j.frozen=!0,f(`fail`,{why:`lost`})});let ot=()=>{v&&!h.getProgramParameter(S,v.COMPLETION_STATUS_KHR)?setTimeout(ot,16):h.getProgramParameter(S,h.LINK_STATUS)?(j.ready=!0,f(`ready`,{renderer:_})):f(`fail`,{why:`shader`,log:(h.getShaderInfoLog(b)||``)+(h.getShaderInfoLog(x)||``)+(h.getProgramInfoLog(S)||``)})};ot();let $=null;return{go(e){$=!!e&&!j.still,Q($)},layout(e){!e||e.hh<8||e.hw<8||(j.win={...e,r:Math.min(e.r,e.hh)},j.A=Math.max(1,e.hw/e.hh),M.length||se(),j.started?(j.still||!j.visible)&&Z():$!==null&&Q($))},resize(e,t,n){j.w=e,j.h=t,j.dpr=n,j.started&&(G(),j.still||!j.visible)&&Z()},pointer(e,t,n){j.ptr.tx=e,j.ptr.ty=t,j.ptr.on=!!n},leave(){j.ptr.on=!1},scroll(e){j.scroll=e},visible(e){j.visible=e,e?Y():X()},skip(){j.mode!==`idle`&&(j.speed=p.skipSpeed)},replay(){return!j.started||j.still||j.mode!==`idle`?!1:(j.mode=`replay`,j.mt=0,j.speed=1,j.uiSent=!1,j.burst=!1,f(`start`,{intro:!0,replay:!0}),Y(),!0)}}}let d=null;self.onmessage=e=>{let t=e.data;t.type===`init`?d=u(t.canvas,t.opts,(e,t)=>self.postMessage({type:e,data:t})):d&&(t.type===`go`?d.go(t.intro):t.type===`layout`?d.layout(t.win):t.type===`resize`?d.resize(t.w,t.h,t.dpr):t.type===`pointer`?d.pointer(t.x,t.y,t.active):t.type===`leave`?d.leave():t.type===`scroll`?d.scroll(t.v):t.type===`visible`?d.visible(t.v):t.type===`skip`?d.skip():t.type===`replay`&&d.replay())}})();