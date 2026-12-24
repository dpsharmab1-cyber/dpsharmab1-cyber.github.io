// The corridor: a looping row of frosted 3D disc cases, one per collection.
// Same engine as squarewoodstudio.com, on three.js (MIT). It talks to the page
// with events on #dv: dv:open {i}, dv:hover (the cursor's label), dv:toggle
// {i, open} and dv:rest (the row stands still or is about to be clicked); the
// page can send dv:shut and dv:show (a project's name).
// The row turns slowly by itself while every case is shut; hold and drag to
// spin it. Moving never opens a case.
import * as T from '../vendor/three.module.min.js';
import CASES from './data/disc-cases.js?v=151';

const BASE = new URL('../assets/works/', import.meta.url).href;
const $ = id => document.getElementById(id);
const root = $('dv'), canvas = $('dvC'), N = CASES.length;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = d => ((d + N / 2) % N + N) % N - N / 2;      // shortest way round the loop
const inOut = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const outBack = t => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
const say = (name, detail) => root.dispatchEvent(new CustomEvent('dv:' + name, { detail }));
const part = (t, a, b) => clamp((t - a) / (b - a));
const ARC = 9 * Math.PI / 180, RADIUS = 2.12 / ARC;       // the row bends 9 degrees per case; set root data-row="straight" for a flat row
const ROOM = 1.3;                                         // canvas height / stage height, same as in disc-case.css
const SLIDE = 2.6, SWAP = .7, OPEN = .95;                 // seconds
const CRUISE = .17, WAIT = 2.2;                           // cases a second by itself, and seconds of quiet before it starts

/* ---------- state ---------- */
let at = 0;                       // case in the middle
let pos = 0;                      // where the row is now, eased towards `goal`
let goal = 0, wantOpen = false, playing = !calm;   // cases stay shut until someone opens one
let cruise = 0, quiet = 0, gliding = false, grip = null, keys = false, inside = null, looked = 0, unit = 300;   // unit: pixels between two cases
let bend = root.dataset.row === 'straight' ? 0 : 1, hoverDisc = false, visible = true;
const S = CASES.map(() => ({ p: 0, i: 0, from: 0, t: 1, clock: 0, spin: 0, pull: 0 }));

/* ---------- controls under the stage ---------- */
const ICON = { pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4.5l12 7.5-12 7.5z"/></svg>' };
CASES.forEach((c, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-label', c.name);
  b.style.setProperty('--a', c.dot[0]); b.style.setProperty('--b', c.dot[1]);
  b.onclick = () => { if (i !== at) go(i); tick('tap'); };
  $('dvDots').append(b);
});
const ring = document.createElement('i'); $('dvDots').append(ring);
let listed = -1, iconOn = null;
function ui() {
  const c = CASES[at], s = S[at], cur = c.slides[s.i];
  [...$('dvDots').querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === at));
  ring.style.transform = `translateX(${at * 44}px)`;
  $('dvCat').textContent = c.name;
  $('dvState').textContent = wantOpen ? (playing ? 'Playing' : 'Paused') : c.note + (matchMedia('(pointer: coarse)').matches ? ' · Tap to open' : ' · Click to open');
  root.classList.toggle('play', wantOpen && playing);
  if (iconOn !== playing) { iconOn = playing; $('dvPlay').innerHTML = playing ? ICON.pause : ICON.play; $('dvPlay').setAttribute('aria-label', playing ? 'Pause all movement' : 'Play'); }
  canvas.setAttribute('aria-label', (wantOpen ? 'Close ' : 'Open ') + c.name + ' case');
  if (listed !== at) { listed = at; $('dvBrief').textContent = c.brief; $('dvGo').firstElementChild.textContent = 'View all ' + c.note; }
  if (!root.classList.contains('nogl')) say('toggle', { i: at, open: wantOpen });   // js/case-wall.js grows the work above
  if (root.classList.contains('nogl')) { $('dvFlat').src = BASE + cur[3] + '.webp'; $('dvFlat').alt = cur[0] + ', ' + cur[2]; }
}
function go(i) {                                         // bring a case to the middle, always shut
  i = (i % N + N) % N;
  goal += wrap(i - goal); at = i; wantOpen = false; cruise = quiet = 0; gliding = false; S[i].hold = false; S[i].clock = 0; ui(); wake();
}
function show(i) {
  const s = S[at]; if (i === s.i) return;
  s.from = s.i; s.i = i; s.t = calm ? 1 : 0; s.clock = 0; deal(at); ui(); wake();
}
$('dvPrev').onclick = () => { go(at - 1); tick('tap'); };
$('dvNext').onclick = () => { go(at + 1); tick('tap'); };
$('dvPlay').onclick = () => { playing = !playing; quiet = playing ? WAIT : 0; tick('tap'); ui(); wake(); };   // everything that moves
// the row is between two cases: the nearest one is the one in the middle
function follow() { const i = (Math.round(pos) % N + N) % N; if (i !== at) { at = i; S[i].clock = 0; ui(); } }
// the button: the whole collection
$('dvGo').onclick = () => {
  say('open', { i: at, sec: 0 });
  if (wantOpen) setTimeout(() => { if (wantOpen) flip(true); }, 1000);     // shut it behind the page
};
root.addEventListener('dv:shut', () => { if (wantOpen) flip(); });
root.addEventListener('dv:show', e => { const i = CASES[at].slides.findIndex(x => x[0] === e.detail); if (i >= 0) { S[at].hold = true; show(i); } });   // picked by hand: the card stays on it
function flip(silent) { wantOpen = !wantOpen; goal += wrap(at - goal); cruise = quiet = 0; gliding = false; S[at].hold = false; S[at].clock = 0; if (silent !== true) tick(wantOpen ? 'open' : 'shut'); ui(); wake(); }

/* ---------- small click sounds, only after a click ---------- */
let ac;
// start the audio on the press, so the click's own frame has nothing to wait for
root.addEventListener('pointerdown', () => { try { ac ||= new AudioContext(); } catch { /* sound is optional */ } }, { capture: true });
function tick(kind) {
  try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + .005;
    const thud = (d, f, v, len) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t + d); o.frequency.exponentialRampToValueAtTime(f * .4, t + d + len); g.gain.setValueAtTime(v, t + d); g.gain.exponentialRampToValueAtTime(1e-4, t + d + len); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + len); };
    const air = (d, f, v, len) => { const n = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / a.length) ** 2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(t + d); };
    if (kind === 'open') { thud(0, 420, .05, .07); air(.03, 2600, .07, .5); }
    else if (kind === 'shut') { air(0, 1700, .06, .45); thud(OPEN * .8, 200, .09, .1); }
    else thud(0, 700, .035, .05);
  } catch { /* sound is optional */ }
}

/* ---------- printing: cover cards, case lettering, disc label ---------- */
const font = '"Montserrat",system-ui,sans-serif', CW = 800, CH = 976;
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pics = {};
const pic = n => pics[n] ||= new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = BASE + n + '.webp'; });
async function printCard(cv, c, k) {
  const [title, , line, src, o = {}] = c.slides[k], im = await pic(src), g = cv.getContext('2d'), ink = c.card.ink;
  g.fillStyle = c.card.paper; g.fillRect(0, 0, CW, CH);
  g.fillStyle = ink; g.textBaseline = 'alphabetic'; g.letterSpacing = '-3px';
  let size = 112; do { size -= 2; g.font = `700 ${size}px ${font}`; } while (g.measureText(title).width > CW - 96);
  g.fillText(title, 44, 92 + size * .3);
  const x = 48, y = 166, w = CW - 96, h = 610;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 10); g.clip();
  g.fillStyle = o.mat || '#dfe4ec'; g.fillRect(x, y, w, h);
  if (im) {
    const box = o.fit === 'contain', s = box ? Math.min((w - 50) / im.width, (h - 50) / im.height) : Math.max(w / im.width, h / im.height);
    const iw = im.width * s, ih = im.height * s;
    g.drawImage(im, x + (w - iw) / 2, y + (h - ih) * (box ? .5 : ih > h * 1.25 ? 0 : .35), iw, ih);
  }
  g.restore();
  g.globalAlpha = .9; g.fillStyle = ink; g.fillRect(48, 806, w, 2); g.globalAlpha = 1;
  g.letterSpacing = '-.4px'; g.font = `600 33px ${font}`; g.fillText(c.name, 47, 872);
  g.globalAlpha = .72; g.font = `500 27px ${font}`; g.fillText(line, 48, 914); g.globalAlpha = 1;
  g.font = `600 82px ${font}`; g.letterSpacing = '-4px'; g.textAlign = 'right'; g.fillText(String(k + 1).padStart(2, '0'), CW - 46, 912); g.textAlign = 'left';
}
function printCase(c, i) {
  const cv = canvasOf(816, 1008), g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.font = `600 31px ${font}`; g.letterSpacing = '1.5px';
  g.fillText(`${String(i + 1).padStart(2, '0')} / DEEPAK SHARMA`, 60, 84);
  g.letterSpacing = '-2.5px'; let s = 68; do { s--; g.font = `600 ${s}px ${font}`; } while (g.measureText(c.short).width > 690);
  g.fillText(c.short, 58, 846);
  g.globalAlpha = .75; g.letterSpacing = '0px'; g.font = `400 31px ${font}`; g.fillText(c.note, 60, 892);
  g.globalAlpha = .5; g.fillRect(60, 934, 520, 2); g.fillRect(596, 934, 160, 2);
  return cv;
}
function printDisc() {
  const cv = canvasOf(1024, 1024), g = cv.getContext('2d'), word = 'DEEPAK SHARMA · PORTFOLIO 2027 · ';
  g.translate(512, 512); g.fillStyle = '#fff'; g.font = `600 25px ${font}`; g.textAlign = 'center';
  const full = word + word;
  [...full].forEach((ch, i) => { g.save(); g.rotate(i / full.length * Math.PI * 2); g.fillText(ch, 0, -250); g.restore(); });
  return cv;
}

/* ---------- 3D ---------- */
T.ColorManagement.enabled = false;
const V3 = h => new T.Color(h), PW = 1.70, PH = 2.10, R = .13, NOTCH = .215, DISC = .83, KW = 1.56, KH = 1.56 * CH / CW;
const vert = `varying vec3 P,L;varying vec3 Nn;varying vec2 U;uniform mat4 uCaseInv;varying vec3 C;
void main(){L=position;U=uv;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;C=(uCaseInv*w).xyz;Nn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const head = `precision highp float;varying vec3 P,L,Nn,C;varying vec2 U;uniform vec3 uBody,uEdge,uTint,uInk;uniform vec4 uCard;uniform mat4 modelMatrix;
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float rim(vec2 p){return min(-box(p,vec2(${PW / 2},${PH / 2}),${R}),length(p-vec2(${PW / 2},0.))-${NOTCH});}
float line(float d,float k,float w){float a=fwidth(d)+1e-4;return 1.-smoothstep(w-a*.5,w+a,abs(d-k));}
float under(){vec2 p=C.xy-uCard.xy;float c=cos(uCard.z),s=sin(uCard.z);p=mat2(c,-s,s,c)*p;float d=max(0.,box(p-vec2(.012,-.02),vec2(${KW / 2},${KH / 2}),.05));return 1.-uCard.w*(.24*exp(-d*30.)+.13*exp(-d*7.));}
float grain(){return fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;}
`;
const FS = {
  sky: `precision highp float;varying vec2 U;uniform vec3 uTint;void main(){vec2 d=(U-vec2(.5,.60))*vec2(1.25,1.);
    float e=smoothstep(.12,.80,length(d));vec3 c=mix(vec3(1.),mix(vec3(.935,.948,.972),uTint,.055),e*(1.-smoothstep(.55,1.,U.y))*smoothstep(0.,.2,U.y)*(1.-smoothstep(.22,.47,abs(U.x-.5))));gl_FragColor=vec4(c,1.);}`,
  floor: `precision highp float;varying vec2 U;uniform vec3 uEdge;uniform float uA;void main(){vec2 p=U*2.-1.;float r=dot(p,p);float a=(.30*exp(-r*9.)+.20*exp(-r*3.2))*(1.-smoothstep(.55,1.,r));
    gl_FragColor=vec4(mix(vec3(.10,.15,.27),uEdge,.22),a*uA);}`,
  shell: head + `void main(){float d=rim(L.xy),side=1.-smoothstep(.5,.95,abs(normalize(Nn).z));vec3 c=mix(uBody,vec3(1.),.20);
    c*=.95+.05*L.y;c=mix(c,uEdge,.40*exp(-max(d,0.)*45.)+.35*side);c+=.16*line(d,.03,.004);c*=1.-.22*exp(-abs(L.x+.80)*42.);
    gl_FragColor=vec4(c*under()+grain()*.008,1.);}`,
  spine: head + `void main(){float n=normalize(Nn).x;vec3 c=mix(uEdge,uBody,.62)+.22*pow(max(0.,1.-abs(n+.35)),3.);
    c*=1.-.35*smoothstep(.006,.0,abs(abs(L.y)-.80)-.004);gl_FragColor=vec4(c,1.);}`,
  card: head + `uniform sampler2D uA,uB;uniform float uT;void main(){vec2 u=vec2(L.x/${KW}+.5,L.y/${KH.toFixed(5)}+.5);
    float x=u.x+uT;vec3 c=x<1.?texture2D(uA,vec2(x,u.y)).rgb:texture2D(uB,vec2(x-1.,u.y)).rgb;
    float seam=uT*(1.-uT)*4.;c*=1.-.22*seam*exp(-abs(x-1.)*26.);
    vec3 n=normalize(Nn);float side=1.-smoothstep(.4,.9,abs(n.z));c=mix(c,vec3(.62,.62,.64),side*.6);
    c*=.965+.045*u.y;c+=.05*pow(max(0.,1.-abs(u.x*.7+u.y*.5-.75)*1.6),2.);gl_FragColor=vec4(c+grain()*.012,1.);}`,
  // Diffraction from a circular grating: colour depends on light+view along the radius, brightness on the tangent.
  disc: head + `uniform sampler2D uLabel;uniform float uSpin,uPull;
    vec3 hump(vec3 y){return max(vec3(0.),1.-y*y);}
    vec3 orders(float u){vec3 c=vec3(0.);for(int n=1;n<6;n++){float y=u/float(n);c+=hump(vec3(4.6*(y-1.18),5.2*(y-.97),5.*(y-.78)))*(n<3?1.:.55);}return c;}
    void main(){float r=length(L.xy)/${DISC},aa=fwidth(r)+1e-4;vec2 q=normalize(L.xy);
    vec3 e=mat3(modelMatrix)*vec3(q,0.),t=mat3(modelMatrix)*vec3(-q.y,q.x,0.),n=normalize(Nn),v=normalize(cameraPosition-P);
    vec3 o=P-L;vec3 col=vec3(0.);float white=0.;
    vec3 lp[4];lp[0]=o+vec3(-2.3,2.5,2.4);lp[1]=o+vec3(2.8,-1.3,2.2);lp[2]=o+vec3(.9,3.1,1.7);lp[3]=o+vec3(-2.9,-1.5,2.8);
    float wob=.10*sin(2.*(atan(q.y,q.x)-uSpin));
    for(int i=0;i<4;i++){vec3 l=normalize(lp[i]-P);vec3 h=l+v;float a=dot(h,t)+wob*.6,b=abs(dot(h,e));
      float f=exp(-a*a*5.);col+=orders(b*2.5+wob+.75*r)*f*.62;white+=exp(-a*a*90.)*.34;}
    float silver=.69+.10*sin(atan(e.y,e.x)*4.+.7)+.05*sin(atan(e.y,e.x)*9.);
    vec3 data=vec3(silver*.93,silver*.96,silver)*.50+col*.80+white*.70;data=data/(1.+.15*data);
    data*=1.-.05*line(r,.955,.002)-.04*line(r,.47,.002);
    float s=sin(uSpin),c0=cos(uSpin);vec2 lu=mat2(c0,-s,s,c0)*L.xy/${DISC}*.5+.5;float ink=texture2D(uLabel,lu).a;
    data=mix(data,vec3(.16,.19,.27),ink*.62);
    vec3 mirror=vec3(.72,.75,.80)*(silver+.18)+white*.4;mirror+=.25*line(r,.355,.003)-.25*line(r,.372,.003);
    vec3 hub=vec3(.86,.89,.93)*(.8+silver*.25)+.35*line(r,.24,.004)-.22*line(r,.255,.004)+white*.25;
    vec3 c=mix(hub,mirror,smoothstep(.335-aa,.335+aa,r));c=mix(c,data,smoothstep(.395-aa,.395+aa,r));
    float out_=smoothstep(.972-aa,.972+aa,r);c=mix(c,vec3(.83,.87,.92)+.2*white,out_);
    float al=mix(.62+.3*line(r,.24,.006),1.,smoothstep(.33,.34,r));al=mix(al,.86,out_)*(1.-smoothstep(1.-aa*1.5,1.,r));
    gl_FragColor=vec4(c*under(),al);}`,
  blur: `precision highp float;varying vec2 U;uniform sampler2D uTex;uniform vec2 uDir;void main(){vec3 c=vec3(0.);float w=0.;
    for(int i=-9;i<10;i++){float x=float(i);float g=exp(-x*x/26.);c+=texture2D(uTex,U+uDir*x).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`,
  // Frosted lid: the blurred scene behind it, coloured by the plastic, with a clearer polished edge.
  lid: head + `uniform sampler2D uSoft,uSharp,uPrint;uniform vec2 uRes;uniform float uHaze,uOpen;void main(){
    vec2 s=gl_FragCoord.xy/uRes;float d=rim(L.xy);vec3 n=normalize(Nn),z=normalize(mat3(modelMatrix)*vec3(0.,0.,1.)),v=normalize(cameraPosition-P);
    float face=abs(dot(z,v)),back=step(dot(z,v),0.),side=1.-smoothstep(.55,.95,abs(dot(n,z)));
    float e=1.-smoothstep(.004,.034,d);vec2 bend=(n.xy-z.xy*dot(n,z))*.012*e;
    vec3 b=mix(texture2D(uSoft,s+bend).rgb,texture2D(uSharp,s+bend*1.6).rgb,.55*e);
    vec3 c=mix(b*mix(vec3(1.),uTint,mix(.9,1.,back)),uBody,uHaze+.24*back);
    float up=smoothstep(-1.2,1.2,L.y-L.x*.35);c*=.93+.085*up;
    float glare=exp(-pow((L.x*.8+L.y*.42+.62)*1.7,2.));float sweep=exp(-pow((L.x-.35*L.y-(uOpen*4.-2.))*2.2,2.));
    float fr=pow(1.-face,4.);c=mix(c,vec3(1.),.10*glare+.17*sweep+.34*fr);
    c=mix(c,uEdge,.20*exp(-max(d,0.)*26.)+.26*side+.14*line(d,.020,.003));
    c+=.30*line(d,.011,.0045)*(.55+.45*up)+.10*line(d,.030,.003)+.07*exp(-abs(L.x+.775)*120.)-.07*exp(-abs(L.x+.79)*90.);
    vec2 u=vec2(L.x/${PW}+.5,L.y/${PH}+.5);float ink=texture2D(uPrint,u).a*(1.-side);c=mix(c,uInk,ink*mix(1.,.20,back));
    gl_FragColor=vec4(c+grain()*.012,1.);}`,
};
let gl, scene, cam, soft, sharp, tmp, sky, quad, qCam, qScene, cases = [], wide = 1, high = 1, dirty = true;
const flatV = 'varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,1.,1.);}';

function plate(w, h, r, notch, depth, bevel) {
  const s = new T.Shape(), a = w / 2 - bevel, b = h / 2 - bevel, q = r - bevel, k = notch + bevel;
  s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.absarc(a - q, -b + q, q, -Math.PI / 2, 0);
  if (notch) { const y = Math.sqrt(k * k - bevel * bevel), f = Math.atan2(y, -bevel); s.lineTo(a, -y); s.absarc(a + bevel, 0, k, -f, f, true); }
  s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, Math.PI / 2); s.lineTo(-a + q, b);
  s.absarc(-a + q, b - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, Math.PI, Math.PI * 1.5);
  const g = new T.ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 28 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); return g;
}
const texOf = cv => { const t = new T.CanvasTexture(cv); t.colorSpace = T.NoColorSpace; t.anisotropy = gl.capabilities.getMaxAnisotropy(); return t; };

function build() {
  gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.autoClear = true;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, .5, 40);
  const rt = o => new T.WebGLRenderTarget(4, 4, { colorSpace: T.NoColorSpace, depthBuffer: false, ...o });
  sharp = rt({ samples: 4, depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); soft = rt(); tmp = rt();
  quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: flatV, fragmentShader: FS.blur, uniforms: { uTex: {}, uDir: { value: new T.Vector2 } }, depthTest: false }));
  quad.frustumCulled = false; qScene = new T.Scene(); qScene.add(quad); qCam = new T.Camera;
  sky = new T.Mesh(quad.geometry, new T.ShaderMaterial({ vertexShader: flatV, fragmentShader: FS.sky, uniforms: { uTint: { value: new T.Color } }, depthTest: false, depthWrite: false }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  const G = { lid: plate(PW, PH, R, NOTCH, .032, .010), card: plate(KW, KH, .05, 0, .016, .004), disc: new T.RingGeometry(DISC * .165, DISC, 128, 1), spine: new T.CylinderGeometry(.036, .036, PH - .24, 20), floor: new T.PlaneGeometry(1, 1) };
  const label = texOf(printDisc()), res = { value: new T.Vector2 };
  cases = CASES.map((c, i) => {
    const inv = { value: new T.Matrix4 }, card4 = { value: new T.Vector4 };
    const base = { uCaseInv: inv, uCard: card4, uBody: { value: V3(c.glass.body) }, uEdge: { value: V3(c.glass.edge) }, uTint: { value: V3(c.glass.tint) }, uInk: { value: V3(c.glass.ink) } };
    const mesh = (g, fs, u = {}, o = {}) => new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vert, fragmentShader: fs, uniforms: { ...base, ...u }, ...o }));
    const grp = new T.Group(), hinge = new T.Group();
    const back = mesh(G.lid, FS.shell), spine = mesh(G.spine, FS.spine);
    const A = texOf(canvasOf(CW, CH)), B = texOf(canvasOf(CW, CH));
    const card = mesh(G.card, FS.card, { uA: { value: A }, uB: { value: B }, uT: { value: 0 } });
    const disc = mesh(G.disc, FS.disc, { uLabel: { value: label }, uSpin: { value: 0 }, uPull: { value: 0 } }, { transparent: true });
    const lid = mesh(G.lid, FS.lid, { uSoft: { value: soft.texture }, uSharp: { value: sharp.texture }, uPrint: { value: texOf(printCase(c, i)) }, uRes: res, uHaze: { value: c.glass.haze }, uOpen: { value: 0 } });
    const floor = mesh(G.floor, FS.floor, { uA: { value: 1 } }, { transparent: true, depthWrite: false }); floor.renderOrder = -5;
    back.position.z = -.055; spine.position.set(-PW / 2 + .012, 0, 0); hinge.position.set(-PW / 2, 0, .05); lid.position.x = PW / 2;
    lid.layers.set(1); hinge.add(lid); grp.add(back, spine, disc, card, hinge); scene.add(grp, floor);
    return { grp, hinge, lid, card, disc, floor, A, B, inv, card4, res, have: [-1, -1] };
  });
  cases.forEach((_, i) => deal(i));
}
// Put the outgoing slide in A and the incoming one in B, printing only what changed.
async function deal(i) {
  const k = cases[i]; if (!k) return;
  const s = S[i], c = CASES[i], want = [s.t < 1 ? s.from : s.i, s.i];
  if (k.have[1] === want[0] && k.have[0] !== want[0]) { [k.A, k.B] = [k.B, k.A]; k.have.reverse(); }
  const u = k.card.material.uniforms;
  for (const [n, tex] of [[0, k.A], [1, k.B]]) if (k.have[n] !== want[n]) {
    k.have[n] = want[n]; k.busy = (k.busy || 0) + 1;
    await printCard(tex.image, c, want[n]); tex.needsUpdate = true; k.busy--;
  }
  u.uA.value = k.A; u.uB.value = k.B; dirty = true; wake();
  pic(c.slides[(s.i + 1) % c.slides.length][3]);           // have the next one ready
}
function size() {
  const r = canvas.getBoundingClientRect(); wide = Math.max(1, r.width); high = Math.max(1, r.height / ROOM);
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(wide * d), h = Math.round(high * ROOM * d);
  gl.setPixelRatio(d); gl.setSize(wide, high * ROOM, false);
  sharp.setSize(w, h); const sh = Math.round(250 * ROOM), sw = Math.round(250 * wide / high); soft.setSize(sw, sh); tmp.setSize(sw, sh);
  cases.forEach(k => k.res.value.set(w, h)); dirty = true;
}
const tilt = { x: 0, y: 0, tx: 0, ty: 0 }, tone = new T.Color('#fff');
function pose() {
  const P = Math.max(...S.map(s => s.p)), o = inOut(P), asp = wide / high, roomy = clamp((asp - 1.1) / .4);
  const span = lerp(3.02, 4.95, roomy), k = 2 * Math.tan(12 * Math.PI / 180);
  const near = Math.max(PH / (.70 * k), 2.15 / (k * asp)), far = Math.max(near, span / (k * asp));
  const ease = inOut(clamp(P * 1.15)), swing = 1 + .13 * Math.sin(Math.PI * inOut(part(P, 0, .86))) ** 2;   // steps back while the lid swings past, so its top is never cut
  cam.aspect = asp; cam.position.set(lerp(0, lerp(.60, -.08, roomy), ease), lerp(-.05 - .10 * bend, -.05, ease), lerp(near * (1 + .06 * bend), far, ease) * swing + .05); cam.setViewOffset(wide, high, 0, 0, wide, high * ROOM);
  unit = 2.12 * high / (k * cam.position.z);
  const edge = k * asp / 2;                                // half the view width, per unit of depth
  const mix = new T.Color(0); CASES.forEach((c, i) => { const w = Math.max(0, 1 - Math.abs(wrap(i - pos))), b = V3(c.glass.body); mix.r += b.r * w; mix.g += b.g * w; mix.b += b.b * w; });   // the light changes with the row
  tone.lerp(mix, .08); sky.material.uniforms.uTint.value.copy(tone);
  cases.forEach((c, i) => {
    const s = S[i], d = wrap(i - pos), a = Math.abs(d), show = a < 2.45;
    c.grp.visible = c.floor.visible = show; if (!show) return;
    const lid = inOut(part(s.p, 0, .86)), cd = outBack(part(s.p, .14, .92)), ds = outBack(part(s.p, .24, 1));
    const mine = 1 - Math.min(a, 1), push = o * Math.sign(d) * Math.min(a, 1) * 2.7;
    const flat = d * 2.12, turn = flat / RADIUS;    // same distance, laid along a big circle
    const z = -Math.min(a, 2) * lerp(.75, .5, bend), out = Math.max(0, edge * (cam.position.z - z) + 1.9 - 5.1) * part(a, 2, 2.45) ** 2;   // leaves past the screen edge
    const x = lerp(flat, Math.sin(turn) * RADIUS, bend) + push + Math.sign(d) * out, y = lerp(0, (Math.cos(turn) - 1) * RADIUS, bend);
    c.grp.position.set(x, .10 + mine * .03 + y, z);
    c.grp.rotation.set((-.055 + tilt.y) * mine, clamp(-d, -1.3, 1.3) * lerp(.24, .10, bend) + (-.07 + tilt.x) * mine, -turn * bend, 'ZYX');
    c.hinge.rotation.y = -2.72 * lid;
    c.card.position.set(.335 * cd, 0, -.005 + .06 * cd); c.card.rotation.z = -.038 * cd;
    c.disc.position.set(lerp(.165, 1.20, ds) + .15 * s.pull, 0, -.026);
    c.card4.value.set(c.card.position.x, 0, c.card.rotation.z, 1);
    c.disc.material.uniforms.uSpin.value = s.spin; c.lid.material.uniforms.uOpen.value = lid;
    c.card.material.uniforms.uT.value = c.busy ? 0 : inOut(clamp(s.t));
    c.grp.updateMatrixWorld(true); c.inv.value.copy(c.grp.matrixWorld).invert();
    const l = lerp(-.95, -2.25, lid), r = lerp(1.05, 2.05, ds);
    const q = -turn * bend, fx = (l + r) / 2, fy = -1.31;  // the shadow stays under its case as it tips
    c.floor.rotation.z = q; c.floor.position.set(x + fx * Math.cos(q) - fy * Math.sin(q), .10 + y + fx * Math.sin(q) + fy * Math.cos(q), c.grp.position.z); c.floor.scale.set((r - l) * 1.5, .52, 1);
  });
}
function draw() {
  pose(); dirty = false;
  cam.layers.set(0); gl.setRenderTarget(sharp); gl.render(scene, cam);
  const u = quad.material.uniforms, w = soft.width, h = soft.height;
  u.uTex.value = sharp.texture; u.uDir.value.set(1 / w, 0); gl.setRenderTarget(tmp); gl.render(qScene, qCam);
  u.uTex.value = tmp.texture; u.uDir.value.set(0, 1 / h); gl.setRenderTarget(soft); gl.render(qScene, qCam);
  gl.setRenderTarget(null); cam.layers.enable(1); gl.render(scene, cam);
}

/* ---------- time ---------- */
let raf = 0, last = 0;
function wake() { if (!raf && visible && cases.length) raf = requestAnimationFrame(frame); }
function step(dt) {
  let busy = false;
  const ease = (v, to, k) => { const n = lerp(v, to, 1 - Math.exp(-dt * k)); if (Math.abs(n - to) > 5e-4) { busy = true; return n; } return to; };
  // by itself: slow, loops for ever, waits while someone is using it
  const free = playing && !calm && !wantOpen && !grip && !keys && !gliding && !covered();
  if (free && P0()) { busy = true; quiet += dt; }
  const was = cruise; cruise = lerp(cruise, free && quiet > WAIT ? CRUISE : 0, 1 - Math.exp(-dt * (free ? 1.6 : 7)));
  if (cruise > .002) { busy = true; goal += cruise * dt; pos += cruise * dt; follow(); if (inside && (looked += dt) > .25) { looked = 0; label(inside); } }
  else { cruise = 0; if (was && !grip) goal = Math.round(goal); }
  if (!grip) pos = calm ? goal : ease(pos, goal, gliding ? 3.6 : 5.2);
  if (gliding) { follow(); if (Math.abs(pos - goal) < .02) { gliding = false; say('rest'); } }
  bend = ease(bend, root.dataset.row === 'straight' ? 0 : 1, 6);
  tilt.x = ease(tilt.x, tilt.tx, 7); tilt.y = ease(tilt.y, tilt.ty, 7);
  const settled = !grip && Math.abs(pos - goal) < .12;
  S.forEach((s, i) => {
    const to = i === at && wantOpen && settled ? 1 : 0;
    if (s.p !== to) { busy = true; s.p = clamp(s.p + Math.sign(to - s.p) * dt / (calm ? .01 : OPEN)); }
    s.pull = ease(s.pull, i === at && hoverDisc && s.p > .9 ? 1 : 0, 11);
    if (s.t < 1 && !cases[i]?.busy) { busy = true; s.t = Math.min(1, s.t + dt / SWAP); }
    if (playing && s.p > .3) { s.spin += dt * 1.15 * s.p; busy = true; }
  });
  const s = S[at], n = CASES[at].slides.length;
  if (playing && wantOpen && s.p === 1) { busy = true; if ((s.clock += dt) > SLIDE && !s.hold) show((s.i + 1) % n); }
  return busy || dirty;
}
const P0 = () => S.every(s => s.p === 0), covered = () => page?.classList.contains('is-open'), page = $('project');
function frame(t) {
  raf = 0; const dt = clamp((t - (last || t)) / 1000, 0, .05); last = t;
  const more = step(dt); draw(); if (more) wake(); else last = 0;
}

/* ---------- pointer and keys ---------- */
const ray = new T.Raycaster(), pt = new T.Vector2; ray.layers.enableAll();
function hit(e) {
  const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  ray.setFromCamera(pt, cam);
  const h = ray.intersectObjects(cases.filter(c => c.grp.visible).map(c => c.grp), true)[0]; if (!h) return null;
  const i = cases.findIndex(c => { let o = h.object; while (o) { if (o === c.grp) return true; o = o.parent; } });
  return { i, disc: h.object === cases[i].disc };
}
function label(e) {
  const h = hit(e); hoverDisc = !!(h && h.disc && h.i === at);
  if (!document.documentElement.classList.contains('has-cursor')) canvas.style.cursor = h ? 'pointer' : 'grab';
  say('hover', !h ? '' : h.i !== at ? 'TURN' : !wantOpen ? 'OPEN' : hoverDisc && S[at].p > .7 ? (playing ? 'PAUSE' : 'PLAY') : 'CLOSE');
}
function controls() {
  let down = null, dragged = false;
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return; down = { x: e.clientX, y: e.clientY, pos }; dragged = false; quiet = 0;
    if (gliding || cruise) { cruise = 0; gliding = false; goal = pos; down.caught = true; }        // a hand on the row stops it
    say('rest'); wake();
  });
  canvas.addEventListener('pointermove', e => {
    quiet = 0;
    const dx = down ? e.clientX - down.x : 0;
    if (down && e.buttons && !grip && Math.abs(dx) > (wantOpen ? 28 : 6) && Math.abs(dx) > Math.abs(e.clientY - down.y)) {
      dragged = true; grip = { x: e.clientX, t: e.timeStamp, v: 0 }; down.x = e.clientX; down.pos = pos;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer has gone */ }
      if (wantOpen) { wantOpen = false; tick('shut'); ui(); }
    }
    if (grip) {                                              // the row follows the hand, all the way round
      const to = down.pos - (e.clientX - down.x) / unit * 1.25, dt = Math.max(1, e.timeStamp - grip.t) / 1000;
      grip.v = grip.v * .55 + (to - pos) / dt * .45; grip.t = e.timeStamp; pos = goal = to; follow(); wake(); return;
    }
    if (e.pointerType === 'touch') return;
    inside = { clientX: e.clientX, clientY: e.clientY }; label(e); const r = canvas.getBoundingClientRect();
    if (!calm) { tilt.tx = ((e.clientX - r.left) / r.width - .5) * .30; tilt.ty = ((e.clientY - r.top) / r.height - .5) * .16; } wake();
  });
  const up = e => {
    if (grip) {                                              // let go: it runs on with the speed of the hand, then rests on a case
      const v = e.timeStamp - grip.t < 90 ? clamp(grip.v, -14, 14) : 0; grip = null; goal = Math.round(pos + v * .34); gliding = true;
    } else if (down?.caught) { goal = Math.round(pos); gliding = true; }
    down = null; quiet = 0; wake();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { inside = null; hoverDisc = false; say('hover', ''); tilt.tx = tilt.ty = 0; wake(); });
  canvas.addEventListener('click', e => {
    if (dragged) return; const h = hit(e); if (!h) return;
    say('hover', '');                                      // the label under the pointer has just changed
    if (h.i !== at) { go(h.i); tick('tap'); }
    else if (h.disc && S[at].p > .7) { playing = !playing; tick('tap'); ui(); wake(); }
    else flip();
  });
  root.addEventListener('focusin', e => { keys = e.target.matches(':focus-visible'); });
  root.addEventListener('focusout', () => { keys = false; quiet = 0; wake(); });
  new MutationObserver(wake).observe(page, { attributes: true, attributeFilter: ['class'] });     // the project page has closed
  canvas.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') go(at + (e.key === 'ArrowRight' ? 1 : -1));
    else if (e.key === ' ' || e.key === 'Enter') flip(); else return;
    e.preventDefault();
  });
}

async function start() {
  ui();
  await Promise.race([Promise.all([400, 500, 600, 700].map(w => document.fonts.load(`${w} 40px Montserrat`, 'Deepak'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  try { build(); } catch (e) {                              // no WebGL: plain pictures, same controls
    console.warn('3D cases unavailable:', e.message); cases = []; root.classList.add('nogl'); wantOpen = true; ui();
    if (!calm) setInterval(() => { if (playing) show((S[at].i + 1) % CASES[at].slides.length); }, 3200);
    return;
  }
  size(); controls(); new ResizeObserver(() => { size(); draw(); wake(); }).observe(canvas);   // a new size empties the canvas: draw in the same frame, or it flashes white
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = 0; wake(); }, { threshold: .15 }).observe(canvas);
  canvas.addEventListener('webglcontextrestored', () => { size(); wake(); });
  const early = root.dataset.early === '1'; root.dataset.early = 'done';      // clicked before the cases were built (js/projects.js)
  wake(); say('rest');
  if (early) Promise.race([deal(at), new Promise((r) => setTimeout(r, 900))]).then(() => { if (!wantOpen) flip(true); });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['data-row'] });
  window.discCases = { state: () => ({ at, wantOpen, playing, open: S[at].p, slide: S[at].i, title: CASES[at].slides[S[at].i][0], pull: S[at].pull, pos, goal, cruise, unit }),
    // Jump the clock forward (used for tests and for recording clips).
    advance: sec => { for (let t = 0; t < sec; t += .05) step(.05); draw(); }, stop: () => { visible = false; cancelAnimationFrame(raf); raf = 0; } };
}
start();
