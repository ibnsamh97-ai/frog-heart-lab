function Ge(e){let t=e.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,powerPreference:"high-performance"});if(!t)throw new Error("WebGL2 \u063A\u064A\u0631 \u0645\u062F\u0639\u0648\u0645 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632");return t}var Ao=`#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.,1.); }`;function ft(e,t,n,o=""){let a=(u,h)=>{let f=e.createShader(u);if(e.shaderSource(f,h),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS)){let d=e.getShaderInfoLog(f),y=h.split(`
`),m=/ERROR: \d+:(\d+)/.exec(d||""),T=m?+m[1]:0;throw new Error(`[${o}] ${d}
`+y.slice(Math.max(0,T-3),T+2).map((x,p)=>T-2+p+": "+x).join(`
`))}return f},c=e.createProgram();if(e.attachShader(c,a(e.VERTEX_SHADER,t||Ao)),e.attachShader(c,a(e.FRAGMENT_SHADER,n)),e.bindAttribLocation(c,0,"aPos"),e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw new Error(`[${o}] link: `+e.getProgramInfoLog(c));let s={},r=e.getProgramParameter(c,e.ACTIVE_UNIFORMS);for(let u=0;u<r;u++){let h=e.getActiveUniform(c,u),f=h.name.replace(/\[0\]$/,"");s[f]=e.getUniformLocation(c,h.name)}return{p:c,u:s,name:o}}function _e(e){let t=e.createVertexArray();e.bindVertexArray(t);let n=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),t}function tt(e,t,n,o={}){let a=e.createTexture();e.bindTexture(e.TEXTURE_2D,a);let c=o.nearest?e.NEAREST:e.LINEAR;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,o.mip?e.LINEAR_MIPMAP_LINEAR:c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,c);let s=o.repeat?e.REPEAT:e.CLAMP_TO_EDGE;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,s);let r=o.fmt||"rgba8";return r==="r8"?e.texImage2D(e.TEXTURE_2D,0,e.R8,t,n,0,e.RED,e.UNSIGNED_BYTE,o.data||null):r==="r32f"?e.texImage2D(e.TEXTURE_2D,0,e.R32F,t,n,0,e.RED,e.FLOAT,o.data||null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,n,0,e.RGBA,e.UNSIGNED_BYTE,o.data||null),a.w=t,a.h=n,a.fmt=r,a}function at(e,t,n,o={}){let a=tt(e,t,n,o),c=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,c),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{f:c,t:a,w:t,h:n}}function ye(e,t,n){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,n)}var Rt=`#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 uRes; uniform float uTime;
uniform vec3 uEast, uNorth, uUp; uniform vec2 uTanHalf; uniform mat2 uScr; uniform float uCamH; uniform float uFront;
uniform sampler2D uNoise;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 hash22(vec2 p){ vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return textureLod(uNoise,(i+f+.5)/256.,0.).x; }
float fbm(vec2 p){ float a=.5,s=0.; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<5;i++){ s+=a*vnoise(p); p=m*p+3.1; a*=.5; } return s/.97; }
float fbm3(vec2 p){ float a=.5,s=0.; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<3;i++){ s+=a*vnoise(p); p=m*p+3.1; a*=.5; } return s/.875; }
float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
vec3 camRay(vec2 uv){ vec2 s = uScr * ((uv*2.-1.)*uTanHalf); return normalize(vec3(s, uFront>.5 ? 1. : -1.)); }
vec2 projectDev(vec3 r){ float z = uFront>.5 ? r.z : -r.z; vec2 s = r.xy/max(z,1e-4); s = transpose(uScr)*s; return (s/uTanHalf)*.5+.5; }
bool inFront(vec3 r){ return uFront>.5 ? r.z>1e-3 : r.z< -1e-3; }
vec3 toWorld(vec3 r){ return vec3(dot(r,uEast), dot(r,uNorth), dot(r,uUp)); }
vec3 toDev(vec3 w){ return w.x*uEast + w.y*uNorth + w.z*uUp; }
`,He=Rt+`
uniform sampler2D uSrc; in vec2 vUv; out vec4 o;
void main(){ vec2 t=1./vec2(textureSize(uSrc,0)); o = .25*(texture(uSrc,vUv+t*vec2(-.5,-.5))+texture(uSrc,vUv+t*vec2(.5,-.5))+texture(uSrc,vUv+t*vec2(-.5,.5))+texture(uSrc,vUv+t*vec2(.5,.5))); }`,Ie=Rt+`
uniform sampler2D uSrc; uniform float uMirror; in vec2 vUv; out vec4 o;
void main(){ vec2 uv=vUv; if(uMirror>.5) uv.x=1.-uv.x; o = vec4(texture(uSrc, uv).rgb,1.); }`,Ne=Rt+`
uniform sampler2D uSrc; uniform vec2 uDir; in vec2 vUv; out vec4 o;
void main(){ vec2 t=uDir/vec2(textureSize(uSrc,0));
  vec4 s = texture(uSrc,vUv)*.2270;
  s += (texture(uSrc,vUv+t*1.3846)+texture(uSrc,vUv-t*1.3846))*.3162;
  s += (texture(uSrc,vUv+t*3.2308)+texture(uSrc,vUv-t*3.2308))*.0703;
  o = s; }`,Ve=Rt+`
uniform float uCloud, uCloudDark, uShaft; uniform vec2 uWindOff; uniform vec3 uSkyCol; uniform float uSkyL; uniform vec3 uHorCol;
uniform float uFlash; uniform sampler2D uBoltGlow; uniform vec3 uIC; uniform float uDustSky; uniform vec3 uDustCol;
in vec2 vUv; out vec4 o;
void main(){
  vec3 r = camRay(vUv), w = toWorld(r);
  float el = w.z, elc = max(el, .02);
  vec2 p = w.xy/elc*.7 + uWindOff;
  vec2 q = vec2(fbm3(p*.45 + uTime*.004), fbm3(p*.45 + 5.2 - uTime*.005));
  float d = fbm(p*1.05 + q*1.3) + (fbm3(p*3.9 + q)-.5)*.14;
  float cov = mix(.25, 1.02, uCloud);
  float dens = smoothstep(1.-cov-.06, 1.-cov+.2, d) * smoothstep(-.02,.06, el+.03);
  float d2 = fbm(p*1.05 + q*1.3 + vec2(.06,.1));
  float shade = clamp(.5 + (d - d2)*6., 0., 1.);
  float big = fbm3(p*.18 - uTime*.002);
  shade = clamp(shade*.75 + big*.45 - .1, 0., 1.);
  vec3 dark = mix(vec3(.46,.49,.54), vec3(.12,.135,.16), uCloudDark);
  vec3 lite = mix(vec3(.97,.97,.98), vec3(.42,.45,.5), uCloudDark);
  vec3 cc = mix(dark, lite, shade) * (.35 + .85*uSkyL);
  float hz = exp(-max(el,0.)*6.5);
  cc = mix(cc, uHorCol, hz*.6);
  float az = atan(w.x, w.y);
  float sh = uShaft * smoothstep(.25,.0,el) * smoothstep(.5,.8, fbm3(vec2(az*9., el*1.2 - uTime*.03)));
  cc = mix(cc, cc*.7 + uHorCol*.2, sh*.8);
  float bgl = texture(uBoltGlow, vUv).r;
  vec2 icp = uIC.xy; float ic = uIC.z*exp(-length(w.xy/elc*.7 - icp)*.6);
  cc += (vec3(.72,.78,1.)*bgl*2.2 + vec3(.62,.66,.9)*ic*2.)*uFlash*(.35+.65*dens);
  vec3 gap = mix(uSkyCol, uSkyCol*vec3(.7,.74,.82), uCloudDark);
  vec3 sky = mix(gap, cc, dens);
  sky = mix(sky, uDustCol*(.6+.4*uSkyL), uDustSky);
  o = vec4(sky, clamp(max(dens, uCloud*.9), 0., 1.));
}`,We=Rt+`
uniform sampler2D uCam, uQ, uSkyMask, uGround, uContact, uHand, uSky, uBolt, uPerson, uPlate, uFill;
uniform vec3 uSkyE, uSkyN, uSkyU, uGndE, uGndN, uGndU; uniform float uSkyOK, uGndOK, uPersonOK;
uniform vec3 uSkyCol; uniform float uSkyL; uniform vec3 uGndCol;
uniform float uWet, uPuddle, uRipple, uSnow, uSnowVeg, uIce, uFog, uDust, uSkyRep, uHeat, uMirage, uCShadow, uFlatten;
uniform vec3 uFogCol, uDustCol; uniform float uDustFront;
uniform vec4 uIceSrc; uniform vec2 uWindOff;
uniform float uFlash, uBoltVis, uBoltNear; uniform vec2 uBoltW;
uniform float uHandSnow, uHandFrost, uCloak, uScorch; uniform vec2 uScorchW;
uniform float uDebug;
in vec2 vUv; out vec4 o;

float skyAt(vec3 r){
  if(uSkyOK<.5) return 0.;
  vec3 w = toWorld(r); vec3 r0 = w.x*uSkyE + w.y*uSkyN + w.z*uSkyU;
  vec2 u0 = projectDev(r0);
  return texture(uSkyMask, clamp(u0, vec2(.001), vec2(.999))).r;
}
vec2 gndUV(vec3 r){ vec3 w = toWorld(r); vec3 r0 = w.x*uGndE + w.y*uGndN + w.z*uGndU; return projectDev(r0); }
vec3 skyCol(vec2 uv){ return texture(uSky, uv).rgb; }
// the scene above the ground (no ground effects), used for reflections
vec3 upper(vec2 uv){
  vec3 c = texture(uCam, uv).rgb; vec3 r = camRay(uv); float s = skyAt(r)*uSkyRep;
  vec4 sk = texture(uSky, uv); return mix(c, sk.rgb, s*sk.a);
}
vec3 upperBlur(vec2 uv){
  vec3 c = texture(uQ, uv).rgb; vec3 r = camRay(uv); float s = skyAt(r)*uSkyRep;
  vec4 sk = texture(uSky, uv); return mix(c, sk.rgb, s*sk.a);
}
vec2 ripples(vec2 W, float t){
  vec2 p = W*3.2, c = floor(p), n = vec2(0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 cell = c+vec2(x,y), h = hash22(cell);
    float ph = fract(t*1.4 + h.x*7.), rad = ph*.62;
    vec2 ctr = cell + h; vec2 d = p - ctr; float L = length(d)+1e-4; float xx = L - rad;
    float a = (1.-ph)*(1.-ph)*exp(-xx*xx*90.);
    n += d/L * a * sin(xx*34.);
  }
  return n;
}
float vorEdge(vec2 p){
  vec2 c = floor(p); float d1=9., d2=9.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=c+vec2(x,y); vec2 h=hash22(g); float d=length(p-g-h); if(d<d1){d2=d1;d1=d;} else if(d<d2) d2=d; }
  return d2-d1;
}
void main(){
  vec2 uv = vUv;
  vec3 r = camRay(uv);
  float sinE = dot(r, uUp);
  // heat shimmer: refractive wobble in a band around the horizon
  if(uHeat>0.){
    float band = exp(-pow((sinE+.012)*26., 2.)) + .35*exp(-pow((sinE+.05)*12.,2.));
    vec2 n = vec2(vnoise(uv*vec2(60.,140.)+vec2(0.,-uTime*6.)), vnoise(uv*vec2(70.,160.)+vec2(9.,-uTime*7.)))-.5;
    uv += n*vec2(.003,.006)*uHeat*band;
    r = camRay(uv); sinE = dot(r,uUp);
  }
  vec3 base = texture(uCam, uv).rgb;
  float hm = texture(uHand, uv).r;
  // invisibility: replace the person / hand with the learned background
  if(uCloak>0.){
    float pm = max(hm, uPersonOK>.5 ? texture(uPerson, uv).r : 0.);
    vec4 pl = texture(uPlate, uv); vec4 fl = texture(uFill, uv);
    vec3 fill = fl.a>.02 ? fl.rgb/fl.a : base;
    vec3 bg = mix(fill, pl.rgb, smoothstep(.2,.7,pl.a));
    float e = smoothstep(.15,.55,pm);
    float edge = e*(1.-e)*4.;
    vec2 wob = (vec2(vnoise(uv*40.+uTime*1.5), vnoise(uv*40.-uTime*1.3))-.5)*.012*edge;
    vec3 bgw = mix(bg, texture(uPlate, uv+wob).rgb, smoothstep(.2,.7,pl.a)*edge);
    base = mix(base, bgw, e*uCloak);
    base += vec3(.6,.85,1.)*edge*.12*uCloak*(.5+.5*sin(uTime*7.+uv.y*40.));
    hm *= 1.-uCloak;
  }
  float sky = skyAt(r);
  // refine the low-res sky mask with colour near its edges
  {
    vec3 dc = base - uSkyCol; float sim = 1.-smoothstep(.06,.32, length(dc)/(length(uSkyCol)+.15));
    float band = 1.-abs(sky*2.-1.);
    sky = smoothstep(.3,.7, sky + (sim-.5)*band*(sky>.42 ? .6 : .25));
    sky *= smoothstep(-.07,-.01, sinE) * (1.-hm);
  }
  vec3 col = base;
  // overcast: soften harsh local contrast (diffuse light)
  if(uFlatten>0.){ vec3 q = texture(uQ, uv).rgb; float L = luma(col)+.02, Lq = luma(q)+.02; col *= mix(1., pow(Lq/L, .45), uFlatten*(1.-sky)); }
  // cloud shadows sweeping over everything
  if(uCShadow>0.){ float s = smoothstep(.42,.72, fbm3(uWindOff*.18 + vec2(.0,.0))); col *= 1.-uCShadow*.3*s*(1.-sky); }
  // ---- sky replacement ----
  vec4 sk = texture(uSky, uv);
  col = mix(col, sk.rgb, sky*uSkyRep*sk.a);
  // ---- ground ----
  float t = sinE < -1e-4 ? uCamH/(-sinE) : -1.;
  vec2 gu = gndUV(r);
  float gm = uGndOK>.5 ? texture(uGround, clamp(gu, vec2(.001),vec2(.999))).r : smoothstep(-.04,-.15,sinE);
  {
    vec3 dc = base - uGndCol; float sim = 1.-smoothstep(.1,.45, length(dc)/(length(uGndCol)+.2));
    float band = 1.-abs(gm*2.-1.);
    gm = smoothstep(.3,.7, gm + (sim-.5)*band*.8);
  }
  float g = t>0. ? gm*(1.-hm)*(1.-sky)*smoothstep(-.002,-.03,sinE) : 0.;
  float dcf = texture(uContact, vec2(clamp(gu.x,0.,1.), .5)).r; if(t>0. && dcf<3000.) { float dpp = length(vec2(dot(r*t,uEast), dot(r*t,uNorth))); g *= smoothstep(dcf*1.02, dcf*.8, dpp); }
  float dc = texture(uContact, vec2(clamp(gu.x,0.,1.), .5)).r;
  vec2 W = vec2(0.); float dp = 1e4;
  if(t>0.){ W = vec2(dot(r*t,uEast), dot(r*t,uNorth)); dp = max(length(W), .01); }
  if(g>.001){
    // reflection direction: mirror about the contact line of objects standing on the ground
    vec3 rr;
    if(dc > dp*1.03 && dc < 3000.){ float H = (dc-dp)*uCamH/dp; vec2 az = W/dp; rr = toDev(vec3(az*dc, H-uCamH)); }
    else rr = r - 2.*dot(r,uUp)*uUp;
    rr = normalize(rr);
    vec2 ruv = projectDev(rr); float rv = inFront(rr) ? smoothstep(1.06,.98,ruv.y)*smoothstep(-.06,.02,ruv.x)*smoothstep(1.06,.98,ruv.x) : 0.;
    float F = .02 + .98*pow(1.-clamp(-sinE,0.,1.), 5.);
    float near = 1.-smoothstep(5.,16.,dp);
    // wet asphalt + puddles
    float wet = uWet*g;
    if(wet>.001){
      float pud = uPuddle*smoothstep(.5,.6, fbm(W*.32+3.7)*.8 + fbm3(W*1.9)*.25 + uPuddle*.12);
      vec2 rip = (pud>.01 && near>0.) ? ripples(W, uTime)*uRipple*near : vec2(0.);
      vec2 wv = vec2(vnoise(W*6.+uTime*.6), vnoise(W*6.+9.-uTime*.5))-.5;
      vec2 ruv2 = ruv + rip*.035/(1.+dp*.25) + wv*.006*uRipple;
      vec3 rs = upper(ruv2), rb = upperBlur(ruv2+vec2(0.,.012));
      vec3 refl = mix(rb, rs, clamp(pud*1.2,0.,1.));
      vec3 dif = col*mix(1., .5, wet); dif = mix(vec3(luma(dif)), dif, 1.+.3*wet);
      dif = mix(dif, dif*.55, pud);
      float R = F*rv*(wet*.65 + pud*.55);
      col = mix(col, dif, wet);
      col = mix(col, refl, clamp(R*1.4, 0., .92)*wet);
      // rain rings catch light
      col += vec3(.75,.8,.85)*clamp(length(rip),0.,1.)*.12*pud*near;
    }
    // ice sheet spreading over the road
    float ice = uIce*g;
    if(ice>.001){
      float ds = length(W-uIceSrc.xy) + (fbm3(W*1.1)-.5)*1.6;
      float fr = smoothstep(uIceSrc.z, uIceSrc.z-1.2, ds);
      ice *= fr;
      vec3 rs = upper(ruv);
      vec3 ib = mix(col*vec3(.62,.78,.92), vec3(.74,.85,.96)*(.38+.62*uSkyL), .38); vec3 ic = mix(ib, rs*vec3(.84,.94,1.06), clamp(F*rv*1.4+.1,0.,.92));
      float cr = vorEdge(W*1.25 + 4.); float crack = 1.-smoothstep(.0, .025+.02*dp*.1, cr);
      float cr2 = vorEdge(W*4.1); crack = max(crack, (1.-smoothstep(0.,.03,cr2))*.5*near);
      ic += vec3(.8,.92,1.)*crack*(.22+.2*near);
      float fp = smoothstep(.5,.85, fbm(W*2.3+1.3));
      ic = mix(ic, vec3(.86,.93,1.)*(.45+.6*uSkyL), fp*.5);
      vec2 cell = floor(W*55.); float gl = step(.992, hash12(cell))*(.5+.5*sin(uTime*4.+hash12(cell+3.)*40.))*near;
      ic += gl*vec3(.9,.97,1.);
      col = mix(col, ic, ice);
      float fe = exp(-pow((ds-uIceSrc.z+.6)*1.5,2.))*uIceSrc.w;
      col += vec3(.55,.85,1.)*fe*g*.45;
    }
    // snow cover accumulating
    float sn = uSnow*g;
    if(sn>.001){
      float pat = fbm(W*.75+11.)*.65 + fbm3(W*3.3)*.35;
      float cover = smoothstep(.95-sn*1.05, 1.1-sn*1.05, pat+.18);
      float lu = fract((W.x + .7*(fbm3(W*.035)-.5)*4.)/3.6);
      float tr = max(1.-smoothstep(.025,.07,abs(lu-.3)), 1.-smoothstep(.025,.07,abs(lu-.72)))*step(abs(W.x),9.)*step(.45, hash12(floor(vec2(W.x/3.6, 0.))));
      cover *= 1.-.45*tr;
      vec3 sc = vec3(.93,.95,1.)*(.42+.62*uSkyL)*(.86+.14*vnoise(W*7.));
      vec2 cell = floor(W*70.); float spk = step(.994, hash12(cell))*(.4+.6*sin(uTime*2.5+hash12(cell+5.)*50.))*near;
      col = mix(col, sc + spk*.5, cover*min(1.,sn*1.25));
    }
    // lightning lights the ground around the strike; scorch mark afterwards
    if(uBoltNear>0.){ float k = exp(-length(W-uBoltW)*.5); col += vec3(.55,.62,.95)*uFlash*k*2.2*g; }
    if(uScorch>0.){ float k = smoothstep(1.4,.2,length(W-uScorchW)+(vnoise(W*5.)-.5)*.6); col *= 1.-k*.55*uScorch*g; col += vec3(1.,.45,.15)*k*k*uScorch*uScorch*.35*g; }
  }
  // inferior mirage: distant road reflects the sky (heat)
  if(uMirage>0. && t>0.){
    float m = uMirage*smoothstep(-.03,-.006,sinE)*smoothstep(0.,-.003,sinE)*(.55+.45*vnoise(vec2(atan(r.x,-r.z)*80., uTime*.8)));
    vec3 rr = r - 2.*sinE*uUp; vec2 ruv = projectDev(rr) + (vec2(vnoise(uv*90.+uTime*3.), 0.)-.5)*.004;
    col = mix(col, upper(ruv)*1.02, m*(1.-hm)*gm);
  }
  // snow on roof edges / tree tops (just below the sky line) and on whitened vegetation
  if(uSnow>.05){
    vec3 r2 = camRay(uv+vec2(0.,5./uRes.y)), r3 = camRay(uv+vec2(0.,11./uRes.y));
    float rim = clamp(max(skyAt(r2),skyAt(r3)*.8) - sky, 0., 1.)*(1.-hm);
    rim *= .55+.45*vnoise(uv*vec2(160.,40.));
    col = mix(col, vec3(.92,.95,1.)*(.5+.6*uSkyL), rim*min(1.,uSnow*1.4));
    float veg = smoothstep(.02,.12, base.g-max(base.r,base.b))*(1.-sky)*(1.-hm);
    col = mix(col, vec3(.86,.9,.95)*(.4+.6*uSkyL), veg*uSnowVeg*(.45+.4*vnoise(uv*90.)));
  }
  if(uIce>0.){ col = mix(col, col*vec3(.86,.95,1.08)+.05, uIce*.3*(1.-sky)*(1.-g)); }
  // ---- atmosphere: fog / dust ----
  if(uFog+uDust>.001){
    float dObj = dc < 3000. ? clamp(dc, 4., 300.) : (sinE < 0. ? clamp(uCamH/(-sinE+.015), 2., 45.) : 45.);
    float depth = hm>.5 ? .4 : (sky>.5 ? 9000. : (g>.3 ? dp : dObj));
    float az = atan(dot(r,uEast), dot(r,uNorth));
    float n = fbm3(vec2(az*4.+uWindOff.x*.05, sinE*7.) + vec2(uTime*.02, 0.));
    float n2 = g>.3 ? fbm3(W*.15 + uWindOff*.02) : n;
    float hf = exp(-max(0., sinE)*3.5);
    float fogD = uFog*.06*(.55+.9*mix(n,n2,.5))*hf;
    float dustD = uDust*.34*(.5+1.*n)*hf;
    float dd = max(depth - uDustFront, 0.);
    float T = exp(-depth*fogD - dd*dustD);
    vec3 fc = uFogCol*(.55+.55*uSkyL)*(.92+.16*n);
    vec3 dcl = uDustCol*(.55+.5*uSkyL)*(.8+.4*n);
    vec3 ac = mix(fc, dcl, uDust/(uFog+uDust+1e-4));
    col = mix(ac, col, T);
  }
  // ---- lightning bolt (behind buildings for distant strikes) ----
  vec4 b = texture(uBolt, uv);
  col += b.rgb*uBoltVis*1.7*mix(sky*.95+.05, 1., uBoltNear);
  // ---- hand: snow piling on top edges, frost on edges ----
  if(uHandSnow+uHandFrost>0.){
    float hu = texture(uHand, uv+vec2(0.,6./uRes.y)).r, hu2 = texture(uHand, uv+vec2(0.,13./uRes.y)).r;
    float top = clamp(hm-max(hu,hu2*.7), 0., 1.);
    top *= .6+.4*vnoise(uv*vec2(220.,80.));
    col = mix(col, vec3(.94,.96,1.)*(.55+.5*uSkyL), clamp(top*1.8,0.,1.)*uHandSnow);
    float hl = texture(uHand, uv+vec2(-4.,0.)/uRes).r, hr = texture(uHand, uv+vec2(4.,0.)/uRes).r, hd = texture(uHand, uv-vec2(0.,4./uRes.y)).r;
    float edge = clamp(abs(hl-hr)+abs(hu-hd), 0., 1.)*hm;
    float cry = smoothstep(.55,.8, vnoise(uv*vec2(260.,260.)));
    col = mix(col, vec3(.85,.95,1.), clamp(edge*1.5+cry*hm*.25,0.,1.)*uHandFrost);
  }
  if(uDebug>.5){ col = mix(col, vec3(1.,.9,.2), sky*.5); col = mix(col, vec3(.2,.6,1.), g*.45); }
  o = vec4(clamp(col,0.,1.), 1.);
}`,qe=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform vec2 uRes; uniform float uTime; uniform vec3 uUp; uniform vec2 uTanHalf; uniform mat2 uScr; uniform float uFront;
uniform vec3 uVel; uniform float uZmin, uZmax, uExpo, uWidth, uAlpha, uSeed, uJitter;
out vec2 vC; out float vA; out float vZ; out vec2 vS;
float h1(float n){ return fract(sin(n*12.9898+uSeed)*43758.5453); }
vec2 proj(vec3 p){ float z = uFront>.5 ? p.z : -p.z; vec2 s = p.xy/max(z,1e-3); s = transpose(uScr)*s; return s/uTanHalf; }
void main(){
  float id = float(gl_InstanceID);
  float rx=h1(id*1.13+.1), ry=h1(id*2.31+.2), rz=h1(id*3.77+.3), rs=h1(id*5.1+.4), rv=h1(id*7.3+.5);
  float z = mix(uZmin, uZmax, pow(rz, 1.7));
  float dirz = uFront>.5 ? 1. : -1.;
  vec2 ndc = vec2(rx,ry)*2.4-1.2;
  vec3 c = vec3(uScr*(ndc*uTanHalf)*z, dirz*z);
  vec3 V = uVel*(.85+.3*rv); float sp = length(V)+1e-3;
  float L = 2.8*z*max(uTanHalf.x,uTanHalf.y) + 2.;
  float T = L/sp;
  float ph = fract(uTime/T + rs);
  vec3 P = c + V*(ph-.5)*T;
  vec3 P2 = P - V*uExpo;
  float zz = uFront>.5 ? P.z : -P.z;
  vec2 a = proj(P), b = proj(P2);
  vec2 d = (a-b)*uRes; float len = length(d)+1e-3; vec2 dir = d/len; vec2 nrm = vec2(-dir.y, dir.x);
  float wpx = max(.9, uWidth/zz);
  vec2 posPx = mix(b, a, aPos.y)*.5*uRes + nrm*aPos.x*wpx*1.5 + dir*(aPos.y*2.-1.)*wpx;
  vec2 posN = posPx/(.5*uRes);
  if(zz<.15) posN = vec2(9.);
  gl_Position = vec4(posN, 0., 1.);
  vC = vec2(aPos.x, aPos.y); vZ = zz;
  vA = uAlpha*clamp(1.3/(.4+zz*.12), .25, 1.)*(wpx>3. ? 3./wpx : 1.);
  vS = posN*.5+.5;
}`,Ke=`#version 300 es
precision highp float;
uniform sampler2D uQ, uHand; uniform vec3 uTint; uniform float uFlash, uLight; uniform float uHandZ;
in vec2 vC; in float vA; in float vZ; in vec2 vS; out vec4 o;
void main(){
  float across = exp(-vC.x*vC.x*2.2);
  float along = smoothstep(0.,.25,vC.y)*smoothstep(1.,.7,vC.y);
  vec3 bg = texture(uQ, vS).rgb;
  float a = vA*across*along;
  if(vZ>uHandZ) a *= 1.-texture(uHand, vS).r;
  vec3 c = mix(bg*1.25+.1, uTint, uLight)*(1.+uFlash*2.5);
  o = vec4(c, a);
}`,Xe=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform vec2 uRes; uniform float uTime; uniform vec3 uUp; uniform vec2 uTanHalf; uniform mat2 uScr; uniform float uFront;
uniform vec3 uVel; uniform float uZmin, uZmax, uSize, uAlpha, uSeed, uTurb;
uniform vec3 uHandP; // xy = hand centre (ndc), z = radius (ndc), pushes particles away
out vec2 vC; out float vA; out float vZ; out vec2 vS; out float vB; out float vTw;
float h1(float n){ return fract(sin(n*12.9898+uSeed)*43758.5453); }
vec2 proj(vec3 p){ float z = uFront>.5 ? p.z : -p.z; vec2 s = p.xy/max(z,1e-3); s = transpose(uScr)*s; return s/uTanHalf; }
void main(){
  float id = float(gl_InstanceID);
  float rx=h1(id*1.13+.1), ry=h1(id*2.31+.2), rz=h1(id*3.77+.3), rs=h1(id*5.1+.4), rv=h1(id*7.3+.5);
  float z = mix(uZmin, uZmax, pow(rz, 1.5));
  float dirz = uFront>.5 ? 1. : -1.;
  vec2 ndc = vec2(rx,ry)*2.4-1.2;
  vec3 c = vec3(uScr*(ndc*uTanHalf)*z, dirz*z);
  vec3 V = uVel*(.7+.6*rv); float sp = length(V)+1e-3;
  float L = 2.8*z*max(uTanHalf.x,uTanHalf.y)+1.; float T = L/sp;
  float ph = fract(uTime/T + rs);
  vec3 P = c + V*(ph-.5)*T;
  float tt = uTime*(.6+rv) + rs*30.;
  P.x += sin(tt*1.3)*uTurb*.35; P.y += cos(tt*.9)*uTurb*.12;
  float zz = uFront>.5 ? P.z : -P.z;
  vec2 a = proj(P);
  if(uHandP.z>0.){ vec2 d = a-uHandP.xy; float L2 = length(d*vec2(uRes.x/uRes.y,1.)); float k = smoothstep(uHandP.z*1.6, uHandP.z*.6, L2)*step(.5,zz); a += normalize(d+1e-4)*k*uHandP.z*.5; }
  float px = max(1.1, uSize*(.6+.8*rv)/zz*uRes.y*.5/uTanHalf.y);
  vec2 posPx = a*.5*uRes + aPos*px;
  vec2 posN = posPx/(.5*uRes);
  if(zz<.2) posN = vec2(9.);
  gl_Position = vec4(posN,0.,1.);
  vC = aPos; vZ = zz; vS = posN*.5+.5;
  vB = clamp((zz-.25)*.9, 0., 1.);
  vA = uAlpha*(px>14. ? .5 : 1.)*clamp(2.4/(.6+zz*.08),.3,1.);
  vTw = h1(id*9.1+.7);
}`,je=`#version 300 es
precision highp float;
uniform sampler2D uQ, uHand; uniform vec3 uTint; uniform float uFlash, uMode, uTime, uHandZ, uLight;
in vec2 vC; in float vA; in float vZ; in vec2 vS; in float vB; in float vTw; out vec4 o;
void main(){
  float r = length(vC);
  float soft = mix(.85, .15, vB);
  float a = (1.-smoothstep(1.-soft, 1., r));
  if(vZ<1.2) a *= .55 + .45*smoothstep(1.,.6,r);
  vec3 bg = texture(uQ, vS).rgb;
  vec3 c = mix(bg*1.2+.2, uTint, uLight);
  if(uMode>.5){ float tw = pow(.5+.5*sin(uTime*6.+vTw*60.), 8.); c = uTint*(1.+tw*2.); a *= .35+tw; }
  a *= vA;
  if(vZ>uHandZ) a *= 1.-texture(uHand, vS).r;
  o = vec4(c*(1.+uFlash*2.), a);
}`,Ze=`#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
uniform vec2 uRes; uniform float uTime; uniform vec3 uEast, uNorth, uUp; uniform vec2 uTanHalf; uniform mat2 uScr; uniform float uFront; uniform float uCamH;
uniform sampler2D uGround, uHand; uniform vec3 uGndE, uGndN, uGndU; uniform float uGndOK; uniform float uRate;
out vec2 vC; out float vPh; out float vA; out vec2 vS;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
vec3 camRay(vec2 uv){ vec2 s = uScr*((uv*2.-1.)*uTanHalf); return normalize(vec3(s, uFront>.5?1.:-1.)); }
vec2 projectDev(vec3 r){ float z = uFront>.5 ? r.z : -r.z; vec2 s = r.xy/max(z,1e-4); s = transpose(uScr)*s; return (s/uTanHalf)*.5+.5; }
void main(){
  float id = float(gl_InstanceID);
  float rs = h1(id*3.3+.7);
  float cyc = uTime*uRate + rs;
  float k = floor(cyc); float ph = fract(cyc);
  vec2 uv = vec2(h1(id*1.7+k*.37), h1(id*2.9+k*.71)*.62);
  vec3 r = camRay(uv); float e = dot(r,uUp);
  float ok = e < -.02 ? 1. : 0.;
  vec3 w = vec3(dot(r,uEast),dot(r,uNorth),dot(r,uUp)); vec2 gu = projectDev(w.x*uGndE+w.y*uGndN+w.z*uGndU);
  float gm = uGndOK>.5 ? textureLod(uGround, clamp(gu,.001,.999), 0.).r : 1.;
  ok *= step(.5, gm) * step(textureLod(uHand, uv, 0.).r, .3);
  float t = uCamH/max(-e,1e-3);
  float px = clamp(.06/t*uRes.y*.5/uTanHalf.y, 2., 40.);
  vec2 posPx = (uv*2.-1.)*.5*uRes + vec2(aPos.x, aPos.y*.8+.35)*px*(.6+ph*.8);
  gl_Position = ok>.5 ? vec4(posPx/(.5*uRes),0.,1.) : vec4(9.);
  vC = aPos; vPh = ph; vA = clamp(1.4 - t*.04, .2, 1.); vS = uv;
}`,Ye=`#version 300 es
precision highp float;
uniform sampler2D uQ; uniform float uAlpha, uFlash;
in vec2 vC; in float vPh; in float vA; in vec2 vS; out vec4 o;
void main(){
  vec2 p = vC; p.y = (p.y+.35)/.8;
  float ring = exp(-pow((length(vec2(p.x, p.y*2.6))-vPh*.9)*7., 2.));
  float crown = 0.;
  for(int i=0;i<5;i++){ float a = float(i)/4.*3.14159; vec2 d = vec2(cos(a)*.6, sin(a)*.9+.15)*vPh; crown += exp(-dot(p-d,p-d)*60.); }
  float a = (ring*.6 + crown)*(1.-vPh)*uAlpha*vA;
  vec3 bg = texture(uQ, vS).rgb;
  o = vec4((bg*1.3+.18)*(1.+uFlash*2.), a);
}`,$e=Rt+`
uniform sampler2D uCam, uPrev, uPerson, uHand; uniform vec3 uPE, uPN, uPU; uniform float uPersonOK, uRate;
in vec2 vUv; out vec4 o;
void main(){
  vec3 r = camRay(vUv); vec3 w = toWorld(r); vec3 r0 = w.x*uPE + w.y*uPN + w.z*uPU;
  vec2 u0 = projectDev(r0);
  vec4 prev = (u0.x>0.&&u0.x<1.&&u0.y>0.&&u0.y<1.) ? texture(uPrev, u0) : vec4(0.);
  float pm = max(texture(uHand, vUv).r, uPersonOK>.5 ? texture(uPerson, vUv).r : 0.);
  float free = 1.-smoothstep(.05,.35,pm);
  vec3 c = texture(uCam, vUv).rgb;
  float k = free*uRate;
  vec3 rgb = prev.a>.01 ? mix(prev.rgb, c, k) : c;
  float a = prev.a>.01 ? min(1., prev.a + k*.35) : free*.4;
  if(free<.5 && prev.a<.01) { rgb = vec3(0.); a = 0.; }
  o = vec4(rgb, prev.a>.01 ? max(a, prev.a*.999) : a);
}`,Qe=Rt+`
uniform sampler2D uCam, uPerson, uHand; uniform float uPersonOK; in vec2 vUv; out vec4 o;
void main(){ float pm = max(texture(uHand,vUv).r, uPersonOK>.5 ? texture(uPerson,vUv).r : 0.); float f = 1.-smoothstep(.05,.4,pm); o = vec4(texture(uCam,vUv).rgb*f, f); }`,Je=Rt+`
uniform sampler2D uScene, uSB, uDrops, uFrost, uCond, uOver;
uniform float uDropsAmt, uFrostAmt, uCondAmt, uOverOn; uniform vec3 uFrostSrc;
uniform float uExpo, uSat, uContr, uTemp, uTint, uFlash, uBloom, uVig, uGrain, uLift;
uniform vec3 uShTint, uHiTint; uniform vec2 uShake; uniform float uSnowLens, uDustLens;
in vec2 vUv; out vec4 o;
vec3 grade(vec3 c){
  c *= uExpo;
  c *= vec3(1.+uTemp*.22, 1.+uTint*.08, 1.-uTemp*.22);
  float l = luma(c);
  c = mix(vec3(l), c, uSat);
  c = (c-.5)*uContr+.5;
  float lw = clamp(l*1.3,0.,1.);
  c += uShTint*(1.-lw)*.1 + uHiTint*lw*.07;
  c = c*(1.-uLift) + uLift*.5*(1.-c*.4);
  return clamp(c,0.,1.);
}
void main(){
  vec2 uv = vUv + uShake;
  vec2 off = vec2(0.);
  // raindrops on the lens
  vec4 d = texture(uDrops, uv);
  float cov = smoothstep(.1,.5,d.a)*uDropsAmt;
  vec2 n = vec2(d.r*2.-1., 1.-d.g*2.);
  off += n*cov*(.05+.07*d.b);
  // frost growing on the lens from the edges (and from the fist)
  float fr = 0.; vec2 fn = vec2(0.);
  if(uFrostAmt>0.){
    vec2 a = vec2(uRes.x/uRes.y, 1.);
    vec2 fuv = uv;
    float pat = texture(uFrost, fuv).r;
    float px = texture(uFrost, fuv+vec2(.003,0.)).r, py = texture(uFrost, fuv+vec2(0.,.0017)).r;
    fn = vec2(px-pat, py-pat)*6.;
    float ed = min(min(uv.x, 1.-uv.x)*a.x, min(uv.y, 1.-uv.y));
    float g = ed*2.6 + (vnoise(uv*9.)-.5)*.35;
    if(uFrostSrc.z>0.) g = min(g, length((uv-uFrostSrc.xy)*a)*1.8/(uFrostSrc.z+.05) + (vnoise(uv*12.)-.5)*.3);
    float vis = smoothstep(uFrostAmt*.75, uFrostAmt*.75-.22, g);
    fr = clamp(vis*(.12+pat*1.35), 0., 1.);
    off += fn*.012*fr;
  }
  vec3 c = texture(uScene, uv+off).rgb;
  vec3 cb = texture(uSB, uv+off*1.6).rgb;
  // drops: refract the blurred scene, darker rim, little highlight
  if(uDropsAmt>0.){
    c = mix(c, cb*1.07+.025, cov*.92);
    float rim = smoothstep(.08,.2,d.a)*(1.-smoothstep(.2,.42,d.a));
    c *= 1.-rim*.12*uDropsAmt;
    c += pow(max(0., dot(n, normalize(vec2(-.35,.94)))), 12.)*cov*.16;
  }
  if(uFrostAmt>0.){
    vec3 frc = mix(cb, vec3(.86,.93,1.)*(.4+.8*luma(cb)), .55);
    c = mix(c, frc, fr*.88);
    float sp = step(.985, hash12(floor(uv*uRes*.5)))*fr*(.5+.5*sin(uTime*5.+hash12(floor(uv*uRes*.5)+1.)*50.));
    c += sp*.6;
  }
  // condensation (fog): wiped by the hand
  if(uCondAmt>0.){
    float m = texture(uCond, uv).r*uCondAmt;
    float dots = smoothstep(.6,.75, vnoise(uv*vec2(uRes.x,uRes.y)*.18));
    vec3 cc = cb*.85 + vec3(.2)*(.4+.6*luma(cb));
    c = mix(c, cc, m*.9);
    c += dots*m*.05;
  }
  if(uSnowLens>0.){ float s = smoothstep(.8,.95, vnoise(uv*vec2(14.,28.)+floor(uTime*.2)*7.)); c = mix(c, cb*1.15+.12, s*uSnowLens); }
  c = grade(c);
  cb = grade(cb);
  c = c*(1.+uFlash*2.3) + vec3(.6,.66,.9)*uFlash*.3;
  c += max(cb-.52, 0.)*uBloom*1.6;
  vec2 q = uv-.5; c *= 1.-uVig*dot(q*vec2(.9,.7),q*vec2(.9,.7))*2.;
  c += (hash12(uv*uRes+fract(uTime*17.)*91.)-.5)*uGrain;
  if(uOverOn>.5){ vec4 ov = texture(uOver, vUv); c = c*(1.-ov.a) + ov.rgb; }
  o = vec4(c,1.);
}`;var Yt=Math.PI/180,F={have:!1,east:[1,0,0],north:[0,0,-1],up:[0,1,0],hist:[],latency:70,screenAngle:0,yawZero:null,fake:null};function Lo(e,t,n){let o=Math.cos(e),a=Math.sin(e),c=Math.cos(t),s=Math.sin(t),r=Math.cos(n),u=Math.sin(n);return{east:[o*r-a*s*u,-a*c,o*u+a*s*r],north:[a*r+o*s*u,o*c,a*u-o*s*r],up:[-c*u,s,c*r]}}function to(e,t,n){let o=Lo(e*Yt,t*Yt,n*Yt),a=performance.now();F.hist.push({t:a,...o}),F.hist.length>40&&F.hist.shift(),F.have=!0}function eo(){window.addEventListener("deviceorientation",e=>{e.beta===null||e.beta===void 0||to(e.alpha||0,e.beta,e.gamma||0)},!0),window.__setOrient=(e,t,n)=>{F.fake=[e,t,n]}}async function oo(){try{if(typeof DeviceOrientationEvent<"u"&&typeof DeviceOrientationEvent.requestPermission=="function")return await DeviceOrientationEvent.requestPermission()==="granted"}catch{return!1}return!0}var zo=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};function no(){if(F.fake){let[a,c,s]=F.fake;to(a,c,s)}let e=F.hist;if(!e.length){let a=82*Yt;F.up=[0,Math.sin(a),Math.cos(a)],F.north=[0,Math.cos(a),-Math.sin(a)],F.east=[1,0,0];return}let t=performance.now()-F.latency,n=e[e.length-1];for(let a=e.length-1;a>=0;a--){if(e[a].t<=t){n=e[a];break}n=e[a]}let o=.55;for(let a of["east","north","up"]){let c=F[a],s=n[a];F[a]=zo([c[0]+(s[0]-c[0])*o,c[1]+(s[1]-c[1])*o,c[2]+(s[2]-c[2])*o])}F.screenAngle=screen.orientation&&typeof screen.orientation.angle=="number"?screen.orientation.angle:window.orientation||0}function $t(){let e=(F.screenAngle%360+360)%360;return e===90?[0,-1,1,0]:e===270?[0,1,-1,0]:e===180?[-1,0,0,-1]:[1,0,0,1]}function Qt(e,t){return e>=t?[.662,.662*t/e]:[.662*e/t,.662]}function ao(e,t,n,o,a,c,s){let r=t*n,u=o.up,h=o.scr,f=o.tan,d=o.camH,y=o.front,m=new Float32Array(r),T=new Float32Array(r),x=new Float32Array(r),p=new Float32Array(r);for(let R=0;R<n;R++)for(let q=0;q<t;q++){let U=R*t+q,it=(q+.5)/t*2-1,nt=1-(R+.5)/n*2,rt=it*f[0],X=nt*f[1],ht=h[0]*rt+h[2]*X,Vt=h[1]*rt+h[3]*X,Wt=y?1:-1,Zt=Math.hypot(ht,Vt,Wt);m[U]=(ht*u[0]+Vt*u[1]+Wt*u[2])/Zt;let Bt=e[4*U],S=e[4*U+1],L=e[4*U+2],B=Bt+S+L+3;T[U]=B/3,x[U]=Bt/B,p[U]=S/B}let v=new Float32Array(r);for(let R=1;R<n-1;R++)for(let q=1;q<t-1;q++){let U=R*t+q,it=T[U+1]-T[U-1],nt=T[U+t]-T[U-t];v[U]=Math.hypot(it,nt)/(T[U]+20)}let w=R=>{if(!a)return 0;let q=R%t,U=R/t|0,it=Math.min(a.w-1,(q+.5)/t*a.w|0),nt=Math.min(a.h-1,(U+.5)/n*a.h|0);return a.data[nt*a.w+it]/255},M=[];for(let R=n*.95|0;R>n*.72;R--)for(let q=t*.25|0;q<t*.75;q++){let U=R*t+q,it=e[4*U],nt=e[4*U+1],rt=e[4*U+2],X=nt>it*1.08&&nt>rt*1.05;m[U]<-.06&&!(c&&c[U]>100)&&!X&&v[U]<.25&&M.push(U)}let P=s&&s.model;if(M.length>25){let R=X=>{let ht=Float32Array.from(X).sort();return ht[ht.length>>1]},q=R(M.map(X=>x[X])),U=R(M.map(X=>p[X])),it=R(M.map(X=>T[X])),nt=R(M.map(X=>Math.abs(x[X]-q)+Math.abs(p[X]-U))),rt={r:q,g:U,L:it,s:nt};P=P?{r:P.r*.6+rt.r*.4,g:P.g*.6+rt.g*.4,L:P.L*.6+rt.L*.4,s:P.s*.6+rt.s*.4}:rt}let D=new Uint8Array(r),W=new Float32Array(t).fill(1e4),Y=!1,st=s?s.gcol:[.4,.4,.4];if(P){let R=new Uint8Array(r),q=.42+Math.min(.22,P.s*8);for(let S=0;S<r;S++){if(m[S]>-.006||c&&c[S]>100||w(S)>.5)continue;let L=(Math.abs(x[S]-P.r)+Math.abs(p[S]-P.g))*7+Math.abs(Math.log((T[S]+4)/(P.L+4)))*.9;L<q&&v[S]<.2?R[S]=1:L<q*1.6&&v[S]<.14&&(R[S]=2)}let U=new Uint8Array(r);for(let S=0;S<n;S++)for(let L=0;L<t;L++){let B=0;for(let H=-1;H<=1&&!B;H++)for(let j=-1;j<=1;j++){let Ft=S+H,Pt=L+j;if(Ft>=0&&Ft<n&&Pt>=0&&Pt<t&&R[Ft*t+Pt]){B=1;break}}U[S*t+L]=B}let it=new Uint8Array(r);for(let S=0;S<n;S++)for(let L=0;L<t;L++){let B=1;for(let H=-1;H<=1&&B;H++)for(let j=-1;j<=1;j++){let Ft=S+H,Pt=L+j;if(Ft>=0&&Ft<n&&Pt>=0&&Pt<t&&!U[Ft*t+Pt]){B=0;break}}it[S*t+L]=B&&R[S*t+L]!==2&&m[S*t+L]<-.006&&!(c&&c[S*t+L]>100)?1:0}let nt=new Int32Array(r),rt=0,X=0;for(let S=0;S<t;S++){let L=(n-1)*t+S;it[L]&&(D[L]=255,nt[X++]=L)}for(;rt<X;){let S=nt[rt++],L=S%t,B=S/t|0,H=[B>0?S-t:-1,B<n-1?S+t:-1,L>0?S-1:-1,L<t-1?S+1:-1];for(let j of H)j>=0&&it[j]&&!D[j]&&(D[j]=255,nt[X++]=j)}for(let S=0;S<t;S++){let L=!1;for(let B=n-1;B>=0;B--){let H=B*t+S;if(D[H])L=!0;else if(L&&R[H])D[H]=170;else if(L&&m[H]>-.006)break}}let ht=0,Vt=0,Wt=0,Zt=0;for(let S=0;S<r;S++)D[S]&&(ht++,Vt+=e[4*S],Wt+=e[4*S+1],Zt+=e[4*S+2]);Y=ht>r*.03,ht&&(st=[Vt/ht/255,Wt/ht/255,Zt/ht/255]);let Bt=new Float32Array(t).fill(1e4);for(let S=0;S<t;S++){let L=n-1,B=0,H=-1;for(;L>=0;){if(D[L*t+S])H=L,B=0;else{if(++B>4&&H>=0)break;if(H<0&&n-1-L>8)break}L--}if(H<0){Bt[S]=-1;continue}let j=m[H*t+S];Bt[S]=j<-.012?d*Math.sqrt(1-j*j)/-j:1e4}for(let S=0;S<t;S++){let L=[];for(let B=-2;B<=2;B++){let H=Bt[Math.min(t-1,Math.max(0,S+B))];H>0&&L.push(H)}L.sort((B,H)=>B-H),W[S]=L.length?L[L.length>>1]:1e4}}let J=[0,0,0],ot=0,Ot=[0,0,0],Nt=0;for(let R=0;R<r;R++)w(R)>.7&&(J[0]+=e[4*R],J[1]+=e[4*R+1],J[2]+=e[4*R+2],ot++),m[R]>-.03&&m[R]<.07&&w(R)<.5&&(Ot[0]+=e[4*R],Ot[1]+=e[4*R+1],Ot[2]+=e[4*R+2],Nt++);let ge=ot>8?J.map(R=>R/ot/255):s?s.skyCol:[.7,.75,.82],xe=Nt>8?Ot.map(R=>R/Nt/255):s?s.horCol:[.6,.62,.65],Ut=0;for(let R=0;R<r;R++)Ut+=T[R];return Ut/=r*255,{mask:D,contact:W,ok:Y,model:P,gcol:st,skyCol:ge,horCol:xe,skyFrac:ot/r,mean:Ut}}var we=class{constructor(t=1.2,n=.02,o=1){this.minCut=t,this.beta=n,this.dCut=o,this.x=null,this.dx=0,this.t=0}f(t,n){if(this.x===null)return this.x=t,this.t=n,t;let o=Math.max(.001,(n-this.t)/1e3);this.t=n;let a=r=>1/(1+1/(2*Math.PI*r*o)),c=(t-this.x)/o;this.dx+=a(this.dCut)*(c-this.dx);let s=this.minCut+this.beta*Math.abs(this.dx);return this.x+=a(s)*(t-this.x),this.x}},bt=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1]),Jt=class{constructor(t){this.base=t,this.ready=!1,this.busy=!1,this.failed=!1,this.lm=null,this.raw=null,this.seen=0,this.filters=[],this.W=1,this.H=1,this.mirror=!1,this.g={pinch:!1,pinchT:0,fist:!1,fistT:0,open:!1,openT:0,point:!1,pointT:0,vx:0,vy:0,palm:[0,0],scale:1,ext:[]},this.lastPalm=null,this.lastT=0,window.__setHand=n=>{this.inject=n}}async init(){if(!window.Hands)throw new Error("hands.js not loaded");this.h=new window.Hands({locateFile:t=>this.base+t}),this.h.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.5,selfieMode:!1}),this.h.onResults(t=>this.onRes(t)),await this.h.initialize(),this.ready=!0}onRes(t){this.busy=!1;let n=t.multiHandLandmarks&&t.multiHandLandmarks[0];this.setRaw(n?n.map(o=>[o.x,o.y,o.z]):null)}setRaw(t){let n=performance.now();if(!t){n-this.seen>250&&(this.lm=null,this.raw=null);return}if(this.seen=n,this.raw=t,!this.filters.length)for(let o=0;o<42;o++)this.filters.push(new we(1.6,.04));this.lm=t.map((o,a)=>{let c=(this.mirror?1-o[0]:o[0])*this.W,s=o[1]*this.H;return[this.filters[2*a].f(c,n),this.filters[2*a+1].f(s,n)]})}async send(t){if(this.inject!==void 0){this.setRaw(this.inject);return}if(!(!this.ready||this.busy)){this.busy=!0;try{await this.h.send({image:t})}catch{this.busy=!1,this.failed=!0}}}gestures(t){let n=this.g,o=this.lm;if(!o)return n.present=!1,n.pinch=n.fist=n.open=n.point=!1,this.lastPalm=null,n.vx*=.8,n.vy*=.8,n;n.present=!0;let a=o[0],c=Math.max(10,bt(a,o[9]));n.scale=c;let s=[0,5,9,13,17].reduce((v,w)=>[v[0]+o[w][0]/5,v[1]+o[w][1]/5],[0,0]);n.palm=s;let u=[[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]].map(([v,w,M,P])=>{let D=[o[w][0]-o[v][0],o[w][1]-o[v][1]],W=[o[P][0]-o[w][0],o[P][1]-o[w][1]],Y=(D[0]*W[0]+D[1]*W[1])/(Math.hypot(...D)*Math.hypot(...W)||1);return bt(a,o[P])>bt(a,o[w])*1.18&&Y>.45}),h=bt(o[4],o[5])>.6*c&&bt(o[4],o[17])>bt(o[3],o[17]);n.ext=u,n.thumb=h;let f=u.filter(Boolean).length,d=bt(o[4],o[8])/c,y=n.pinch?d<.45:d<.27,m=f===0&&[8,12,16,20].reduce((v,w)=>v+bt(o[w],s),0)/4<.95*c&&!y,T=f>=4&&!y,x=u[0]&&!u[1]&&!u[2]&&!u[3]&&!y&&d>.45,p=(v,w)=>{w&&!n[v]&&(n[v+"T"]=t),n[v]=w};if(p("pinch",y),p("fist",m),p("open",T),p("point",x),n.pinchPt=[(o[4][0]+o[8][0])/2,(o[4][1]+o[8][1])/2],n.tip=o[8],this.lastPalm){let v=Math.max(.008,t-this.lastT),w=(s[0]-this.lastPalm[0])/v,M=(s[1]-this.lastPalm[1])/v;n.vx+=(w-n.vx)*.35,n.vy+=(M-n.vy)*.35}return this.lastPalm=s,this.lastT=t,n}drawMask(t,n,o){t.fillStyle="#000",t.fillRect(0,0,n,o);let a=this.lm;if(!a)return!1;let c=n/this.W,s=o/this.H,r=M=>[a[M][0]*c,a[M][1]*s],u=bt(r(0),r(9));t.fillStyle="#fff",t.strokeStyle="#fff",t.lineCap="round",t.lineJoin="round",t.beginPath(),[0,1,2,5,9,13,17].forEach((M,P)=>{let D=r(M);P?t.lineTo(D[0],D[1]):t.moveTo(D[0],D[1])}),t.closePath(),t.fill(),t.lineWidth=u*.42,t.stroke();let h=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]],f=[.36,.3,.31,.29,.25];h.forEach((M,P)=>{t.lineWidth=u*f[P],t.beginPath(),M.forEach((D,W)=>{let Y=r(D);W?t.lineTo(Y[0],Y[1]):t.moveTo(Y[0],Y[1])}),t.stroke()});let d=r(0),y=r(9),m=d[0]-y[0],T=d[1]-y[1],x=Math.hypot(m,T)||1,p=m/x,v=T/x,w=[d[0]+p*u*6,d[1]+v*u*6];return t.lineWidth=u*.95,t.beginPath(),t.moveTo(d[0],d[1]),t.lineTo(w[0],w[1]),t.stroke(),t.lineWidth=u*1.15,t.beginPath(),t.moveTo(d[0]+p*u*1.5,d[1]+v*u*1.5),t.lineTo(w[0]+p*u*4,w[1]+v*u*4),t.stroke(),!0}};var te=class{constructor(t,n){this.c=document.createElement("canvas"),this.c.width=t,this.c.height=n,this.g=this.c.getContext("2d"),this.mist=document.createElement("canvas"),this.mist.width=t,this.mist.height=n,this.mg=this.mist.getContext("2d"),this.w=t,this.h=n,this.drops=[],this.acc=0,this.mistAcc=0,this.dirty=!0,this.sprite=this.makeSprite(64)}makeSprite(t){let n=document.createElement("canvas");n.width=n.height=t;let o=n.getContext("2d"),a=o.createImageData(t,t),c=a.data;for(let s=0;s<t;s++)for(let r=0;r<t;r++){let u=(r+.5)/t*2-1,h=(s+.5)/t*2-1,f=u*u+h*h,d=4*(s*t+r);if(f>=1){c[d+3]=0;continue}let y=Math.sqrt(1-f),m=u,T=h*.9+.1;c[d]=128+m*127,c[d+1]=128+T*127,c[d+2]=y*255,c[d+3]=Math.pow(1-f,.55)*255}return o.putImageData(a,0,0),n}clear(){this.drops.length=0,this.mg.clearRect(0,0,this.w,this.h),this.dirty=!0}wipe(t,n){if(t.length){this.drops=this.drops.filter(o=>!t.some(a=>Math.hypot(a[0]-o.x,a[1]-o.y)<n+o.r)),this.mg.globalCompositeOperation="destination-out";for(let o of t)this.mg.beginPath(),this.mg.arc(o[0],o[1],n,0,7),this.mg.fill();this.mg.globalCompositeOperation="source-over",this.dirty=!0}}update(t,n,o){let a=this.w,c=this.h,s=Math.min(a,c)/240;if(n<=.001&&!this.drops.length)return!1;for(this.acc+=t*n*18;this.acc>1;){this.acc--;let m=(Math.random()<.1?3.5+Math.random()*4.5:1.2+Math.random()*2.4)*s;this.drops.push({x:Math.random()*a,y:Math.random()*c,r:m,v:0,stick:Math.random()*1.5,t:0})}this.mistAcc+=t*n*260;let r=this.mg;for(r.globalCompositeOperation="source-over";this.mistAcc>1;){this.mistAcc--;let m=(.5+Math.random()*1.4)*s,T=Math.random()*a,x=Math.random()*c;r.drawImage(this.sprite,T-m,x-m,2*m,2*m)}n<.05&&(r.globalCompositeOperation="destination-out",r.fillStyle=`rgba(0,0,0,${Math.min(1,t*.25)})`,r.fillRect(0,0,a,c),r.globalCompositeOperation="source-over");let u=Math.hypot(o[0],o[1])||1,h=o[0]/u,f=o[1]/u,d=this.drops;for(let m of d)if(m.t+=t,n<.05&&(m.r-=t*.6*s),m.r>4.2*s)if(m.stick>0)m.stick-=t;else{let T=Math.min(260,(m.r/s-3.5)*22)*s*(.6+.8*Math.random());m.v+=(T-m.v)*Math.min(1,t*4);let x=m.x+(h*m.v+(Math.random()-.5)*8*s)*t,p=m.y+f*m.v*t;if(r.globalCompositeOperation="destination-out",r.beginPath(),r.arc(x,p,m.r*.8,0,7),r.fill(),r.globalCompositeOperation="source-over",Math.random()<t*9){let v=m.r*(.2+Math.random()*.2);r.drawImage(this.sprite,m.x-v,m.y-v,2*v,2*v),m.r*=.985}m.x=x,m.y=p,Math.random()<t*.8&&(m.stick=Math.random()*.6)}d.sort((m,T)=>m.y-T.y);for(let m=0;m<d.length;m++){let T=d[m];if(!T.dead)for(let x=m+1;x<d.length&&d[x].y-T.y<30*s;x++){let p=d[x];if(!p.dead&&Math.hypot(T.x-p.x,T.y-p.y)<(T.r+p.r)*.75){let v=T.r>=p.r?T:p,w=v===T?p:T;v.r=Math.cbrt(v.r**3+w.r**3),w.dead=!0}}}this.drops=d.filter(m=>!m.dead&&m.r>.5*s&&m.y<c+20&&m.y>-20&&m.x>-20&&m.x<a+20),this.drops.length>260&&this.drops.splice(0,this.drops.length-260);let y=this.g;y.clearRect(0,0,a,c),y.drawImage(this.mist,0,0);for(let m of this.drops){let T=m.v>5?1.18:1;y.drawImage(this.sprite,m.x-m.r,m.y-m.r*T,2*m.r,2*m.r*T)}return this.dirty=!0,!0}};var yt=Math.random;function ee(e,t,n,o,a,c,s){if(o<=0){s.push({a:e,b:t,w:a,main:c});return}let r=t[0]-e[0],u=t[1]-e[1],h=Math.hypot(r,u)||1,f=[(e[0]+t[0])/2+-u/h*(yt()-.5)*n,(e[1]+t[1])/2+r/h*(yt()-.5)*n];if(ee(e,f,n*.56,o-1,a,c,s),ee(f,t,n*.56,o-1,a,c,s),o>=3&&yt()<(c?.42:.22)){let d=Math.atan2(f[1]-e[1],f[0]-e[0])+(yt()<.5?-1:1)*(.35+yt()*.6),y=h*(.5+yt()*.8),m=[f[0]+Math.cos(d)*y,f[1]+Math.sin(d)*y];ee(f,m,n*.5,o-2,a*.5,!1,s)}}var oe=class{constructor(t,n){this.c=document.createElement("canvas"),this.c.width=t,this.c.height=n,this.g=this.c.getContext("2d"),this.gc=document.createElement("canvas"),this.gc.width=Math.max(32,t>>3),this.gc.height=Math.max(32,n>>3),this.gg=this.gc.getContext("2d"),this.w=t,this.h=n,this.ev=null,this.flash=0,this.vis=0,this.dirty=!0,this.blank()}blank(){this.g.fillStyle="#000",this.g.fillRect(0,0,this.w,this.h),this.gg.fillStyle="#000",this.gg.fillRect(0,0,this.gc.width,this.gc.height),this.dirty=!0,this.drawn=!1}strike(t,n,o={}){let a=[t[0]*this.w,t[1]*this.h],c=[n[0]*this.w,n[1]*this.h],s=[],r=Math.hypot(c[0]-a[0],c[1]-a[1]);ee(a,c,r*.36,9,o.width||1,!0,s);let u=[{t:0,k:1}],h=0,f=1+(yt()*3|0);for(let d=0;d<f;d++)h+=.06+yt()*.14,u.push({t:h,k:.5+yt()*.5});this.ev={segs:s,a,b:c,t:-(o.leader??.07),leader:o.leader??.07,strokes:u,dur:h+.5,near:!!o.near,k:o.intensity||1,scale:o.scale||1},this.render(0)}render(t){let n=this.ev,o=this.g,a=Math.max(.6,this.w/720)*n.scale;o.globalCompositeOperation="source-over",o.fillStyle="#000",o.fillRect(0,0,this.w,this.h),o.globalCompositeOperation="lighter",o.lineCap="round",o.lineJoin="round";let c=n.a[1]+(n.b[1]-n.a[1])*t+1,s=(h,f)=>{o.strokeStyle=f;for(let d of n.segs)Math.min(d.a[1],d.b[1])>c||(o.lineWidth=h*d.w*(d.main?1:.6),o.beginPath(),o.moveTo(d.a[0],d.a[1]),o.lineTo(d.b[0],d.b[1]),o.stroke())};s(40*a,"rgba(80,100,255,0.035)"),s(14*a,"rgba(140,160,255,0.07)"),s(5*a,"rgba(190,205,255,0.3)"),s(2.4*a,"rgba(235,240,255,0.85)"),s(1.3*a,"rgba(255,255,255,1)");let r=this.gg,u=this.gc.width/this.w;r.globalCompositeOperation="source-over",r.fillStyle="#000",r.fillRect(0,0,this.gc.width,this.gc.height),r.globalCompositeOperation="lighter",r.lineCap="round",r.strokeStyle="rgba(255,255,255,0.25)";for(let h of n.segs)!h.main&&yt()<.5||Math.min(h.a[1],h.b[1])>c||(r.lineWidth=7,r.beginPath(),r.moveTo(h.a[0]*u,h.a[1]*u),r.lineTo(h.b[0]*u,h.b[1]*u),r.stroke());this.dirty=!0,this.drawn=!0}update(t){let n=this.ev;if(!n){this.flash=0,this.vis=0,this.drawn&&this.blank();return}if(n.t+=t,n.t<0){this.render(Math.min(1,1+n.t/n.leader)),this.flash=.05*n.k,this.vis=.5;return}n.full||(n.full=!0,this.render(1));let o=0;for(let a of n.strokes)n.t>=a.t&&(o+=a.k*Math.exp(-(n.t-a.t)/.05));this.flash=Math.min(1.6,o)*n.k,this.vis=Math.min(1,o*1.6+Math.max(0,.4-n.t)*2.5),n.t>n.dur&&(this.ev=null,this.flash=0,this.vis=0,this.blank())}};var ne=class{constructor(){this.ctx=null}init(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let n=this.ctx=new t,o=n.sampleRate;this.master=n.createGain(),this.master.gain.value=.9;let a=n.createDynamicsCompressor();a.threshold.value=-14,a.ratio.value=4,this.master.connect(a),a.connect(n.destination);try{this.dest=n.createMediaStreamDestination(),a.connect(this.dest)}catch{}this.verb=n.createConvolver();let c=n.createBuffer(2,o*3,o);for(let p=0;p<2;p++){let v=c.getChannelData(p);for(let w=0;w<v.length;w++)v[w]=(Math.random()*2-1)*Math.pow(1-w/v.length,3.2)}this.verb.buffer=c,this.verbG=n.createGain(),this.verbG.gain.value=.55,this.verb.connect(this.verbG),this.verbG.connect(this.master),this.noise=n.createBuffer(1,o*3,o);{let p=this.noise.getChannelData(0);for(let v=0;v<p.length;v++)p[v]=Math.random()*2-1}this.brown=n.createBuffer(1,o*8,o);{let p=this.brown.getChannelData(0),v=0;for(let w=0;w<p.length;w++)v=(v+.02*(Math.random()*2-1))/1.02,p[w]=v*3.5}let s=n.createBuffer(2,o*4,o);for(let p=0;p<2;p++){let v=s.getChannelData(p),w=0;for(let M=0;M<v.length;M++)w+=(Math.random()*2-1-w)*.35,v[M]=w*.18;for(let M=0;M<5200;M++){let P=Math.random()*v.length|0,D=o*(.002+Math.random()*.01)|0,W=Math.pow(Math.random(),3)*.9,Y=.15+Math.random()*.7,st=0;for(let J=0;J<D&&P+J<v.length;J++)st+=Y,v[P+J]+=Math.sin(st)*W*Math.exp(-J/(D*.25))*(Math.random()*.6+.4)}}this.rainBuf=s,this.loops={};let r=(p,v,w)=>{let M=n.createBufferSource();M.buffer=v,M.loop=!0;let P=n.createGain();P.gain.value=0;let D=M;for(let W of w)D.connect(W),D=W;return D.connect(P),P.connect(this.master),M.start(),this.loops[p]={s:M,g:P,chain:w},this.loops[p]},u=(p,v,w=.7)=>{let M=n.createBiquadFilter();return M.type=p,M.frequency.value=v,M.Q.value=w,M};r("rain",s,[u("highpass",300),u("lowpass",9e3)]),r("rainLow",this.brown,[u("lowpass",500)]);let h=r("wind",this.noise,[u("bandpass",420,1.6)]);r("hiss",this.noise,[u("highpass",2500),u("lowpass",9e3)]);let f=n.createGain();f.gain.value=0,f.connect(this.master);for(let p=0;p<3;p++){let v=n.createOscillator();v.type="square",v.frequency.value=4300+p*370;let w=n.createGain();w.gain.value=0;let M=n.createOscillator();M.frequency.value=38+p*7;let P=n.createGain();P.gain.value=.5,M.connect(P),P.connect(w.gain);let D=u("bandpass",4600+p*300,4);v.connect(D),D.connect(w),w.connect(f),v.start(),M.start()}this.loops.cicada={g:f};let d=n.createOscillator();d.type="sawtooth",d.frequency.value=58;let y=n.createWaveShaper(),m=new Float32Array(1024);for(let p=0;p<1024;p++){let v=p/512-1;m[p]=Math.tanh(v*6)}y.curve=m;let T=u("bandpass",900,1.2),x=n.createGain();x.gain.value=0,d.connect(y),y.connect(T),T.connect(x),x.connect(this.master),d.start(),this.loops.buzz={g:x,o:d},this.windF=h.chain[0],this.t=0,this.amb={}}set(t,n,o=.6){let a=this.loops&&this.loops[t];a&&a.g.gain.setTargetAtTime(n,this.ctx.currentTime,o)}ambience(t,n){if(!this.ctx)return;this.t+=n;let o=Object.assign({rain:0,wind:0,dust:0,heat:0,snow:0,buzz:0},t);this.set("rain",.55*o.rain),this.set("rainLow",.35*o.rain*o.rain);let a=.65+.35*Math.sin(this.t*.7)*Math.sin(this.t*.23+1);this.set("wind",(.25*o.wind+.45*o.dust+.12*o.snow)*a,.3),this.set("hiss",.18*o.dust*a+.05*o.rain,.3),this.set("cicada",.045*o.heat,1.2),this.set("buzz",.1*o.buzz,.05),this.windF&&this.windF.frequency.setTargetAtTime(260+500*a+300*o.dust,this.ctx.currentTime,.4),o.buzz>0&&Math.random()<n*22*o.buzz&&this.crackle(.25*o.buzz,1)}burst(t,n,o,a,c,s,r="bandpass",u=0){let h=this.ctx,f=h.createBufferSource();f.buffer=this.noise;let d=h.createBiquadFilter();d.type=r,d.Q.value=c,d.frequency.setValueAtTime(o,t),d.frequency.exponentialRampToValueAtTime(Math.max(20,a),t+n);let y=h.createGain();if(y.gain.setValueAtTime(0,t),y.gain.linearRampToValueAtTime(s,t+.005),y.gain.exponentialRampToValueAtTime(5e-4,t+n),f.connect(d),d.connect(y),y.connect(this.master),u){let m=h.createGain();m.gain.value=u,y.connect(m),m.connect(this.verb)}f.start(t,Math.random()*2),f.stop(t+n+.05)}thunder(t=1500,n=!1){if(!this.ctx)return;let o=this.ctx,a=o.currentTime+Math.min(6,t/343),c=Math.min(1,900/(t+200));(n||t<600)&&(this.burst(a,.18,6e3,900,.5,.9*c+.2,"highpass",.6),this.burst(a+.01,.9,400,60,.8,1.2*c+.2,"lowpass",.8));let s=o.createBufferSource();s.buffer=this.brown;let r=o.createBiquadFilter();r.type="lowpass",r.Q.value=.5,r.frequency.setValueAtTime(n?900:380,a),r.frequency.exponentialRampToValueAtTime(90,a+5);let u=o.createGain();u.gain.setValueAtTime(0,a);let h=3.5+Math.random()*3,f=a;for(u.gain.linearRampToValueAtTime(.9*(.4+c),a+.08);f<a+h;)f+=.15+Math.random()*.45,u.gain.linearRampToValueAtTime((.15+Math.random()*.85)*(.5+c)*Math.max(0,1-(f-a)/h),f);u.gain.linearRampToValueAtTime(0,a+h+.4),s.connect(r),r.connect(u),u.connect(this.master);let d=o.createGain();d.gain.value=.9,u.connect(d),d.connect(this.verb),s.start(a,Math.random()*2),s.stop(a+h+.6)}crackle(t=1,n=6){if(!this.ctx)return;let o=this.ctx.currentTime;for(let a=0;a<n;a++)this.burst(o+Math.random()*.25,.02+Math.random()*.05,2500+Math.random()*4e3,1500,3,.25*t)}whoosh(t=!0){if(!this.ctx)return;let n=this.ctx.currentTime;this.burst(n,.7,t?250:2600,t?2800:220,1.2,.5,"bandpass",.5)}chime(){if(!this.ctx)return;let t=this.ctx,n=t.currentTime;[880,1320,1760,2640].forEach((o,a)=>{let c=t.createOscillator();c.type="sine",c.frequency.value=o;let s=t.createGain();s.gain.setValueAtTime(0,n+a*.05),s.gain.linearRampToValueAtTime(.12,n+a*.05+.01),s.gain.exponentialRampToValueAtTime(5e-4,n+a*.05+1.2),c.connect(s),s.connect(this.master);let r=t.createGain();r.gain.value=.5,s.connect(r),r.connect(this.verb),c.start(n+a*.05),c.stop(n+a*.05+1.3)})}tick(t=1500){if(!this.ctx)return;let n=this.ctx,o=n.currentTime,a=n.createOscillator();a.frequency.value=t;let c=n.createGain();c.gain.setValueAtTime(.12,o),c.gain.exponentialRampToValueAtTime(5e-4,o+.06),a.connect(c),c.connect(this.master),a.start(o),a.stop(o+.07)}iceCrack(){if(!this.ctx)return;let t=this.ctx.currentTime;this.burst(t,.35,5e3,800,2,.5,"bandpass",.7),this.crackle(.8,12)}};var Gt=[{id:"clear",ar:"\u0635\u0627\u0641\u064A",en:"Clear",icon:"\u2600\uFE0F"},{id:"rain",ar:"\u0645\u0637\u0631",en:"Rain",icon:"\u{1F327}\uFE0F"},{id:"storm",ar:"\u0631\u0639\u062F \u0648\u0628\u0631\u0642",en:"Storm",icon:"\u26C8\uFE0F"},{id:"snow",ar:"\u062B\u0644\u062C",en:"Snow",icon:"\u{1F328}\uFE0F"},{id:"ice",ar:"\u062C\u0644\u064A\u062F",en:"Ice",icon:"\u{1F9CA}"},{id:"fog",ar:"\u0636\u0628\u0627\u0628",en:"Fog",icon:"\u{1F32B}\uFE0F"},{id:"clouds",ar:"\u063A\u064A\u0648\u0645",en:"Clouds",icon:"\u2601\uFE0F"},{id:"dust",ar:"\u0639\u062C\u0627\u062C",en:"Dust storm",icon:"\u{1F32A}\uFE0F"},{id:"heat",ar:"\u062D\u0631 \u0648\u0633\u0631\u0627\u0628",en:"Heat",icon:"\u{1F525}"},{id:"cloak",ar:"\u0627\u062E\u062A\u0641\u0627\u0621",en:"Vanish",icon:"\u{1F47B}"},{id:"cars",ar:"\u0641\u0627\u062D\u0635 \u0627\u0644\u0633\u064A\u0627\u0631\u0627\u062A",en:"Car scan",icon:"\u{1F697}"}],so={wet:0,puddle:0,ripple:0,snowFall:0,snowVeg:0,ice:0,fog:0,dust:0,skyRep:0,heat:0,mirage:0,cShadow:0,flatten:0,cloud:0,cloudDark:0,shaft:0,dustSky:0,rain:0,dustP:0,diamond:0,drops:0,frost:0,cond:0,snowLens:0,expo:1,sat:1,contr:1,temp:0,tint:0,bloom:0,vig:.15,grain:.012,lift:0,handSnow:0,handFrost:0,fogR:.78,fogG:.8,fogB:.83,dustR:.68,dustG:.46,dustB:.25,shR:0,shG:0,shB:0,hiR:0,hiG:0,hiB:0,windX:.6,lightning:0,aRain:0,aWind:0,aDust:0,aHeat:0,aSnow:0},Oo={clear:{},cloak:{},cars:{vig:.25},rain:{wet:1,puddle:.7,ripple:1,rain:.75,drops:.55,cloud:.92,cloudDark:.45,skyRep:.95,fog:.14,expo:.8,sat:.8,contr:1.06,temp:-.25,flatten:.35,shB:.5,shG:.2,vig:.3,aRain:.8,aWind:.2,windX:.8},storm:{wet:1,puddle:.85,ripple:1,rain:1,drops:.85,cloud:1,cloudDark:.9,skyRep:1,shaft:.8,fog:.22,expo:.58,sat:.62,contr:1.16,temp:-.45,flatten:.45,shB:.7,shG:.25,vig:.45,lightning:1,aRain:1,aWind:.7,windX:2.2,bloom:.15},snow:{snowFall:.85,snowVeg:.8,wet:.25,cloud:.9,cloudDark:.12,skyRep:.9,fog:.3,fogR:.86,fogG:.89,fogB:.94,expo:1.06,sat:.62,contr:.9,temp:-.3,lift:.05,flatten:.45,shB:.55,shG:.25,snowLens:.25,handSnow:1,vig:.2,aSnow:.6,aWind:.25,windX:.5},ice:{ice:1,frost:.55,diamond:.7,cloud:.35,cloudDark:0,skyRep:.5,expo:1.05,sat:.7,contr:1.12,temp:-.9,bloom:.35,handFrost:1,shB:.6,hiB:.3,hiG:.15,vig:.25,aWind:.3,windX:.3},fog:{fog:1,fogR:.8,fogG:.82,fogB:.84,cond:.85,cloud:.7,cloudDark:.1,skyRep:.6,expo:1.08,sat:.55,contr:.82,temp:-.12,lift:.06,flatten:.6,vig:.25,aWind:.12,windX:.25},clouds:{cloud:.78,cloudDark:.3,skyRep:.95,cShadow:.8,expo:.92,sat:.9,contr:1.02,temp:-.08,flatten:.25,aWind:.35,windX:3.5},dust:{dust:1,dustP:1,dustSky:.9,cloud:0,skyRep:1,expo:.9,sat:.75,contr:.82,temp:.9,tint:.15,lift:.05,flatten:.5,hiR:.4,hiG:.2,vig:.35,aDust:1,aWind:.5,windX:9},heat:{heat:1,mirage:1,expo:1.07,sat:1.06,contr:1.08,temp:.32,bloom:.18,hiR:.2,hiG:.1,vig:.2,aHeat:1,windX:.3}},Uo={snowFall:.8,wet:.35,puddle:.15,cloud:.45,cloudDark:.45,skyRep:.5,fog:.3,dust:.25,drops:.4,frost:.5,cond:.35,expo:.7,sat:.7,contr:.7,temp:.6,ice:.6,rain:.8,lightning:3},ae=class{constructor(){this.p=Object.assign({},so),this.mode="clear",this.intensity=1,this.snowAcc=0,this.t=0}set(t){this.mode=t,this.t=0}target(){let t=Object.assign({},so,Oo[this.mode]||{}),n=this.intensity;for(let o of["rain","snowFall","fog","dust","dustP","drops","heat","cloud"])t[o]&&(t[o]=Math.min(1.4,t[o]*n));return t}update(t){this.t+=t;let n=this.target(),o=this.p;for(let c in n){let s=Uo[c]??.8;o[c]+=(n[c]-o[c])*Math.min(1,t*s*1.6)}let a=n.snowFall>.1;return this.snowAcc=a?Math.min(1,this.snowAcc+t*.055*(.5+o.snowFall)):Math.max(0,this.snowAcc-t*.09),o.snow=this.snowAcc,o}};var dt=Math.PI*2,se=class{constructor(t,n){this.c=document.createElement("canvas"),this.c.width=t,this.c.height=n,this.g=this.c.getContext("2d"),this.w=t,this.h=n,this.used=!1,this.parts=[],this.icons={}}resize(t,n){this.c.width=t,this.c.height=n,this.w=t,this.h=n}begin(){this.used&&this.g.clearRect(0,0,this.w,this.h),this.used=!1}get s(){return this.w/360}menu(t,n){let o=this.g,a=this.s;this.used=!0;let c=Math.min(1,t.anim);o.save(),o.globalAlpha=c;let s=o.createRadialGradient(t.cx,t.cy,0,t.cx,t.cy,t.R*1.3);s.addColorStop(0,"rgba(60,200,255,0.10)"),s.addColorStop(1,"rgba(60,200,255,0)"),o.fillStyle=s,o.beginPath(),o.arc(t.cx,t.cy,t.R*1.3,0,dt),o.fill(),o.strokeStyle="rgba(120,225,255,0.35)",o.lineWidth=1.2*a,o.setLineDash([4*a,6*a]),o.lineDashOffset=-n*20,o.beginPath(),o.arc(t.cx,t.cy,t.R,0,dt),o.stroke(),o.setLineDash([]);for(let r of t.items){let u=t.hover===r.id,h=t.active===r.id,f=r.r*(u?1.22:1)*(.6+.4*c);o.fillStyle=u?"rgba(20,60,90,0.82)":"rgba(8,22,36,0.68)",o.beginPath(),o.arc(r.x,r.y,f,0,dt),o.fill(),o.lineWidth=(h?2.6:1.6)*a,o.strokeStyle=h?"#ffe27a":u?"#ffffff":"rgba(130,225,255,0.95)",o.beginPath(),o.arc(r.x,r.y,f,0,dt),o.stroke(),o.strokeStyle=u?"rgba(255,255,255,0.35)":"rgba(130,225,255,0.25)",o.lineWidth=5*a,o.beginPath(),o.arc(r.x,r.y,f+3*a,0,dt),o.stroke(),o.font=`${Math.round(f*1.05)}px -apple-system, "Apple Color Emoji", sans-serif`,o.textAlign="center",o.textBaseline="middle",o.fillText(r.icon,r.x,r.y+f*.06),u&&t.dwell>0&&(o.strokeStyle="#7ff3ff",o.lineWidth=3.5*a,o.beginPath(),o.arc(r.x,r.y,f+7*a,-Math.PI/2,-Math.PI/2+dt*Math.min(1,t.dwell)),o.stroke()),u&&this.pill(r.ar+"  \xB7  "+r.en,r.x,r.y-f-18*a,13)}t.tip&&(o.fillStyle="#9ff6ff",o.beginPath(),o.arc(t.tip[0],t.tip[1],5*a,0,dt),o.fill(),o.strokeStyle="rgba(160,245,255,0.5)",o.lineWidth=2*a,o.beginPath(),o.arc(t.tip[0],t.tip[1],11*a+3*a*Math.sin(n*6),0,dt),o.stroke()),o.restore()}pill(t,n,o,a=14,c="#fff",s="rgba(0,0,0,0.55)"){let r=this.g,u=this.s;this.used=!0,r.font=`600 ${Math.round(a*u)}px -apple-system, "SF Arabic", "Geeza Pro", sans-serif`,r.textAlign="center",r.textBaseline="middle";let h=r.measureText(t).width+18*u,f=(a+12)*u;n=Math.max(h/2+4,Math.min(this.w-h/2-4,n)),r.fillStyle=s,this.rr(n-h/2,o-f/2,h,f,f/2),r.fill(),r.fillStyle=c,r.fillText(t,n,o+1)}rr(t,n,o,a,c){let s=this.g;s.beginPath(),s.moveTo(t+c,n),s.arcTo(t+o,n,t+o,n+a,c),s.arcTo(t+o,n+a,t,n+a,c),s.arcTo(t,n+a,t,n,c),s.arcTo(t,n,t+o,n,c),s.closePath()}arcs(t,n,o,a){let c=this.g,s=this.s;this.used=!0,c.save(),c.globalCompositeOperation="lighter",c.lineCap="round";for(let r=0;r<3;r++){let u=[t],h=9;for(let f=1;f<h;f++){let d=f/h,y=(Math.random()-.5)*26*s*o*Math.sin(d*Math.PI);u.push([t[0]+(n[0]-t[0])*d+y,t[1]+(n[1]-t[1])*d+(Math.random()-.5)*26*s*o*Math.sin(d*Math.PI)])}u.push(n);for(let[f,d]of[[9*s,"rgba(90,120,255,0.10)"],[3.5*s,"rgba(160,190,255,0.45)"],[1.3*s,"rgba(255,255,255,0.95)"]])c.strokeStyle=d,c.lineWidth=f,c.beginPath(),u.forEach((y,m)=>m?c.lineTo(y[0],y[1]):c.moveTo(y[0],y[1])),c.stroke()}for(let r of[t,n]){let u=c.createRadialGradient(r[0],r[1],0,r[0],r[1],26*s*(.6+o));u.addColorStop(0,"rgba(200,220,255,0.9)"),u.addColorStop(1,"rgba(80,110,255,0)"),c.fillStyle=u,c.beginPath(),c.arc(r[0],r[1],26*s*(.6+o),0,dt),c.fill()}c.restore()}spawn(t){this.parts.push(t),this.parts.length>400&&this.parts.shift()}particles(t){if(!this.parts.length)return;let n=this.g;this.used=!0,n.save(),n.globalCompositeOperation="lighter";for(let o of this.parts){o.life-=t,o.vy+=(o.g||0)*t,o.x+=o.vx*t,o.y+=o.vy*t;let a=Math.max(0,o.life/o.max);n.strokeStyle=n.fillStyle=`rgba(${o.c},${a*(o.a||1)})`,o.line?(n.lineWidth=o.r,n.beginPath(),n.moveTo(o.x,o.y),n.lineTo(o.x-o.vx*.03,o.y-o.vy*.03),n.stroke()):(n.beginPath(),n.arc(o.x,o.y,o.r,0,dt),n.fill())}n.restore(),this.parts=this.parts.filter(o=>o.life>0)}carBox(t,n,o,a,c){let s=this.g,r=this.s;this.used=!0;let[u,h,f,d]=t,y=Math.min(f,d)*.22;s.save(),s.lineWidth=2.2*r,s.strokeStyle=c?"#ffe27a":"#5ff0ff",s.shadowColor=s.strokeStyle,s.shadowBlur=0,s.beginPath(),s.moveTo(u,h+y),s.lineTo(u,h),s.lineTo(u+y,h),s.moveTo(u+f-y,h),s.lineTo(u+f,h),s.lineTo(u+f,h+y),s.moveTo(u+f,h+d-y),s.lineTo(u+f,h+d),s.lineTo(u+f-y,h+d),s.moveTo(u+y,h+d),s.lineTo(u,h+d),s.lineTo(u,h+d-y),s.stroke(),s.fillStyle="rgba(95,240,255,0.06)",s.fillRect(u,h,f,d);let m=h+d*((a*.7+n*.23)%1);s.fillStyle="rgba(95,240,255,0.18)",s.fillRect(u,m,f,1.5*r);let T=11*r;if(s.fillStyle=c?"#ffe27a":"#5ff0ff",s.beginPath(),s.arc(u,h,T,0,dt),s.fill(),s.fillStyle="#04121a",s.font=`800 ${Math.round(13*r)}px -apple-system, sans-serif`,s.textAlign="center",s.textBaseline="middle",s.fillText(String(n),u,h+1),o&&o.length){s.font=`700 ${Math.round(12.5*r)}px -apple-system, "SF Arabic", "Geeza Pro", sans-serif`;let x=Math.max(...o.map(P=>s.measureText(P).width))+16*r,p=17*r,v=o.length*p+8*r,w=u+f/2-x/2,M=h-v-6*r;M<this.h*.2&&(M=h+d+6*r),M+v>this.h*.86&&(M=Math.max(this.h*.2,h+10*r)),w=Math.max(4,Math.min(this.w-x-4,w)),s.fillStyle="rgba(4,18,28,0.72)",this.rr(w,M,x,v,8*r),s.fill(),s.strokeStyle="rgba(95,240,255,0.5)",s.lineWidth=1*r,this.rr(w,M,x,v,8*r),s.stroke(),s.textAlign="center",s.textBaseline="middle",o.forEach((P,D)=>{s.fillStyle=D?"rgba(220,245,255,0.9)":"#fff",D===0?s.font=`800 ${Math.round(13*r)}px -apple-system, "SF Arabic", "Geeza Pro", sans-serif`:s.font=`600 ${Math.round(11.5*r)}px -apple-system, "SF Arabic", "Geeza Pro", sans-serif`,s.fillText(P,w+x/2,M+4*r+p*(D+.5))})}s.restore()}slider(t,n){let o=this.g,a=this.s;this.used=!0;let c=this.w-26*a,s=this.h*.3,r=this.h*.7;o.fillStyle="rgba(0,0,0,0.45)",this.rr(c-7*a,s-10*a,14*a,r-s+20*a,7*a),o.fill();let u=r-(r-s)*Math.max(0,Math.min(1,t));o.fillStyle="#7ff3ff",this.rr(c-3*a,u,6*a,r-u,3*a),o.fill(),o.beginPath(),o.arc(c,u,7*a,0,dt),o.fillStyle="#fff",o.fill(),n&&this.pill(n,c-40*a,u,13)}};function be(e,t,n,o,a){let c=Gt.length,s=Math.min(n,o)*.3,r=21*a;return e=Math.max(s+r+6,Math.min(n-s-r-6,e)),t=Math.max(s+r+40*a,Math.min(o-s-r-70*a,t)),{cx:e,cy:t,R:s,items:Gt.map((u,h)=>{let f=-Math.PI/2+h*Math.PI*2/c;return{...u,x:e+Math.cos(f)*s,y:t+Math.sin(f)*s,r}})}}function io(e=256){let t=new Uint8Array(e*e*4),n=1234567;for(let o=0;o<t.length;o++)n=n*1103515245+12345>>>0,t[o]=n>>>24;return t}function ro(e=360,t=640){let n=document.createElement("canvas");n.width=e,n.height=t;let o=n.getContext("2d");o.fillStyle="#000",o.fillRect(0,0,e,t);let a=11,c=()=>(a=a*16807%2147483647)/2147483647;o.lineCap="round";let s=(f,d,y,m,T,x,p)=>{let v=f,w=d,M=y,P=(c()-.5)*.025,D=2.2,W=Math.max(3,m/D|0),Y=60*Math.PI/180;o.strokeStyle=`rgba(255,255,255,${p})`,o.lineWidth=T,o.beginPath(),o.moveTo(v,w);let st=[];for(let ot=0;ot<W;ot++)M+=P+(c()-.5)*.05,v+=Math.cos(M)*D,w+=Math.sin(M)*D,o.lineTo(v,w),st.push([v,w,M,ot/W]);if(o.stroke(),x>=2)return;let J=x?3:4;for(let ot=2;ot<st.length;ot+=J){let[Ot,Nt,ge,xe]=st[ot],Ut=m*(x?.45:.32)*(1-xe)*(.6+c()*.6);if(!(Ut<3))for(let R of[-1,1])c()<.85&&s(Ot,Nt,ge+R*(Y+(c()-.5)*.2),Ut,T*.7,x+1,p*.85)}},r=46;for(let f=0;f<r;f++){let d=f%4,y=c(),m,T,x;d===0?(m=y*e,T=0,x=Math.PI/2):d===1?(m=y*e,T=t,x=-Math.PI/2):d===2?(m=0,T=y*t,x=0):(m=e,T=y*t,x=Math.PI),s(m,T,x+(c()-.5)*1.4,50+c()*150,1.3+c()*.9,0,.5+c()*.4)}for(let f=0;f<14;f++)s(c()*e,c()*t,c()*6.28,25+c()*60,1,0,.35);let u=o.getImageData(0,0,e,t),h=u.data;for(let f=0;f<h.length;f+=4){let d=c(),y=d>.992?170:d*26;h[f]=Math.min(255,h[f]+y),h[f+1]=h[f],h[f+2]=h[f],h[f+3]=255}return o.putImageData(u,0,0),n}var de=new URLSearchParams(location.search),Ct=de.has("test"),Le=de.has("debug"),I=e=>document.getElementById(e),ut=I("c"),V=I("v"),ze=1.45,l,N={},vo,go,Te,E=720,C=1280,Me="environment",Mt=!1,ie=null,b={},k={},_=new ne,gt=new ae,$=new Jt("mp/hands/"),et,_t,A,K,Z,Q,Xt,qt,Re,Dt,Ee,xt,At,xo=!1,Ht=null,Ce=!1,co=0,me=!1,yo=null,Oe=0,wo=null,ct={W:192,H:352},G=null,Kt=null,uo=0;var jt=!1,Fe=!0,lo=0,re=0,Se=0,Pe=0,Bo=+(de.get("scale")||1),i={mode:"clear",menu:null,menuCool:0,pinchY0:null,charge:0,flashShake:0,scorch:0,scorchW:[0,0],boltW:[0,0],boltNear:0,iceR:0,iceSrc:[0,0],iceOn:!1,frostSrc:[.5,.2,0],nextBolt:4,ic:[0,0,0],icFlash:0,windOff:[0,0],cloak:0,cloakT:0,cloakOn:!1,temp:47,hint:"",hintT:0,tapCool:0,persOK:!1,cars:null};window.__st=i;function lt(e,t=2600){let n=I("toast");n.textContent=e,n.style.opacity=1,clearTimeout(lt.t),lt.t=setTimeout(()=>n.style.opacity=0,t)}function zt(e,t=4e3){let n=I("hint");n.textContent=e,n.style.opacity=e?1:0,clearTimeout(zt.t),e&&(zt.t=setTimeout(()=>n.style.opacity=0,t))}var Ue={clear:"\u0627\u0631\u0641\u0639 \u0625\u0635\u0628\u0639\u0643 \u0627\u0644\u0633\u0628\u0627\u0628\u0629 \u0642\u062F\u0627\u0645 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0644\u062A\u0637\u0644\u0639 \u0627\u0644\u0642\u0627\u0626\u0645\u0629",rain:"\u0642\u0631\u0635\u0629 \u0648\u0633\u062D\u0628 \u0644\u0641\u0648\u0642/\u062C\u0648\u0647 = \u0642\u0648\u0629 \u0627\u0644\u0645\u0637\u0631",storm:"\u0642\u0631\u0651\u0628 \u0627\u0644\u0625\u0628\u0647\u0627\u0645 \u0648\u0627\u0644\u0633\u0628\u0627\u0628\u0629 (\u0634\u062D\u0646) \u0648\u0641\u0643\u0651\u0647\u0645 = \u0635\u0627\u0639\u0642\u0629 \u0628\u0627\u0644\u0645\u0643\u0627\u0646",snow:"\u062E\u0644\u064A \u0625\u064A\u062F\u0643 \u062B\u0627\u0628\u062A\u0629 \u064A\u062A\u062C\u0645\u0639 \u0639\u0644\u064A\u0647\u0627 \u0627\u0644\u062B\u0644\u062C\u060C \u062D\u0631\u0643\u0647\u0627 \u062A\u0637\u064A\u0651\u0631\u0647",ice:"\u0627\u0642\u0628\u0636 \u0625\u064A\u062F\u0643 = \u064A\u062A\u062C\u0645\u062F \u0627\u0644\u0634\u0627\u0631\u0639 \u0645\u0646 \u0625\u064A\u062F\u0643\u060C \u0627\u0641\u062A\u062D\u0647\u0627 = \u064A\u0630\u0648\u0628",fog:"\u0627\u0645\u0633\u062D \u0627\u0644\u0636\u0628\u0627\u0628 \u0639\u0646 \u0627\u0644\u0639\u062F\u0633\u0629 \u0628\u0625\u064A\u062F\u0643 \u0623\u0648 \u0628\u0625\u0635\u0628\u0639\u0643 \u0639\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629",clouds:"\u062D\u0631\u0651\u0643 \u0625\u064A\u062F\u0643 \u064A\u0645\u064A\u0646 \u0648\u064A\u0633\u0627\u0631 = \u0633\u0631\u0639\u0629 \u0627\u0644\u063A\u064A\u0648\u0645",dust:"\u0644\u0648\u0651\u062D \u0628\u0625\u064A\u062F\u0643 = \u0639\u0635\u0641\u0629 \u062A\u0631\u0627\u0628",heat:"\u0642\u0631\u0635\u0629 \u0648\u0633\u062D\u0628 \u0644\u0641\u0648\u0642 = \u062A\u0631\u062A\u0641\u0639 \u0627\u0644\u062D\u0631\u0627\u0631\u0629",cloak:"\u0627\u0642\u0628\u0636 \u0625\u064A\u062F\u0643 = \u062A\u062E\u062A\u0641\u064A\u060C \u0627\u0641\u062A\u062D \u0643\u0641\u0643 = \u062A\u0631\u062C\u0639 (\u0623\u0648 \u0627\u0636\u063A\u0637 \u0627\u0644\u0634\u0627\u0634\u0629)",cars:"\u0648\u062C\u0651\u0647 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0639\u0644\u0649 \u0627\u0644\u0633\u064A\u0627\u0631\u0627\u062A"};function Go(){let e=I("bar");e.innerHTML="";for(let t of Gt){let n=document.createElement("button");n.innerHTML=`<span>${t.icon}</span>${t.ar}`,n.dataset.id=t.id,n.onclick=()=>pe(t.id,!0),e.appendChild(n)}}function bo(){I("bar").querySelectorAll("button").forEach(e=>e.classList.toggle("on",e.dataset.id===i.mode))}function pe(e,t){if(e===i.mode)return;let n=i.mode;i.mode=e,gt.set(["cloak","cars"].includes(e)?"clear":e),["cloak","cars"].includes(e)&&(gt.mode=e),_.whoosh(!0),bo(),zt(Ue[e]||"",5e3),e==="ice"&&(i.iceSrc=[0,0],i.iceR=0,i.iceOn=!0,i.frostSrc=[.5,.5,0],i.fistFrost=!1,_.iceCrack()),e==="storm"&&(i.nextBolt=1.5),e==="fog"&&Z&&(Z.fillStyle="#000",Z.fillRect(0,0,K.width,K.height)),e==="cloak"&&Zo(),e==="cars"&&Yo(),n==="cloak"&&(i.cloakOn=!1);let o=Gt.find(a=>a.id===e);lt(o.icon+" "+o.ar)}window.__mode=e=>pe(e);async function So(e){ie&&ie.getTracks().forEach(o=>o.stop());let t=Ct?!0:innerHeight>=innerWidth,n={audio:!1,video:{facingMode:{ideal:e},width:{ideal:Ct&&t?720:1280},height:{ideal:Ct&&t?1280:720}}};ie=await navigator.mediaDevices.getUserMedia(n),V.srcObject=ie,V.muted=!0,V.setAttribute("playsinline",""),await V.play(),await new Promise(o=>{V.videoWidth?o():V.onloadedmetadata=()=>o()}),Me=e,Mt=e==="user",$.mirror=Mt,_o()}function _o(){let e=V.videoWidth||720,t=V.videoHeight||1280,n=Math.min(1,1280*Bo/Math.max(e,t));E=Math.round(e*n/2)*2,C=Math.round(t*n/2)*2,ut.width=E,ut.height=C,$.W=E,$.H=C,ko(),Io()}function ko(){let e=innerWidth,t=innerHeight,n=E/C,o=e,a=e/n;a<t&&(a=t,o=t*n),Object.assign(ut.style,{width:o+"px",height:a+"px",left:(e-o)/2+"px",top:(t-a)/2+"px"})}addEventListener("resize",()=>{l&&ko()});function ve(e){let t=ut.getBoundingClientRect();return[(e.clientX-t.left)/t.width*E,(e.clientY-t.top)/t.height*C]}function Ho(){l=Ge(ut),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!0),vo=_e(l);let e=n=>{let o=l.createVertexArray();l.bindVertexArray(o);let a=l.createBuffer();return l.bindBuffer(l.ARRAY_BUFFER,a),l.bufferData(l.ARRAY_BUFFER,new Float32Array(n),l.STATIC_DRAW),l.enableVertexAttribArray(0),l.vertexAttribPointer(0,2,l.FLOAT,!1,0,0),l.bindVertexArray(null),o};go=e([-1,0,1,0,-1,1,1,0,1,1,-1,1]),Te=e([-1,-1,1,-1,-1,1,1,-1,1,1,-1,1]),N.cam=ft(l,null,Ie,"cam"),N.copy=ft(l,null,He,"copy"),N.blur=ft(l,null,Ne,"blur"),N.sky=ft(l,null,Ve,"sky"),N.scene=ft(l,null,We,"scene"),N.final=ft(l,null,Je,"final"),N.streak=ft(l,qe,Ke,"streak"),N.flake=ft(l,Xe,je,"flake"),N.splash=ft(l,Ze,Ye,"splash"),N.plate=ft(l,null,$e,"plate"),N.fill=ft(l,null,Qe,"fill"),b.noise=tt(l,256,256,{data:io(256),repeat:!0}),b.video=tt(l,4,4),b.sky=tt(l,ct.W,ct.H,{fmt:"r8"}),b.gnd=tt(l,72,128,{fmt:"r8"}),b.contact=tt(l,72,1,{fmt:"r32f",nearest:!0,data:new Float32Array(72).fill(1e4)});let t=ro(360,640);b.frost=tt(l,360,640),l.bindTexture(l.TEXTURE_2D,b.frost),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,t),b.person=tt(l,4,4)}function Io(){for(let a in k)l.deleteFramebuffer(k[a].f),l.deleteTexture(k[a].t);k={};let e=[E>>1,C>>1],t=[Math.max(8,E>>2),Math.max(8,C>>2)];k.cam=at(l,E,C),k.half=at(l,...e),k.q1=at(l,...t),k.q2=at(l,...t),k.sky=at(l,...e),k.scene=at(l,E,C),k.sh=at(l,...e),k.s1=at(l,...t),k.s2=at(l,...t),k.plateA=at(l,E,C),k.plateB=at(l,E,C),k.f1=at(l,...t),k.f2=at(l,...t);for(let a of["plateA","plateB"])l.bindFramebuffer(l.FRAMEBUFFER,k[a].f),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT);let n=Math.round(E/4),o=Math.round(C/4);Q=Q||document.createElement("canvas"),Q.width=n,Q.height=o,Xt=Q.getContext("2d"),Xt.fillStyle="#000",Xt.fillRect(0,0,n,o),b.hand&&l.deleteTexture(b.hand),b.hand=tt(l,n,o),vt(b.hand,Q),K=K||document.createElement("canvas"),K.width=90,K.height=Math.round(90*C/E),Z=K.getContext("2d"),Z.fillStyle="#fff",Z.fillRect(0,0,K.width,K.height),b.cond&&l.deleteTexture(b.cond),b.cond=tt(l,K.width,K.height),vt(b.cond,K),_t=new te(Math.round(E/3),Math.round(C/3)),b.drops&&l.deleteTexture(b.drops),b.drops=tt(l,_t.w,_t.h),vt(b.drops,_t.c),et=new oe(E,C),b.bolt&&l.deleteTexture(b.bolt),b.bolt=tt(l,et.w,et.h),b.boltG&&l.deleteTexture(b.boltG),b.boltG=tt(l,et.gc.width,et.gc.height),vt(b.bolt,et.c),vt(b.boltG,et.gc),A=new se(E>>1<<0,C),A.resize(Math.round(E*.75),Math.round(C*.75)),b.over&&l.deleteTexture(b.over),b.over=tt(l,A.w,A.h),qt=qt||document.createElement("canvas"),qt.width=72,qt.height=128,Re=qt.getContext("2d",{willReadFrequently:!0}),Dt=Dt||document.createElement("canvas"),Dt.width=ct.W,Dt.height=ct.H,Ee=Dt.getContext("2d",{willReadFrequently:!0}),xt=xt||document.createElement("canvas"),xt.width=256,xt.height=Math.round(256*C/E),At=xt.getContext("2d")}function vt(e,t,n=!1){l.bindTexture(l.TEXTURE_2D,e),n&&l.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,t),n&&l.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1)}function To(e,t,n,o){l.bindTexture(l.TEXTURE_2D,e),l.pixelStorei(l.UNPACK_ALIGNMENT,1),l.texImage2D(l.TEXTURE_2D,0,l.R8,t,n,0,l.RED,l.UNSIGNED_BYTE,o),l.pixelStorei(l.UNPACK_ALIGNMENT,4),e.w=t,e.h=n}var Tt=null;function mt(e){return Tt=e,l.useProgram(e.p),e}function g(e,t){let n=Tt.u[e];n&&l.uniform1f(n,t)}function kt(e,t,n){let o=Tt.u[e];o&&l.uniform2f(o,t,n)}function O(e,t){let n=Tt.u[e];n&&l.uniform3f(n,t[0],t[1],t[2])}function No(e,t,n,o,a){let c=Tt.u[e];c&&l.uniform4f(c,t,n,o,a)}var le=0;function z(e,t){let n=Tt.u[e];n&&(le++,ye(l,le,t),l.uniform1i(n,le))}function pt(e,t,n){le=0,ye(l,0,b.noise);let o=Tt.u.uNoise;o&&l.uniform1i(o,0),kt("uRes",e,t),g("uTime",n%3600),O("uEast",F.east),O("uNorth",F.north),O("uUp",F.up);let a=Qt(E,C);kt("uTanHalf",a[0],a[1]);let c=$t();Tt.u.uScr&&l.uniformMatrix2fv(Tt.u.uScr,!1,c),g("uCamH",ze),g("uFront",Mt?1:0)}function St(e){e?(l.bindFramebuffer(l.FRAMEBUFFER,e.f),l.viewport(0,0,e.w,e.h)):(l.bindFramebuffer(l.FRAMEBUFFER,null),l.viewport(0,0,E,C)),l.bindVertexArray(vo),l.drawArrays(l.TRIANGLES,0,3)}function ce(e,t,n){mt(N.copy),pt(t.w,t.h,n),z("uSrc",e.t||e),St(t)}function ue(e,t,n,o=1){mt(N.blur),pt(e.w,e.h,n),z("uSrc",e.t),kt("uDir",o,0),St(t),mt(N.blur),pt(e.w,e.h,n),z("uSrc",t.t),kt("uDir",0,o),St(e)}function Vo(){try{Ht=new Worker("js/skyworker.js"),Ht.onmessage=e=>{let t=e.data;if(t.type==="ready"&&(ct={W:t.W,H:t.H},Dt.width=t.W,Dt.height=t.H,xo=!0),t.type==="error"&&(console.warn("sky",t.msg),Ht=null),t.type==="mask"){Ce=!1,Oe=t.ms;let n=new Uint8Array(t.mask);To(b.sky,ct.W,ct.H,n),wo={data:n,w:ct.W,h:ct.H},yo=Ae[t.id],delete Ae[t.id],me=!0,qo=t.buf}},Ht.postMessage({type:"init",base:location.href.replace(/[^/]*$/,"")+"models/"})}catch(e){console.warn(e)}}var Ae={},Wo=0,qo=null;function It(){return{east:F.east.slice(),north:F.north.slice(),up:F.up.slice()}}function Mo(e,t,n){e.save(),Mt&&(e.translate(t,0),e.scale(-1,1)),e.drawImage(V,0,0,t,n),e.restore()}function Ko(e){if(!Ht||!xo||Ce||e-co<.22||!V.videoWidth||!(!["clear","cars","cloak","heat"].includes(i.mode)||Le))return;co=e,Ce=!0,Mo(Ee,ct.W,ct.H);let n=Ee.getImageData(0,0,ct.W,ct.H),o=++Wo;Ae[o]=It(),Ht.postMessage({type:"run",buf:n.data.buffer,id:o},[n.data.buffer])}var ho=new Uint8Array(9216);function Xo(e){if(e-uo<.12||!V.videoWidth)return;uo=e,Mo(Re,72,128);let t=Re.getImageData(0,0,72,128).data,n=null;if(jt){let s=Xt.getImageData(0,0,Q.width,Q.height).data;for(let r=0;r<128;r++)for(let u=0;u<72;u++){let h=Math.min(Q.width-1,(u+.5)/72*Q.width|0),f=Math.min(Q.height-1,(r+.5)/128*Q.height|0);ho[r*72+u]=s[4*(f*Q.width+h)]}n=ho}let o=It();G=ao(t,72,128,{up:o.up,scr:$t(),tan:Qt(E,C),camH:ze,front:Mt},me?wo:null,n,G),Kt=o;let a=G.mask,c=new Uint8Array(a.length);for(let s=0;s<128;s++)for(let r=0;r<72;r++){let u=0,h=0;for(let f=-1;f<=1;f++)for(let d=-1;d<=1;d++){let y=s+f,m=r+d;y>=0&&y<128&&m>=0&&m<72&&(u+=a[y*72+m],h++)}c[s*72+r]=u/h}To(b.gnd,72,128,c),l.bindTexture(l.TEXTURE_2D,b.contact),l.texImage2D(l.TEXTURE_2D,0,l.R32F,72,1,0,l.RED,l.FLOAT,G.contact)}var Lt=null,he=!1,fo=0;function jo(e){return new Promise((t,n)=>{let o=document.createElement("script");o.src=e,o.onload=t,o.onerror=()=>n(new Error("load "+e)),document.head.appendChild(o)})}async function Zo(){if(!(Lt||Ct))try{zt("\u0623\u062D\u0645\u0651\u0644 \u0643\u0627\u0634\u0641 \u0627\u0644\u062C\u0633\u0645\u2026",3e3),await jo("mp/selfie/selfie_segmentation.js"),Lt=new window.SelfieSegmentation({locateFile:e=>"mp/selfie/"+e}),Lt.setOptions({modelSelection:0,selfieMode:!1}),Lt.onResults(e=>{he=!1;let t=e.segmentationMask;t&&(At.save(),At.clearRect(0,0,xt.width,xt.height),Mt&&(At.translate(xt.width,0),At.scale(-1,1)),At.drawImage(t,0,0,xt.width,xt.height),At.restore(),vt(b.person,xt),i.persOK=!0)}),await Lt.initialize(),zt(Ue.cloak,5e3)}catch(e){console.warn(e),lt("\u0645\u0627 \u0627\u0634\u062A\u063A\u0644 \u0643\u0627\u0634\u0641 \u0627\u0644\u062C\u0633\u0645\u060C \u064A\u0634\u062A\u063A\u0644 \u0628\u0633 \u0639\u0644\u0649 \u0627\u0644\u0625\u064A\u062F")}}async function Yo(){if(!i.cars)try{let e=await import("./cars-6ZPR76CA.js");i.cars=new e.CarScanner({base:"models/",ortBase:"ort/",onStatus:t=>zt(t,4e3),sound:_}),i.cars.load()}catch(e){console.warn(e),lt("\u0645\u0627 \u0627\u0634\u062A\u063A\u0644 \u0641\u0627\u062D\u0635 \u0627\u0644\u0633\u064A\u0627\u0631\u0627\u062A: "+e.message)}}function $o(e){return[e[0]/E,1-e[1]/C]}function Ro(e){let t=Qt(E,C),n=$t(),o=(e[0]*2-1)*t[0],a=(e[1]*2-1)*t[1],c=[n[0]*o+n[2]*a,n[1]*o+n[3]*a,Mt?1:-1],s=Math.hypot(...c);return c.map(r=>r/s)}function fe(e){let t=Ro(e),n=t[0]*F.up[0]+t[1]*F.up[1]+t[2]*F.up[2];if(n>-.01)return null;let o=ze/-n,a=t.map(c=>c*o);return[a[0]*F.east[0]+a[1]*F.east[1]+a[2]*F.east[2],a[0]*F.north[0]+a[1]*F.north[1]+a[2]*F.north[2]]}function De(e,t){let n=[e[0]/E,e[1]/C],o=[Math.min(.95,Math.max(.05,n[0]+(Math.random()-.5)*.5)),-.02];et.strike(o,n,{near:t,intensity:t?1.3:.8,leader:t?.06:.1,scale:t?1.3:.8}),i.boltNear=t?1:0;let a=fe([n[0],1-n[1]]);if(t){i.flashShake=.5,_.thunder(120+Math.random()*120,!0),a&&(i.boltW=a,i.scorchW=a,i.scorch=1);for(let c=0;c<40;c++){let s=Math.random()*Math.PI*2,r=80+Math.random()*380;A.spawn({x:e[0]*A.w/E,y:e[1]*A.h/C,vx:Math.cos(s)*r,vy:Math.sin(s)*r-120,g:700,life:.2+Math.random()*.4,max:.6,r:1.4,c:"225,235,255",line:!0})}}else _.thunder(900+Math.random()*1600,!1)}function Qo(e,t,n){let o=gt.p,a=i.mode,c=["rain","snow","fog","dust","clouds","heat"];if(e.present&&e.pinch&&c.includes(a)&&!i.menu){i.pinchY0===null&&(i.pinchY0=e.pinchPt[1],i.pinchV0=a==="heat"?i.temp:gt.intensity);let u=(i.pinchY0-e.pinchPt[1])/C;a==="heat"?i.temp=Math.max(35,Math.min(60,i.pinchV0+u*40)):gt.intensity=Math.max(.25,Math.min(1.5,i.pinchV0+u*2.2)),i.showSlider=1}else i.pinchY0=null;if(a==="storm"){if(e.present&&e.pinch&&!i.menu?i.charge=Math.min(1,i.charge+t*1.6):(i.charge>.3&&e.present&&De(e.pinchPt,!0),i.charge=Math.max(0,i.charge-t*4)),i.nextBolt-=t,i.nextBolt<0)if(i.nextBolt=4+Math.random()*8,Math.random()<.55)i.icFlash=1,i.ic=[(Math.random()-.5)*3,(Math.random()-.5)*3+1,1],_.thunder(1500+Math.random()*2e3,!1);else{let u=Jo(Math.random());De([E*(.1+.8*Math.random()),C*Math.max(.15,u)],!1)}}else i.charge=Math.max(0,i.charge-t*4);if(a==="ice"){if(e.present&&e.fist&&n-e.fistT>.25){if(!i.fistIce){i.fistIce=!0;let u=$o(e.palm),h=fe([u[0],Math.min(u[1],.25)])||[0,2];i.iceSrc=h,i.iceR=0,i.iceOn=!0,i.frostSrc=[u[0],u[1],0],i.fistFrost=!0,_.iceCrack()}}else i.fistIce=!1;e.present&&e.open&&n-e.openT>.4&&i.iceOn&&i.iceR>6&&(i.iceOn=!1,_.whoosh(!1)),i.iceOn?(i.iceR=Math.min(260,i.iceR+t*(4+i.iceR*.6)),i.fistFrost&&(i.frostSrc[2]=Math.min(1,i.frostSrc[2]+t*.45)),Math.random()<t*3&&i.iceR<120&&_.crackle(.5,3)):(i.iceR=Math.max(0,i.iceR-t*40),i.frostSrc[2]=Math.max(0,i.frostSrc[2]-t*.5))}a==="fog"&&Z&&(Z.fillStyle=`rgba(255,255,255,${Math.min(1,t*.06)})`,Z.fillRect(0,0,K.width,K.height),jt&&(Z.globalCompositeOperation="destination-out",Z.drawImage(Q,0,0,K.width,K.height),Z.globalCompositeOperation="source-over",Z.fillStyle="rgba(0,0,0,0)"),Be(null),vt(b.cond,K));let s=e.present?e.vx/E:0,r=o.windX+(["clouds","dust","snow","rain"].includes(a)?s*(a==="clouds"?6:3):0);if(i.wind=(i.wind??r)+(r-(i.wind??r))*Math.min(1,t*2),i.windOff[0]+=i.wind*t*.12,i.windOff[1]+=i.wind*t*.05,a==="cloak"&&(e.present&&e.fist&&n-e.fistT>.35&&!i.cloakOn&&(i.cloakOn=!0,_.whoosh(!0),_.chime()),e.present&&e.open&&n-e.openT>.35&&i.cloakOn&&i.cloak>.9&&(i.cloakOn=!1,_.whoosh(!1))),i.cloak+=((a==="cloak"&&i.cloakOn?1:0)-i.cloak)*Math.min(1,t*2.2),(a==="rain"||a==="storm")&&e.present&&Math.random()<t*14*o.rain){let u=$.lm,h=[4,8,12,16,20,6,10,14,18][Math.random()*9|0],f=A.w/E,d=A.h/C;for(let y=0;y<4;y++)A.spawn({x:u[h][0]*f,y:u[h][1]*d-3,vx:(Math.random()-.5)*160,vy:-60-Math.random()*140,g:900,life:.25+Math.random()*.2,max:.45,r:1.3,c:"220,235,255",a:.8})}if(a==="dust"&&e.present&&Math.abs(e.vx)>E*.8)for(let u=0;u<3;u++)A.spawn({x:e.palm[0]*A.w/E+(Math.random()-.5)*60,y:e.palm[1]*A.h/C+(Math.random()-.5)*60,vx:e.vx*.4*A.w/E,vy:(Math.random()-.5)*60,life:.8,max:.8,r:2.2,c:"200,150,90",a:.35})}function Jo(e){for(let t=0;t<=40;t++){let n=1-t/40,o=Ro([e,n]);if(o[0]*F.up[0]+o[1]*F.up[1]+o[2]*F.up[2]<0)return t/40}return 1}function Be(e){if(!e)return;let t=e[0]/E*K.width,n=e[1]/C*K.height;Z.globalCompositeOperation="destination-out",Z.beginPath(),Z.arc(t,n,K.width*.07,0,7),Z.fill(),Z.globalCompositeOperation="source-over"}function tn(e,t,n){let o=A.w/360,a=A.w/E,c=A.h/C;if(!i.menu){if(i.menuCool-=t,e.present&&e.point&&n-e.pointT>.55&&i.menuCool<=0&&i.charge<.1){let h=be(e.tip[0]*a,e.tip[1]*c,A.w,A.h,o);i.menu={...h,anim:0,hover:null,dwell:0,t0:n,lost:0,active:i.mode},_.tick(1200),_.whoosh(!0)}return}let s=i.menu;if(s.anim=Math.min(1,s.anim+t*4),s.tip=e.present?[e.tip[0]*a,e.tip[1]*c]:null,e.present)s.lost=0;else{s.lost+=t,s.lost>1&&(i.menu=null,i.menuCool=.5);return}let r=null;for(let h of s.items)Math.hypot(s.tip[0]-h.x,s.tip[1]-h.y)<h.r*1.45&&(r=h.id);if(r!==s.hover&&(s.hover=r,s.dwell=0,r&&_.tick(1700)),r&&(s.dwell+=t/.65),r&&(s.dwell>=1||e.pinch&&n-e.pinchT<.15)){pe(r),_.tick(2200),i.menu=null,i.menuCool=1.2;return}(e.fist&&n-e.fistT>.3||n-s.t0>10)&&(i.menu=null,i.menuCool=.8)}function en(){let e=A.w/360;i.menu={...be(A.w/2,A.h*.45,A.w,A.h,e),anim:0,hover:null,dwell:0,t0:performance.now()/1e3,lost:-99,active:i.mode,touch:!0}}function on(e){let t=i.menu;if(!t)return!1;let n=e[0]*A.w/E,o=e[1]*A.h/C;for(let a of t.items)if(Math.hypot(n-a.x,o-a.y)<a.r*1.5)return pe(a.id),i.menu=null,i.menuCool=1,!0;return i.menu=null,!0}var nn=0;function Eo(){Fe=!0,nn++,V.requestVideoFrameCallback&&V.requestVideoFrameCallback(Eo)}var mo=0;function Co(e){requestAnimationFrame(Co);let t=e/1e3,n=Math.min(.05,Math.max(.001,t-(lo||t)));if(lo=t,re+=n,Se++,re>1&&(Pe=Se/re,re=0,Se=0,Le&&(I("dbg").textContent=`${Pe.toFixed(0)} fps  sky ${Oe.toFixed(0)}ms  ${E}x${C}  hand ${$.lm?"yes":"no"}  gnd ${G&&G.ok?"ok":"-"}`)),!V.videoWidth)return;no(),(Fe||!V.requestVideoFrameCallback)&&(Fe=!1,l.bindTexture(l.TEXTURE_2D,b.video),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,V),t-mo>(Ct?0:.045)&&(mo=t,$.send(V)),Lt&&i.mode==="cloak"&&!he&&t-fo>.07&&(fo=t,he=!0,Lt.send({image:V}).catch(()=>he=!1))),Ko(t),Xo(t);let o=$.gestures(t),a=$.drawMask(Xt,Q.width,Q.height);(a||jt)&&vt(b.hand,Q),jt=a,i.mode==="cars"&&i.cars&&i.cars.tick(V,t,E,C,Mt),A.begin(),Qo(o,n,t),tn(o,n,t);let c=gt.update(n);et.update(n),et.dirty&&(vt(b.bolt,et.c),vt(b.boltG,et.gc),et.dirty=!1),i.icFlash=Math.max(0,i.icFlash-n*6);let s=i.icFlash>0?i.icFlash*(.6+.4*Math.random()):0,r=et.flash+s;i.flashShake=Math.max(0,i.flashShake-n),i.scorch=Math.max(0,i.scorch-n*.08);let u=[-F.up[0],F.up[1]];_t.update(n,c.drops*(i.mode==="rain"||i.mode==="storm"?1:0),u)&&vt(b.drops,_t.c),i.menu&&A.menu(i.menu,t),i.mode==="storm"&&i.charge>0&&o.present&&A.arcs([$.lm[4][0]*A.w/E,$.lm[4][1]*A.h/C],[$.lm[8][0]*A.w/E,$.lm[8][1]*A.h/C],i.charge,t),A.particles(n),i.showSlider>0&&(i.showSlider-=n*.7,A.slider(i.mode==="heat"?(i.temp-35)/25:(gt.intensity-.25)/1.25,i.mode==="heat"?Math.round(i.temp)+"\xB0":Math.round(gt.intensity*100)+"%")),i.mode==="heat"&&A.pill("\u{1F321}\uFE0F "+Math.round(i.temp)+"\xB0C",A.w*.5,A.h*.1,15,"#fff","rgba(120,40,0,0.45)"),i.mode==="cars"&&i.cars&&i.cars.draw(A,t),A.used&&vt(b.over,A.c,!0),_.ambience({rain:c.aRain*Math.min(1.3,c.rain+.2),wind:c.aWind*(1+Math.abs(i.wind||0)*.1),dust:c.aDust,heat:c.aHeat*(i.temp-30)/20,snow:c.aSnow,buzz:i.mode==="storm"?i.charge:0},n),an(c,t,n,r),i.wantShot&&(i.wantShot=!1,ut.toBlob(h=>Fo(h,"weather-lens.png"),"image/png"))}function an(e,t,n,o){mt(N.cam),pt(E,C,t),z("uSrc",b.video),g("uMirror",Mt?1:0),St(k.cam),ce(k.cam,k.half,t),ce(k.half,k.q1,t),ue(k.q1,k.q2,t,1.5);let a=e.cloud>.01||e.dustSky>.01||e.skyRep>.01;if(a&&(mt(N.sky),pt(k.sky.w,k.sky.h,t),g("uCloud",e.cloud),g("uCloudDark",e.cloudDark),g("uShaft",e.shaft),kt("uWindOff",i.windOff[0],i.windOff[1]),O("uSkyCol",G?G.skyCol:[.7,.75,.82]),g("uSkyL",G?Math.max(.25,Math.min(1,po(G.skyCol))):.7),O("uHorCol",G?G.horCol:[.6,.6,.62]),g("uFlash",o),z("uBoltGlow",b.boltG),O("uIC",[i.ic[0],i.ic[1],i.icFlash>0?1:0]),g("uDustSky",e.dustSky),O("uDustCol",[e.dustR,e.dustG,e.dustB]),St(k.sky)),i.mode==="cloak"||i.cloak>.01){mt(N.plate),pt(E,C,t),z("uCam",k.cam.t),z("uPrev",k.plateA.t),z("uPerson",b.person),z("uHand",b.hand),g("uPersonOK",i.persOK?1:0),g("uRate",.12);let x=i.plateSnap||It();O("uPE",x.east),O("uPN",x.north),O("uPU",x.up),St(k.plateB);let p=k.plateA;k.plateA=k.plateB,k.plateB=p,i.plateSnap=It(),mt(N.fill),pt(k.f1.w,k.f1.h,t),z("uCam",k.q1.t),z("uPerson",b.person),z("uHand",b.hand),g("uPersonOK",i.persOK?1:0),St(k.f1),ue(k.f1,k.f2,t,3),ue(k.f1,k.f2,t,5)}mt(N.scene),pt(E,C,t),z("uCam",k.cam.t),z("uQ",k.q1.t),z("uSkyMask",b.sky),z("uGround",b.gnd),z("uContact",b.contact),z("uHand",b.hand),z("uSky",k.sky.t),z("uBolt",b.bolt),z("uPerson",b.person),z("uPlate",k.plateA.t),z("uFill",k.f1.t);let s=yo||It(),r=Kt||It();O("uSkyE",s.east),O("uSkyN",s.north),O("uSkyU",s.up),O("uGndE",r.east),O("uGndN",r.north),O("uGndU",r.up),g("uSkyOK",me&&a?1:0),g("uGndOK",G&&G.ok?1:0),g("uPersonOK",i.persOK?1:0),O("uSkyCol",G?G.skyCol:[.7,.75,.82]),g("uSkyL",G?Math.max(.25,Math.min(1,po(G.skyCol))):.7),O("uGndCol",G?G.gcol:[.4,.4,.4]),g("uWet",e.wet),g("uPuddle",e.puddle),g("uRipple",e.ripple*Math.min(1,e.rain*1.3)),g("uSnow",e.snow),g("uSnowVeg",e.snowVeg*e.snow),g("uIce",e.ice),g("uFog",e.fog),g("uDust",e.dust),g("uSkyRep",e.skyRep),g("uHeat",e.heat*(i.temp-30)/18),g("uMirage",e.mirage*Math.min(1,(i.temp-32)/14)),g("uCShadow",e.cShadow),g("uFlatten",e.flatten),O("uFogCol",[e.fogR,e.fogG,e.fogB]),O("uDustCol",[e.dustR,e.dustG,e.dustB]),g("uDustFront",i.mode==="dust"?Math.max(0,260*(1-Math.min(1,gt.t/6))):0),No("uIceSrc",i.iceSrc[0],i.iceSrc[1],i.iceR,i.iceOn?1:.2),kt("uWindOff",i.windOff[0],i.windOff[1]),g("uFlash",o),g("uBoltVis",et.vis),g("uBoltNear",i.boltNear),kt("uBoltW",i.boltW[0],i.boltW[1]),g("uHandSnow",e.handSnow*Math.min(1,gt.t/8)),g("uHandFrost",e.handFrost*(i.fistIce?1:.35)),g("uCloak",i.cloak),g("uScorch",i.scorch),kt("uScorchW",i.scorchW[0],i.scorchW[1]),g("uDebug",Le&&de.get("debug")==="2"?1:0),St(k.scene),l.enable(l.BLEND),l.blendFunc(l.SRC_ALPHA,l.ONE_MINUS_SRC_ALPHA),l.bindFramebuffer(l.FRAMEBUFFER,k.scene.f),l.viewport(0,0,E,C);let u=F.up,h=F.east,f=F.north,d=x=>[h[0]*x,h[1]*x,h[2]*x],y=(x,p,v,w,M,P,D,W,Y,st,J=.5)=>{x<1||(mt(N.streak),pt(E,C,t),z("uQ",k.q1.t),z("uHand",b.hand),O("uVel",p),g("uZmin",v),g("uZmax",w),g("uExpo",M),g("uWidth",P),g("uAlpha",D),g("uSeed",W),O("uTint",Y),g("uLight",st),g("uFlash",o),g("uHandZ",J),l.bindVertexArray(go),l.drawArraysInstanced(l.TRIANGLES,0,6,Math.round(x)))},m=(x,p,v,w,M,P,D,W,Y,st,J=0)=>{if(x<1)return;mt(N.flake),pt(E,C,t),z("uQ",k.q1.t),z("uHand",b.hand),O("uVel",p),g("uZmin",v),g("uZmax",w),g("uSize",M),g("uAlpha",P),g("uSeed",D),g("uTurb",W),O("uTint",Y),g("uLight",st),g("uFlash",o),g("uMode",J),g("uHandZ",.5);let ot=jt&&$.g.present?[$.g.palm[0]/E*2-1,1-$.g.palm[1]/C*2,$.g.scale/C*3]:[0,0,0];O("uHandP",ot),l.bindVertexArray(Te),l.drawArraysInstanced(l.TRIANGLES,0,6,Math.round(x))};if(e.rain>.01){let x=(i.wind||0)*.9,p=[-u[0]*9+d(x)[0],-u[1]*9+d(x)[1],-u[2]*9+d(x)[2]];y(3200*e.rain,p,2.5,38,1/38,2.2,.32,1.7,[.8,.85,.9],.15),y(140*e.rain,p,.55,2.5,1/45,6,.14,7.3,[.8,.85,.9],.15,.45),mt(N.splash),pt(E,C,t),z("uGround",b.gnd),z("uHand",b.hand),z("uQ",k.q1.t),O("uGndE",(Kt||F).east),O("uGndN",(Kt||F).north),O("uGndU",(Kt||F).up),g("uGndOK",G&&G.ok?1:0),g("uRate",5.5),g("uAlpha",.55*Math.min(1,e.rain+.2)),g("uFlash",o),l.bindVertexArray(Te),l.drawArraysInstanced(l.TRIANGLES,0,6,Math.round(700*e.rain*e.wet))}if(e.snowFall>.01){let x=(i.wind||0)*.8,p=d(x),v=[-u[0]*1.1+p[0],-u[1]*1.1+p[1],-u[2]*1.1+p[2]];m(2400*e.snowFall,v,1.2,30,.011,.9,3.1,.5,[1,1,1],.55),m(60*e.snowFall,v,.3,1.2,.012,.55,9.9,.25,[1,1,1],.6)}if(e.dustP>.01){let x=i.wind||0,p=d(x*1.3),v=[p[0]-u[0]*.5,p[1]-u[1]*.5,p[2]-u[2]*.5];y(2200*e.dustP,v,1,25,1/30,1.4,.18,4.4,[e.dustR*1.2,e.dustG*1.2,e.dustB*1.2],.8),m(500*e.dustP,v,.5,8,.004,.35,5.5,1.2,[e.dustR,e.dustG,e.dustB],.8)}if(e.diamond>.01){let x=d(.3);m(700*e.diamond,[x[0]-u[0]*.25,x[1]-u[1]*.25,x[2]-u[2]*.25],.6,10,.0035,.9,8.8,.6,[.85,.95,1],1,1)}l.disable(l.BLEND),ce(k.scene,k.sh,t),ce(k.sh,k.s1,t),ue(k.s1,k.s2,t,1.5),mt(N.final),pt(E,C,t),z("uScene",k.scene.t),z("uSB",k.s1.t),z("uDrops",b.drops),z("uFrost",b.frost),z("uCond",b.cond),z("uOver",b.over),g("uDropsAmt",i.mode==="rain"||i.mode==="storm"?Math.min(1,e.drops*1.5):Math.max(0,e.drops*.8)),g("uFrostAmt",Math.max(e.frost*Math.min(1,gt.t/3),i.frostSrc[2]*.9)*(i.mode==="ice"?1:e.frost)),O("uFrostSrc",i.frostSrc),g("uCondAmt",e.cond),g("uOverOn",A.used?1:0),g("uExpo",e.expo),g("uSat",e.sat),g("uContr",e.contr),g("uTemp",e.temp),g("uTint",e.tint),g("uFlash",o),g("uBloom",e.bloom+o*.6),g("uVig",e.vig),g("uGrain",e.grain),g("uLift",e.lift),O("uShTint",[e.shR,e.shG,e.shB]),O("uHiTint",[e.hiR,e.hiG,e.hiB]),g("uSnowLens",e.snowLens);let T=i.flashShake;kt("uShake",(Math.random()-.5)*.012*T,(Math.random()-.5)*.012*T),St(null)}function po(e){return .2126*e[0]+.7152*e[1]+.0722*e[2]}var Et=null;ut.addEventListener("pointerdown",e=>{Et={p:ve(e),t:performance.now()},i.mode==="fog"&&Be(Et.p)});ut.addEventListener("pointermove",e=>{Et&&i.mode==="fog"&&Be(ve(e))});ut.addEventListener("pointerup",e=>{if(!Et)return;let t=ve(e),n=Math.hypot(t[0]-Et.p[0],t[1]-Et.p[1])>12;if(Et=null,!n){if(i.menu){on(t);return}if(i.mode==="storm")De(t,!0);else if(i.mode==="ice"){let o=[t[0]/E,1-t[1]/C];i.iceOn&&i.iceR>8?(i.iceOn=!1,_.whoosh(!1)):(i.iceSrc=fe(o)||fe([o[0],.2])||[0,2],i.iceR=0,i.iceOn=!0,i.frostSrc=[o[0],o[1],0],i.fistFrost=!0,_.iceCrack())}else i.mode==="cloak"?(i.cloakOn=!i.cloakOn,_.whoosh(i.cloakOn),i.cloakOn&&_.chime()):i.mode==="cars"&&i.cars&&i.cars.tap(t)}});window.__tap=(e,t)=>{ut.dispatchEvent(new PointerEvent("pointerdown",{clientX:0,clientY:0}));let n=ut.getBoundingClientRect(),o={clientX:n.left+e*n.width,clientY:n.top+t*n.height};Et={p:ve(o),t:0},ut.dispatchEvent(new PointerEvent("pointerup",o))};var wt=null,ke=[];function Fo(e,t){let n=new File([e],t,{type:e.type});if(navigator.canShare&&navigator.canShare({files:[n]})){navigator.share({files:[n]}).catch(()=>{});return}let o=document.createElement("a");o.href=URL.createObjectURL(e),o.download=t,o.click()}function sn(){if(wt){wt.stop();return}try{let e=ut.captureStream(30);_.dest&&_.dest.stream.getAudioTracks().forEach(o=>e.addTrack(o));let n=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9","video/webm"].find(o=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(o))||"";wt=new MediaRecorder(e,n?{mimeType:n,videoBitsPerSecond:9e6}:{}),ke=[],wt.ondataavailable=o=>o.data.size&&ke.push(o.data),wt.onstop=()=>{let o=new Blob(ke,{type:wt.mimeType||"video/mp4"});wt=null,I("rec").classList.remove("on"),I("save").style.display="flex",I("save").onclick=()=>{Fo(o,"weather-lens."+(o.type.includes("webm")?"webm":"mp4")),I("save").style.display="none"}},wt.start(500),I("rec").classList.add("on"),lt("\u{1F534} \u062A\u0633\u062C\u064A\u0644\u2026"),setTimeout(()=>{wt&&wt.stop()},6e4)}catch{lt("\u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0645\u0627 \u064A\u0634\u062A\u063A\u0644 \u0647\u0646\u0627")}}async function Po(){let e=I("msg");e.textContent="";try{_.init(),Ct||await oo()||lt("\u0628\u062F\u0648\u0646 \u062D\u0633\u0627\u0633 \u0627\u0644\u062D\u0631\u0643\u0629: \u0627\u0644\u0623\u0641\u0642 \u062B\u0627\u0628\u062A",4e3),eo(),Ho(),await So("environment"),I("intro").style.display="none",Go(),bo(),Vo(),V.requestVideoFrameCallback&&V.requestVideoFrameCallback(Eo),requestAnimationFrame(Co),zt(Ue.clear,6e3),Ct||$.init().then(()=>lt("\u270B \u062A\u062A\u0628\u0639 \u0627\u0644\u0625\u064A\u062F \u062C\u0627\u0647\u0632")).catch(t=>{console.warn(t),lt("\u062A\u062A\u0628\u0639 \u0627\u0644\u0625\u064A\u062F \u0645\u0627 \u0627\u0634\u062A\u063A\u0644\u060C \u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0623\u0632\u0631\u0627\u0631")})}catch(t){console.error(t),e.textContent=t&&t.message||String(t)}}I("go").onclick=Po;I("rec").onclick=sn;I("shot").onclick=()=>{i.wantShot=!0,lt("\u{1F4F8}")};I("flip").onclick=async()=>{try{await So(Me==="environment"?"user":"environment"),lt(Me==="user"?"\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0627\u0644\u0623\u0645\u0627\u0645\u064A\u0629":"\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0627\u0644\u062E\u0644\u0641\u064A\u0629")}catch{lt("\u0645\u0627 \u0642\u062F\u0631\u062A \u0623\u0628\u062F\u0651\u0644 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627")}};I("menuBtn").onclick=()=>i.menu?i.menu=null:en();I("help").onclick=()=>{I("helpBox").style.display=I("helpBox").style.display==="block"?"none":"block"};I("helpBox").onclick=()=>I("helpBox").style.display="none";document.addEventListener("visibilitychange",()=>{_.ctx&&(document.hidden?_.ctx.suspend():_.ctx.resume())});Ct&&(window.__start=Po);window.__dbg=()=>({fps:Pe,skyMs:Oe,skyOK:me,gnd:G&&{ok:G.ok,sky:G.skyCol,g:G.gcol,frac:G.skyFrac},W:E,H:C,mode:i.mode,p:gt.p});
