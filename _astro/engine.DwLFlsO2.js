var e={liquidTop:`#0D0610`,liquidBottom:`#2C0B1F`,bulb:`#FF7A45`,bulbPower:.6,wax:[[`#FC5A3E`,.42],[`#FF7A45`,.24],[`#F0465C`,.2],[`#FF9C66`,.14]],hot:`#FFC27A`,sss:`#C0182C`,spec:`#FFF3E8`,halo:.3,glass:.55,spill:.1,spillPx:60,pool:{height:.19,soft:.16,wobble:.055},wobble:.018,radius:[.22,.52],density:.15,rMax:.74,split:.56,mergeAt:.62,mergeRate:1.1,recolor:.12,splitRest:1.6,introScale:.78,idle:.32,heat:.55,buoyancy:2,drag:2.2,drift:.2,rest:.6,touch:.95,repel:14,stick:3.2,couple:2.4,wall:90,wallIn:.78,stretch:.42,squash:.16,pointer:{radius:.2,reach:.22,push:2.6,stir:1.6,heat:1.6},slosh:.9,scenario:{fade:[0,.55],shrink:[1.85,3.35],ui:2.85,end:3.55},replay:{expand:[0,.95],burst:.45,shrink:[2.35,3.85],ui:3.35,end:4.05},skipSpeed:3.5,maxDpr:2,maxPixels:42e5,seed:20261223};function t(e,t){let n={...e};for(let r in t||{}){let i=t[r];n[r]=i&&typeof i==`object`&&!Array.isArray(i)&&e[r]&&typeof e[r]==`object`&&!Array.isArray(e[r])?{...e[r],...i}:i}return n}var n=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,r=`#version 300 es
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
}`,i=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),a=(e,t,n)=>e+(t-e)*n,o=(e,t,n)=>{let r=i((n-e)/(t-e));return r*r*(3-2*r)},s=function(e,t,n,r){let a=3*e,o=-4.095,s=2.7849999999999997,c=e=>((s*e+o)*e+a)*e;return e=>{if(e<=0)return 0;if(e>=1)return 1;let t=e;for(let n=0;n<6;n++){let n=(3*s*t+2*o)*t+a;if(Math.abs(n)<1e-6)break;t-=(c(t)-e)/n}return t=i(t),((-2*t+3)*t+0)*t}}(.77,0,.175,1),c=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255].map(e=>e/255)},l=e=>e.map(e=>e**2.2);function u(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var d=(e,t,n,r,i)=>{i=Math.min(i,n,r);let a=Math.abs(e)-n+i,o=Math.abs(t)-r+i;return Math.hypot(Math.max(a,0),Math.max(o,0))+Math.min(Math.max(a,o),0)-i};function f(f,p,m){let h=t(e,p.config||{}),g=e=>(m(`fail`,{why:e}),null),_=f.getContext(`webgl2`,{antialias:!1,alpha:!0,premultipliedAlpha:!0,depth:!1,stencil:!1,powerPreference:`high-performance`,failIfMajorPerformanceCaveat:!0});if(!_)return g(`webgl2`);let v=_.getExtension(`WEBGL_debug_renderer_info`),y=v?String(_.getParameter(v.UNMASKED_RENDERER_WEBGL)):``;if(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(y))return g(`software`);let b=_.getExtension(`KHR_parallel_shader_compile`),x=(e,t)=>{let n=_.createShader(e);return _.shaderSource(n,t),_.compileShader(n),n},S=x(_.VERTEX_SHADER,n),C=x(_.FRAGMENT_SHADER,r),w=_.createProgram();_.attachShader(w,S),_.attachShader(w,C),_.linkProgram(w);let T={},E=e=>e in T?T[e]:T[e]=_.getUniformLocation(w,e),ee=_.createVertexArray(),D=e=>l(c(h[e])),O=h.wax.map(([e,t])=>({c:l(c(e)),w:t})),te=O.reduce((e,t)=>e+t.w,0),k=D(`hot`),ne=O[0].c.map((e,t)=>a(e,k[t],.25)),A=O[1].c.map((e,t)=>a(e,k[t],.3)),j=u(h.seed),re=()=>{let e=j()*te;for(let t of O)if((e-=t.w)<=0)return t.c;return O[0].c},[M,ie]=h.radius,ae=()=>M+(ie-M)*j()**1.3,oe=(e,t,n)=>e.map((e,r)=>a(e,t[r],n)),N={w:p.w,h:p.h,dpr:p.dpr,q:1,px:1,still:!!p.still,win:null,A:3,ready:!1,started:!1,visible:!0,frozen:!1,t:0,last:0,raf:0,frame:0,times:[],mode:`idle`,mt:0,speed:1,uiSent:!1,burst:!1,k:1,ke:1,E:h.idle,fade:1,bulb:1,cam:null,scroll:0,scrollLast:null,budT:1,ptr:{tx:0,ty:0,on:!1,a:0,wx:0,wy:0,vx:0,vy:0}},P=[];function F(){let e=re();return{x:0,y:0,vx:0,vy:0,ax:0,ay:0,r:ae(),c:e.slice(),base:e,T:j(),up:j()<.5,hr:.7+j()*.6,b:.8+j()*.4,p1:j()*6.283,p2:j()*6.283,f1:.13+j()*.18,f2:.31+j()*.27,qx:0,qy:0,life:1,ns:0,temp:!1,away:!1,gone:!1}}let I=()=>h.density*(4*N.A-.86)/Math.PI*(N.A<3?1.35:1),se=()=>P.reduce((e,t)=>e+(t.away||t.temp?0:t.r*t.r*t.life),0);function ce(){for(;se()<I()&&P.length<20;){let e=F();e.x=(j()*2-1)*Math.max(0,N.A-e.r),e.y=(j()*2-1)*.7,e.T=e.up?.8:.2,P.push(e)}}function le(){let e=F();e.x=(j()*2-1)*Math.max(0,N.A-.6),e.y=-1-e.r*.15,e.up=!0,e.T=.4,e.life=0,e.ns=.6,P.push(e)}function L(e){if((N.budT-=e)>0)return;N.budT=.9+j()*1.4;let t=se(),n=I();if(t<n*.9&&P.length<20)le();else if(t>n*1.15){let e=null;for(let t of P)!t.away&&!t.temp&&!t.up&&(!e||t.y<e.y)&&(e=t);e&&(e.away=!0)}}function R(e){let t=Math.min(N.A,N.w/Math.max(1,N.h)),n=22-P.length,r=Math.min(n,Math.max(2,Math.round(2*t/1.05)));for(let e=0;e<r;e++){let n=F();n.temp=!0,n.x=a(-t,t,(e+.5)/r)+(j()-.5)*.25,n.y=-1-n.r*.1+j()*.12,n.up=!0,n.T=.42+j()*.2,n.hr*=1.3,n.life=.35,n.ns=1.4,P.push(n)}let i=Math.min(22-P.length,e);for(let e=0;e<i;e++){let n=F();n.temp=!0,n.x=a(-t,t,(e+.5)/i)+(j()-.5)*.4,n.y=1+n.r*.25,n.up=!1,n.T=.05,n.life=1,P.push(n)}}let z=()=>P.forEach(e=>{e.temp&&(e.temp=!1,e.away=!0)});function ue(){for(let e of P)e.y<.15?(e.up=!0,e.T=Math.max(e.T,.8),e.vy+=.3):(e.up=!1,e.T=Math.min(e.T,.2));R(0)}function B(e){let t=N.E,n=N.A,r=N.ptr,i=P.length,a=h.pointer.radius;for(let i of P){i.T+=(+!!i.up-i.T)*Math.min(1,e*h.heat*i.hr*t);let o=1-i.r*.8;i.up&&!i.away&&i.y>o-.06?i.up=!1:!i.up&&!i.away&&i.y<-o+.08&&(i.up=!0),i.away&&(i.up=!1,i.y<-o+.1&&(i.gone=!0));let s=h.buoyancy*i.b*t*(2*i.T-1),c=(h.drift*t*(Math.sin(N.t*i.f1+i.p1)+.6*Math.sin(N.t*i.f2+i.p2))/1.6-i.vx)*.9,l=Math.max(Math.abs(i.x)-(n-1),0)*Math.sign(i.x),u=Math.hypot(l,i.y)||1e-6,d=u-1+i.r*h.wallIn;if(d>0){let t=l/u,n=i.y/u;c-=t*d*h.wall,s-=n*d*h.wall;let r=i.vx*t+i.vy*n;if(r>0){let a=r*Math.min(1,e*20);i.vx-=t*a,i.vy-=n*a}}if(r.a>.01){let t=i.x-r.wx,n=i.y-r.wy,o=Math.hypot(t,n)||1e-6,l=a+i.r+h.pointer.reach;if(o<l){let a=1-o/l,u=a*a*r.a;c+=t/o*h.pointer.push*u+(r.vx-i.vx)*h.pointer.stir*u,s+=n/o*h.pointer.push*u+(r.vy-i.vy)*h.pointer.stir*u,i.T=Math.min(1,i.T+e*h.pointer.heat*u),i.T>.62&&!i.away&&(i.up=!0)}}i.ax=c,i.ay=s}for(let t=0;t<i;t++)for(let n=t+1;n<i;n++){let r=P[t],i=P[n],a=i.x-r.x,s=i.y-r.y,c=r.r*r.life+i.r*i.life;if(Math.abs(a)>c*1.2||Math.abs(s)>c*1.2)continue;let l=Math.hypot(a,s)||1e-6;if(l>c*1.2)continue;let u=r.ns>0||i.ns>0,d=!u&&!r.away&&!i.away&&r.up===i.up&&r.r*r.r+i.r*i.r<h.rMax*h.rMax,f=a/l,p=s/l,m=c*(d?h.rest:h.touch),g=l<m?(l-m)*h.repel*(u?.35:1):d?(l-m)*h.stick*o(c*1.2,c*.95,l):0,_=r.r*r.r,v=i.r*i.r,y=_+v;r.ax+=f*g*2*v/y,r.ay+=p*g*2*v/y,i.ax-=f*g*2*_/y,i.ay-=p*g*2*_/y;let b=d?o(c*1.1,c*.8,l):0;if(d&&l<c*h.mergeAt){let[t,n]=r.r>=i.r?[r,i]:[i,r],a=n.r*n.r*Math.min(1,e*h.mergeRate),o=t.r*t.r;t.r=Math.sqrt(o+a),n.r=Math.sqrt(Math.max(0,n.r*n.r-a)),t.c=oe(t.c,n.c,a/(o+a)),t.vx=(t.vx*o+n.vx*a)/(o+a),t.vy=(t.vy*o+n.vy*a)/(o+a);let s=Math.min(1,e*2.5);n.x+=(t.x-n.x)*s,n.y+=(t.y-n.y)*s,n.r<.06&&(t.r=Math.sqrt(t.r*t.r+n.r*n.r),n.r=0,n.life=0)}if(b>0){let t=b*Math.min(1,e*h.couple),n=i.vx-r.vx,a=i.vy-r.vy;r.vx+=n*t*v/y,r.vy+=a*t*v/y,i.vx-=n*t*_/y,i.vy-=a*t*_/y;let o=(i.T-r.T)*b*Math.min(1,e*.4);r.T+=o*v/y,i.T-=o*_/y}}let s=Math.exp(-h.drag*e),c=Math.min(1,e*3.5);for(let n of P){n.vx=(n.vx+n.ax*e)*s,n.vy=(n.vy+n.ay*e)*s,n.x+=n.vx*e,n.y+=n.vy*e;let r=Math.hypot(n.vx,n.vy),i=Math.min(h.stretch,r/(.25+.8*t)*h.stretch),a=r>1e-5?(n.vx*n.vx-n.vy*n.vy)/(r*r):0,l=r>1e-5?2*n.vx*n.vy/(r*r):0,u=o(.84,.98,Math.abs(n.y)+n.r*.8);n.qx+=(a*i+u*h.squash-n.qx)*c,n.qy+=(l*i-n.qy)*c,n.ns>0&&(n.ns-=e);let d=Math.min(1,e*h.recolor);n.c=n.c.map((e,t)=>e+(n.base[t]-e)*d),n.r>h.split&&n.life>=1&&n.ns<=0&&!n.temp&&!n.away&&P.length<21&&Math.hypot(n.qx,n.qy)>.12&&r>.1&&j()<e*.9&&de(n,r),n.gone?n.life-=e*.7:n.life<1&&(n.life=Math.min(1,n.life+e*(n.temp?1.6:.6)))}for(let e=P.length-1;e>=0;e--)P[e].life<=0&&P.splice(e,1)}function de(e,t){let n=e.vx/t,r=e.vy/t,i=e.r/Math.SQRT2,o=F();o.r=i,e.r=i,o.c=e.c.slice(),o.x=e.x-n*i*.5,o.y=e.y-r*i*.5,e.x+=n*i*.5,e.y+=r*i*.5,o.vx=e.vx*.35,o.vy=e.vy*.35,o.up=e.up,o.T=a(e.T,.5,.45),o.qx=e.qx,o.qy=e.qy,e.ns=o.ns=h.splitRest,P.push(o)}function V(){let e=N.w,t=N.h,n=N.win,r=N.ke,i=t/2+2,s=e/2+2,c=Math.exp(a(Math.log(i),Math.log(n.hh),r)),l=a(s/i,n.hw/n.hh,r)*c;return{cx:n.cx*r,cy:n.cy*r,hw:l,hh:c,r:c*o(0,.6,r),scale:c}}function H(){let e=1,t=1,n=1,r=N.mt;if(N.mode===`intro`){let a=h.scenario;e=i((r-a.shrink[0])/(a.shrink[1]-a.shrink[0])),t=o(a.fade[0],a.fade[1],r),n=.3+.7*o(0,a.fade[1]*2.4,r),!N.uiSent&&r>=a.ui&&(N.uiSent=!0,m(`ui`)),r>=a.end&&(N.mode=`idle`,N.speed=1,z(),m(`end`))}else if(N.mode===`replay`){let t=h.replay;e=r<t.expand[1]?1-i((r-t.expand[0])/(t.expand[1]-t.expand[0])):i((r-t.shrink[0])/(t.shrink[1]-t.shrink[0])),!N.burst&&r>=t.burst&&(N.burst=!0,ue()),!N.uiSent&&r>=t.ui&&(N.uiSent=!0,m(`ui`)),r>=t.end&&(N.mode=`idle`,N.speed=1,z(),m(`end`))}N.k=e,N.ke=s(e),N.fade=t,N.bulb=n,N.E=a(1,h.idle,N.ke)}function et(e){let t=N.ptr,n=N.cam,r=t.tx-n.cx,i=t.ty-n.cy,a=t.on&&d(r,i,n.hw,n.hh,n.r)<-4,o=r/n.scale,s=i/n.scale;a&&t.a<.02&&(t.wx=o,t.wy=s,t.vx=0,t.vy=0);let c=2*Math.sqrt(140);t.vx+=((o-t.wx)*140-t.vx*c)*e,t.vy+=((s-t.wy)*140-t.vy*c)*e,t.wx+=t.vx*e,t.wy+=t.vy*e,t.a+=(+!!a-t.a)*Math.min(1,e*5)}function tt(){if(N.scrollLast===null){N.scrollLast=N.scroll;return}let e=(N.scroll-N.scrollLast)/N.cam.scale;if(N.scrollLast=N.scroll,!e)return;let t=i(-e*h.slosh,-.6,.6);for(let e of P)e.vy+=t*(.7+.3*e.b)}let U=new Float32Array(96),W=new Float32Array(96),G=new Float32Array(72);function nt(){_.useProgram(w),_.uniform3fv(E(`u_liqT`),D(`liquidTop`)),_.uniform3fv(E(`u_liqB`),D(`liquidBottom`)),_.uniform3fv(E(`u_bulb`),D(`bulb`)),_.uniform3fv(E(`u_hot`),k),_.uniform3fv(E(`u_sss`),D(`sss`)),_.uniform3fv(E(`u_spec`),D(`spec`)),_.uniform3fv(E(`u_poolC`),ne),_.uniform1f(E(`u_halo`),h.halo),_.uniform1f(E(`u_glass`),h.glass),_.uniform1f(E(`u_spill`),h.spill)}function K(){let e=Math.min(N.dpr,h.maxDpr,Math.sqrt(h.maxPixels/Math.max(1,N.w*N.h)))*N.q,t=Math.max(1,Math.round(N.w*e)),n=Math.max(1,Math.round(N.h*e));(f.width!==t||f.height!==n)&&(f.width=t,f.height=n),N.px=t/N.w}function q(){let e=f.width,t=f.height,n=N.px,r=N.cam;if(_.viewport(0,0,e,t),_.disable(_.SCISSOR_TEST),_.clearColor(0,0,0,0),_.clear(_.COLOR_BUFFER_BIT),N.fade<=0)return;let i=e/2+r.cx*n,o=t/2+r.cy*n,s=r.scale*n,c=a(h.introScale,1,N.ke),l=0;for(let e of P){if(l>=23)break;let t=e.r*e.life*c;if(t<.001)continue;let n=Math.hypot(e.qx,e.qy),r=Math.atan2(e.qy,e.qx)/2;U[l*4]=i+e.x*s,U[l*4+1]=o+e.y*s,U[l*4+2]=t*s,U[l*4+3]=e.T,W[l*4]=Math.cos(r),W[l*4+1]=Math.sin(r),W[l*4+2]=1+n,W[l*4+3]=0,G[l*3]=e.c[0],G[l*3+1]=e.c[1],G[l*3+2]=e.c[2],l++}let u=N.ptr;if(u.a>.01){let e=Math.hypot(u.vx,u.vy),t=Math.min(.5,e*.12),n=Math.atan2(u.vy,u.vx);U[l*4]=i+u.wx*s,U[l*4+1]=o+u.wy*s,U[l*4+2]=h.pointer.radius*u.a*c*s,U[l*4+3]=1,W[l*4]=Math.cos(n),W[l*4+1]=Math.sin(n),W[l*4+2]=1+t,W[l*4+3]=0,G[l*3]=A[0],G[l*3+1]=A[1],G[l*3+2]=A[2],l++}let d=h.spill>0?h.spillPx*n*N.ke:0,p=e/2+r.cx*n,m=t/2+r.cy*n,g=d+2,v=Math.max(0,Math.floor(p-r.hw*n-g)),y=Math.max(0,Math.floor(m-r.hh*n-g)),b=Math.min(e,Math.ceil(p+r.hw*n+g)),x=Math.min(t,Math.ceil(m+r.hh*n+g));if(b<=v||x<=y)return;_.enable(_.SCISSOR_TEST),_.scissor(v,y,b-v,x-y),_.useProgram(w),_.uniform4f(E(`u_mask`),p,m,r.hw*n,r.hh*n),_.uniform1f(E(`u_maskR`),r.r*n),_.uniform4f(E(`u_cam`),i,o,s,N.t),_.uniform1i(E(`u_n`),l),_.uniform4fv(E(`u_b`),U),_.uniform4fv(E(`u_e`),W),_.uniform3fv(E(`u_c`),G);let S=h.pool;_.uniform4f(E(`u_pool`),-1+S.height,S.soft,S.wobble,0),_.uniform1f(E(`u_wob`),h.wobble),_.uniform1f(E(`u_bulbP`),h.bulbPower*N.bulb),_.uniform1f(E(`u_spillR`),d),_.uniform1f(E(`u_fade`),N.fade),_.uniform1f(E(`u_px`),n),_.uniform1f(E(`u_open`),N.ke),_.bindVertexArray(ee),_.drawArrays(_.TRIANGLES,0,3),_.disable(_.SCISSOR_TEST)}function rt(e){N.t+=e,N.mode!==`idle`&&(N.mt+=e*N.speed),H(),N.cam=V(),et(e),tt();let t=Math.max(1,Math.ceil(e*120));for(let n=0;n<t;n++)B(e/t);N.mode===`idle`&&L(e)}function it(e){N.times.push(e);let t=N.times.reduce((e,t)=>e+t,0);if(N.times.length<8||t<500&&N.times.length<30)return;let n=t/N.times.length;N.times.length=0,N.t>.6&&m(`stats`,{fps:Math.round(1e3/n),q:+N.q.toFixed(2),n:P.length,w:f.width,h:f.height,renderer:y}),n>40&&N.q>.5?(N.q=Math.max(.5,N.q*.75),K()):n>21&&N.q>.55?(N.q=Math.max(.55,N.q-.12),K()):n<12.5&&N.q<1&&(N.q=Math.min(1,N.q+.1),K())}let J=typeof requestAnimationFrame==`function`?requestAnimationFrame:e=>setTimeout(()=>e(performance.now()),16),at=typeof cancelAnimationFrame==`function`?cancelAnimationFrame:clearTimeout;function Y(e){if(N.raf=0,!N.visible||!N.started||N.frozen)return;let t=N.last?Math.min(.05,(e-N.last)/1e3):1/60;N.last=e,rt(t),q(),N.frame++,N.frame>3&&it(t*1e3),N.raf=J(Y)}let X=()=>{!N.raf&&N.visible&&N.started&&!N.frozen&&!N.still&&(N.last=0,N.raf=J(Y))},Z=()=>{N.raf&&=(at(N.raf),0)},Q=()=>{H(),N.cam=V(),q()};function ot(e){let t=N.E;N.E=h.idle;for(let t=0,n=Math.round(e*60);t<n;t++)N.t+=1/60,B(1/120),B(1/120),L(1/60);N.E=t}function st(e){N.ready&&N.win&&!N.started&&(N.started=!0,K(),nt(),ot(e?5:14),N.still?(Q(),m(`start`,{intro:!1})):(e&&(N.mode=`intro`,N.mt=0,N.uiSent=!1,R(2)),H(),N.cam=V(),m(`start`,{intro:!!e}),X()))}f.addEventListener&&f.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),Z(),N.frozen=!0,m(`fail`,{why:`lost`})});let ct=()=>{b&&!_.getProgramParameter(w,b.COMPLETION_STATUS_KHR)?setTimeout(ct,16):_.getProgramParameter(w,_.LINK_STATUS)?(N.ready=!0,m(`ready`,{renderer:y})):m(`fail`,{why:`shader`,log:(_.getShaderInfoLog(S)||``)+(_.getShaderInfoLog(C)||``)+(_.getProgramInfoLog(w)||``)})};ct();let $=null;return{go(e){$=!!e&&!N.still,st($)},layout(e){!e||e.hh<8||e.hw<8||(N.win={...e,r:Math.min(e.r,e.hh)},N.A=Math.max(1,e.hw/e.hh),P.length||ce(),N.started?(N.still||!N.visible)&&Q():$!==null&&st($))},resize(e,t,n){N.w=e,N.h=t,N.dpr=n,N.started&&(K(),N.still||!N.visible)&&Q()},pointer(e,t,n){N.ptr.tx=e,N.ptr.ty=t,N.ptr.on=!!n},leave(){N.ptr.on=!1},scroll(e){N.scroll=e},visible(e){N.visible=e,e?X():Z()},skip(){N.mode!==`idle`&&(N.speed=h.skipSpeed)},replay(){return!N.started||N.still||N.mode!==`idle`?!1:(N.mode=`replay`,N.mt=0,N.speed=1,N.uiSent=!1,N.burst=!1,m(`start`,{intro:!0,replay:!0}),X(),!0)}}}export{f as createLava};