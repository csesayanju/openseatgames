// A real table to play on: a wooden top, a lamp above it, pieces that stand and throw shadows, and a camera you can turn.
// WebGL2 and nothing else. It draws only when something moves, so a quiet table costs no battery.
//
//   const t = table3d(canvas, { theme, onTap });   t.draw(scene)   t.view('top' | 'seat')   t.zoom(1.2)   t.destroy()
//
// scene = { box: [halfWidth, halfDepth], things: [thing], marks: [mark], spots: [{ key, x, z, y, r }] }
//   thing: { id, kind, x, y, z, yaw, size, color, tex, from: [x, y, z], glide } - `kind` is a shape from pieces.js. A thing whose
//          id was there before travels to its new place (in an arc, or along the ground with `glide`); a new one comes from `from`.
//          `badge` ({ tex, y, w, lift }) is a round sign on the piece that always faces the player.
//          `via` ([[x, z], ...]) are places it steps on along the way.
//   mark:  { x, y, z, w, d, tex, up, yaw, alpha } - a picture lying flat, or (up) facing the player.
//   spot:  a place that can be tapped: onTap(key). `holds(x, z)`: only there, for land with a shape of its own.
//   tex:   { key, w, h, draw(ctx, w, h) } - painted once and kept. With `big` it gets a picture of its own: the printed board of a
//          game, one on the table at a time.
import { SHAPES } from './pieces.js?v=mycvrs1n';

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv; layout(location=3) in vec4 c;
layout(location=4) in vec4 iPos; layout(location=5) in vec4 iSize; layout(location=6) in vec4 iCol; layout(location=7) in vec4 iTex;
uniform mat4 uVP, uLight; out vec3 vP, vN; out vec2 vUV; out vec3 vC; flat out vec4 vT; out vec3 vS;
void main(){ float s=sin(iPos.w), k=cos(iPos.w); vec3 q=p*iSize.xyz, m=n/iSize.xyz; mat3 r=mat3(k,0,-s, 0,1,0, s,0,k);
 vP=r*q+iPos.xyz; vN=r*m; vUV=uv; vC=mix(c.rgb,iCol.rgb*c.rgb,c.a); vT=iTex; vec4 l=uLight*vec4(vP+normalize(vN)*.12,1.); vS=l.xyz*.5+.5; gl_Position=uVP*vec4(vP,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 vP, vN; in vec2 vUV; in vec3 vC; flat in vec4 vT; in vec3 vS; out vec4 o;
uniform sampler2D uAtlas, uWood, uBoard; uniform sampler2DShadow uShade; uniform vec3 uSun, uEye, uW1, uW2; uniform float uPx;
void main(){ vec3 b=vC, N=normalize(vN), V=normalize(uEye-vP); float shine=.10, tight=24.;
 if(vT.z>0.&&vUV.x>=0.){ vec4 t=texture(uAtlas,vT.xy+vUV*vT.zw); b=t.rgb+b*(1.-t.a); }
 else if(vT.z==-3.){ if(vUV.x>=0.) b=texture(uBoard,vUV).rgb; shine=.05; }
 else if(vT.z==-1.){ b*=texture(uWood,vP.xz*.013).rgb*1.12; shine=.16; }
 else if(vT.z==-2.){ vec2 w=vP.xz; float y=w.y/2.7+sin(w.x*.95+floor(w.y/2.7+.5)*1.7)*.13, l=1.-smoothstep(.03,.075,abs(fract(y)-.5));
   b=mix(uW1,uW2,.5+.5*sin(w.x*.09+w.y*.13)); b=mix(b,vec3(.92,.98,1.),l*.26);
   N=normalize(vec3(.10*sin(w.x*1.3+w.y*.7),1.,.10*cos(w.y*1.6-w.x*.5))); shine=.16; tight=70.; }
 b=pow(b,vec3(2.2)); float lit=max(dot(N,uSun),0.), sh=0.;
 if(vS.x>0.&&vS.x<1.&&vS.y>0.&&vS.y<1.&&vS.z<1.){ for(int i=-1;i<2;i++)for(int j=-1;j<2;j++) sh+=texture(uShade,vec3(vS.xy+vec2(i,j)*uPx,vS.z-.0012)); sh/=9.; } else sh=1.;
 vec3 sky=mix(vec3(.34,.27,.22),vec3(.60,.62,.68),N.y*.5+.5); float sp=pow(max(dot(N,normalize(uSun+V)),0.),tight)*shine*sh;
 float lamp=mix(.34,1.,exp(-dot(vP.xz,vP.xz)*.00016)); vec3 c=(b*(sky*.72+vec3(1.,.93,.80)*1.02*lit*sh)+sp)*lamp; c=c/(1.+c*.16); o=vec4(pow(c,vec3(.4545)),1.); }`;
const DEPTH_FS = `#version 300 es
precision mediump float; void main(){}`;
// marks: flat pictures and signs that face the player
const MVS = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 t; uniform mat4 uVP; uniform vec3 uR, uU, uE; out vec2 vUV; out float vA;
void main(){ vUV=t.xy+(q*.5+.5)*t.zw; vA=abs(b.z); vec3 p; if(b.z<0.){ p=a.xyz+uR*q.x*b.x-uU*q.y*b.y; p+=normalize(uE-p)*b.w; } else { float s=sin(b.w),k=cos(b.w); vec2 f=vec2(q.x*b.x,q.y*b.y); p=a.xyz+vec3(f.x*k+f.y*s,0.,-f.x*s+f.y*k); } gl_Position=uVP*vec4(p,1.); }`;
const MFS = `#version 300 es
precision mediump float; in vec2 vUV; in float vA; uniform sampler2D uAtlas; out vec4 o; void main(){ o=texture(uAtlas,vUV)*vA; if(o.a<.01) discard; }`;

/* ---------- a little matrix work (column by column, as WebGL wants it) ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
function mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; }
function look(eye, at, up) { const f = unit(sub(at, eye)), r = unit(cross(f, up)), u = cross(r, f); return { f, r, u, m: new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]) }; }
const lens = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
const flatLens = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1]);
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/** Planks with grain, painted once. */
function woodPicture(tone) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = tone; g.fillRect(0, 0, 1024, 1024);
  for (let p = 0; p < 8; p++) {
    const y = p * 128; g.save(); g.beginPath(); g.rect(0, y, 1024, 128); g.clip();
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,235,200' : '40,16,0'},${0.04 + rnd() * 0.08})`; g.fillRect(0, y, 1024, 128);
    for (let i = 0; i < 46; i++) { const a = y + rnd() * 128, w = 2 + rnd() * 5, f = 1 + Math.floor(rnd() * 3), ph = rnd() * 6.3; g.strokeStyle = `rgba(48,20,4,${0.03 + rnd() * 0.09})`; g.lineWidth = 0.7 + rnd() * 2; g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, a + Math.sin(x / 1024 * 6.2832 * f + ph) * w); g.stroke(); }
    if (rnd() < 0.6) { const kx = 120 + rnd() * 780, ky = y + 40 + rnd() * 48; for (let r = 15; r > 2; r -= 3) { g.strokeStyle = 'rgba(48,20,4,.16)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(kx, ky, r * 1.9, r * 0.75, 0, 0, 7); g.stroke(); } }
    g.restore(); g.fillStyle = 'rgba(30,10,0,.42)'; g.fillRect(0, y, 1024, 2.5); g.fillStyle = 'rgba(255,240,215,.13)'; g.fillRect(0, y + 2.5, 1024, 2);
  }
  return c;
}

/** `quiet`: nothing here can be tapped (the big screen). `most`: no more pixels than this, for a TV's small chip. */
export function table3d(canvas, { theme, onTap = () => {}, quiet = false, most = 0 }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const small = Math.min(innerWidth, innerHeight) < 600, SHADE = small ? 1024 : 2048, SHEET = small ? 1024 : 2048, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const program = (vs, fs) => {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
  };
  const solid = program(VS, FS), depth = program(VS, DEPTH_FS), flat = program(MVS, MFS);

  /* the shapes, one buffer each; what stands on the table is a list of copies */
  const meshes = {};
  const mesh = kind => {
    if (meshes[kind]) return meshes[kind];
    const data = new Float32Array(SHAPES[kind]()), vao = gl.createVertexArray(), inst = gl.createBuffer(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at); });
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
    return (meshes[kind] = { vao, inst, size: data.length / 12, count: 0 });
  };
  const markVao = gl.createVertexArray(), markBuf = gl.createBuffer(); gl.bindVertexArray(markVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, markBuf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(1 + i, 1); }

  /* pictures: the wood, and one sheet for everything that is painted */
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const texture = (unit, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, wrap); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, small ? 2 : 6); return t; };
  texture(1, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, woodPicture(theme.wood)); gl.generateMipmap(gl.TEXTURE_2D);
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = SHEET; const pen = sheet.getContext('2d'); const sheetTex = texture(0, gl.CLAMP_TO_EDGE);
  let places = new Map(), sx = 0, sy = 0, row = 0, wet = true, full = false, again = false;
  const wipe = () => { places = new Map(); sx = sy = row = 0; pen.clearRect(0, 0, SHEET, SHEET); wet = true; };
  const place = t => {
    const had = places.get(t.key); if (had) return had;
    const k = SHEET / 2048, w = Math.round(t.w * k), h = Math.round(t.h * k), gap = 4;
    if (sx + w + gap > SHEET) { sx = 0; sy += row + gap; row = 0; } if (sy + h > SHEET) { full = true; return [0, 0, 0, 0]; }
    pen.save(); pen.translate(sx, sy); pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); pen.scale(k, k); t.draw(pen, t.w, t.h); pen.restore();
    const r = [(sx + 0.5) / SHEET, (sy + 0.5) / SHEET, (w - 1) / SHEET, (h - 1) / SHEET]; places.set(t.key, r); sx += w + gap; row = Math.max(row, h); wet = true; return r;
  };

  const bigTex = texture(3, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 180, 140, 255])); gl.generateMipmap(gl.TEXTURE_2D); let bigKey = '';
  const printed = t => { if (t.key !== bigKey) { const c = document.createElement('canvas'), k = small ? 0.75 : 1; c.width = Math.round(t.w * k); c.height = Math.round(t.h * k); const g = c.getContext('2d'); g.scale(k, k); t.draw(g, t.w, t.h); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, bigTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); bigKey = t.key; } return [0, 0, -3, 0]; };

  /* the lamp's shadows */
  const shadeTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shadeTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADE, SHADE);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const shadeBuf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadeBuf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadeTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const SUN = unit([-0.42, 1, -0.34]);

  /* the camera: where it is now and where it is going */
  // a narrow window looks down more steeply, so that the board still fills it
  const seat = () => { const a = canvas.clientWidth / (canvas.clientHeight || 1); return Math.max(theme.tilt || 0.82, Math.min(1.12, 1.12 - (a - 1) * 0.5)); }; // (a tall board asks for more: theme.tilt)
  const cam = { yaw: 0, tilt: seat(), zoom: 1, x: 0, z: 0 }, want = { ...cam };
  let scene = null, lost = false, dead = false, frame = 0, last = 0, now = {}, dist = 100, mid = 0;
  const FOV = 0.56, room = { across: 0, along: 0 }, stands = new Map(); // id -> { thing, at: [x,y,z,yaw,size], go }

  function aim() {
    const w = canvas.width || 1, h = canvas.height || 1, asp = w / h, [bx, bz] = scene ? scene.box : [40, 34];
    const at = (d, m) => { const e = [0, Math.sin(want.tilt) * d, Math.cos(want.tilt) * d + m]; const v = look(e, [0, 0, m], [0, 1, 0]); return mul(lens(FOV, asp, 5, 600), v.m); };
    const see = M => { let x = 0, lo = 9, hi = -9; for (const X of [-bx, bx]) for (const [Y, Z] of [[0, bz], [0, -bz], [4, -bz]]) { const W = M[3] * X + M[7] * Y + M[11] * Z + M[15], y = (M[1] * X + M[5] * Y + M[9] * Z + M[13]) / W; x = Math.max(x, Math.abs((M[0] * X + M[4] * Y + M[8] * Z + M[12]) / W)); lo = Math.min(lo, y); hi = Math.max(hi, y); } return { x, lo, hi }; };
    let d = 60, m = 0; for (let k = 0; k < 24; k++) { const s = see(at(d, m)); m -= (s.lo + s.hi) / 2 * d * 0.25; d *= 1 + (Math.max(s.x, (s.hi - s.lo) / 2) / 0.985 - 1) * 0.7; }
    dist = d; mid = m; const s = see(at(d, m)); room.across = s.x; room.along = (s.hi - s.lo) / 2;
  }
  /** A chair in front of a TV can't be moved: lean over a wide table until it fills the screen from top to bottom too. */
  const lean = () => { for (want.tilt = seat(); ; want.tilt += 0.03) { aim(); if (want.tilt > 1.08 || room.along > room.across) break; } };
  function eye() {
    const a = [cam.x + mid * Math.sin(cam.yaw), 0, cam.z + mid * Math.cos(cam.yaw)], d = dist / cam.zoom, c = Math.cos(cam.tilt) * d;
    const e = [a[0] + Math.sin(cam.yaw) * c, Math.sin(cam.tilt) * d, a[2] + Math.cos(cam.yaw) * c];
    now = { e, ...look(e, a, [0, 1, 0]), asp: canvas.width / canvas.height }; now.vp = mul(lens(FOV, now.asp, 4, 700), now.m); return now;
  }

  function size() {
    const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2, most ? Math.sqrt(most / (r.width * r.height || 1)) : 2), w = Math.round(r.width * k), h = Math.round(r.height * k); if (!w || !h) return false;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; if (quiet && scene && !moved) lean(); else aim(); } return true;
  }

  function paint(t) {
    frame = 0; if (dead || lost || !scene) return; if (!size()) return;
    const dt = Math.min(60, t - (last || t - 16)); last = t; let busy = false;
    for (const k of Object.keys(cam)) { const d = want[k] - cam[k]; if (Math.abs(d) > 0.0004) { cam[k] += d * (still ? 1 : 1 - Math.exp(-dt / 90)); busy = true; } else cam[k] = want[k]; }
    const lists = {}, signs = [];
    for (const [id, s] of stands) {
      if (s.go) {
        const q = Math.min(1, Math.max(0, (t - s.go.t0) / s.go.ms)), w = s.go.way, leg = w ? Math.min(w.length - 2, Math.floor(q * (w.length - 1))) : 0, p = w ? q * (w.length - 1) - leg : q, f = ease(p), a = w ? w[leg] : s.go.a, b = w ? w[leg + 1] : s.go.b; s.at = a.map((x, i) => x + (b[i] - x) * f); s.at[1] += Math.sin(p * Math.PI) * s.go.hop; busy = true;
        if (q >= 1) { s.at = s.go.b.slice(); s.go = null; if (s.gone) { stands.delete(id); continue; } }
      }
      const { thing: o } = s, r = o.tex ? (o.tex.big ? printed(o.tex) : place(o.tex)) : o.wood ? [0, 0, -1, 0] : o.water ? [0, 0, -2, 0] : [0, 0, 0, 0], z = s.at[4], S = o.scale || [1, 1, 1];
      if (o.badge && z > 0.6) signs.push(s.at[0], s.at[1] + o.badge.y * z, s.at[2], 0, o.badge.w * z / 2, o.badge.w * z / 2, -1, o.badge.lift * z, ...place(o.badge.tex));
      if (z > 0.01) (lists[o.kind] ||= []).push(s.at[0], s.at[1], s.at[2], s.at[3], z * S[0], z * S[1], z * S[2], 0, ...(o.rgb || [1, 1, 1]), 1, ...r);
    }
    const marks = []; for (const m of scene.marks) marks.push(m.x, m.y, m.z, 0, m.w / 2, m.d / 2, (m.alpha ?? 1) * (m.up ? -1 : 1), m.up ? m.up : m.yaw || 0, ...place(m.tex)); marks.push(...signs);
    // old scores and names have filled the sheet: clean it and paint this moment afresh (once, so it can never go round in circles)
    if (full) { full = false; if (!again) { again = true; wipe(); paint(t); again = false; return; } }
    const v = eye();
    if (wet) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheetTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); wet = false; }
    for (const k of new Set([...Object.keys(meshes), ...Object.keys(lists)])) { const M = mesh(k), L = lists[k]; M.count = L ? L.length / 16 : 0; if (L) { gl.bindBuffer(gl.ARRAY_BUFFER, M.inst); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.DYNAMIC_DRAW); } }
    const span = Math.max(...scene.box) * 1.42, light = mul(flatLens(span, 10, 260), look(SUN.map(x => x * 130), [0, 0, 0], [0, 0, 1]).m);
    const every = pg => { for (const M of Object.values(meshes)) if (M.count) { gl.bindVertexArray(M.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, M.size, M.count); } return pg; };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadeBuf); gl.viewport(0, 0, SHADE, SHADE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth.p); gl.uniformMatrix4fv(depth.u.uVP, false, light); every();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.07, 0.045, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(solid.p); const u = solid.u; gl.uniformMatrix4fv(u.uVP, false, v.vp); gl.uniformMatrix4fv(u.uLight, false, light); gl.uniform1i(u.uAtlas, 0); gl.uniform1i(u.uWood, 1); gl.uniform1i(u.uShade, 2); gl.uniform1i(u.uBoard, 3); gl.uniform1f(u.uPx, 1 / SHADE);
    gl.uniform3fv(u.uSun, SUN); gl.uniform3fv(u.uEye, v.e); gl.uniform3fv(u.uW1, rgb(theme.water[0])); gl.uniform3fv(u.uW2, rgb(theme.water[1])); every();
    if (marks.length) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.useProgram(flat.p); gl.uniformMatrix4fv(flat.u.uVP, false, v.vp); gl.uniform1i(flat.u.uAtlas, 0); gl.uniform3fv(flat.u.uR, v.r); gl.uniform3fv(flat.u.uU, v.u); gl.uniform3fv(flat.u.uE, v.e);
      gl.bindVertexArray(markVao); gl.bindBuffer(gl.ARRAY_BUFFER, markBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(marks), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, marks.length / 12); gl.depthMask(true);
    }
    if (busy) wake(); else last = 0;
  }
  const wake = () => { if (!frame && !dead) frame = requestAnimationFrame(paint); };

  function draw(next) {
    const t = performance.now(), first = !scene, had = scene && scene.box.join(); scene = next; if (first || had !== next.box.join()) { size(); if (quiet) { lean(); if (first) cam.tilt = want.tilt; } else aim(); }
    const seen = new Set(); let late = 0;
    for (const o of next.things) {
      seen.add(o.id); o.rgb = o.color ? rgb(o.color) : null; const b = [o.x, o.y || 0, o.z, o.yaw || 0, o.size ?? 1], s = stands.get(o.id);
      if (!s) { stands.set(o.id, { thing: o, at: b, go: null }); if (first || still || o.fixed) continue; const a = o.from ? [o.from[0], o.from[1], o.from[2], b[3] + (o.from[3] || 0), b[4]] : [b[0], b[1], b[2], b[3], 0]; const n = stands.get(o.id); n.at = a; n.go = { a, b, t0: t + 90 * late++, ms: o.from ? 620 : 320, hop: o.from ? 7 : 0 }; continue; }
      s.thing = o; s.gone = false; const to = s.go ? s.go.b : s.at;
      if (to.some((x, i) => Math.abs(x - b[i]) > 0.01)) { const far = Math.hypot(to[0] - b[0], to[2] - b[2]); if (still) { s.at = b; s.go = null; } else if (o.via && o.via.length) { const way = [s.at.slice(), ...o.via.map(([x, z]) => [x, b[1], z, b[3], b[4]]), b]; s.go = { a: way[0], b, way, t0: t, ms: Math.min(2600, 190 * (way.length - 1)), hop: 1.5 }; } else s.go = { a: s.at.slice(), b, t0: t + (far > 1 && !o.glide ? 80 * late++ : 0), ms: o.glide ? 900 : Math.min(760, 260 + far * 12), hop: o.glide || far < 0.6 ? 0 : Math.min(9, 2 + far * 0.22) }; }
    }
    for (const [id, s] of stands) if (!seen.has(id) && !s.gone) { if (still || s.thing.fixed) { stands.delete(id); continue; } s.gone = true; const a = s.at.slice(); s.go = { a, b: [a[0], a[1] - 1, a[2], a[3], 0], t0: t, ms: 320, hop: 0 }; }
    wake();
  }

  /* fingers and mouse: one drag turns the table, two pinch and tilt it, a tap plays */
  const down = new Map(); let moved = 0, pinch = null;
  const spotAt = e => {
    const r = canvas.getBoundingClientRect(), X = ((e.clientX - r.left) / r.width * 2 - 1) * Math.tan(FOV / 2) * now.asp, Y = (1 - (e.clientY - r.top) / r.height * 2) * Math.tan(FOV / 2);
    const d = unit([0, 1, 2].map(i => now.f[i] + now.r[i] * X + now.u[i] * Y)); let best = null, near = 1e9;
    for (const s of scene.spots) for (const y of s.tall ? [s.y + s.tall, s.y + s.tall / 2, s.y] : [s.y]) { const k = (y - now.e[1]) / d[1]; if (k <= 0) continue; const x = now.e[0] + d[0] * k - s.x, z = now.e[2] + d[2] * k - s.z; if (s.holds && !s.holds(x + s.x, z + s.z)) continue; const off = Math.hypot(x, z) / (y > s.y ? s.r * 0.55 : s.r); if (off < 1 && (k < near - 1.5 || (k < near + 1.5 && off < best.off))) { near = Math.min(near, k); best = { key: s.key, off }; } }
    return best;
  };
  const clamp = () => { want.tilt = Math.max(0.42, Math.min(1.53, want.tilt)); want.zoom = Math.max(0.75, Math.min(3.2, want.zoom)); const m = scene ? Math.max(...scene.box) * 0.8 : 30; want.x = Math.max(-m, Math.min(m, want.x)); want.z = Math.max(-m, Math.min(m, want.z)); wake(); };
  const slide = (dx, dy) => { const k = dist / want.zoom / canvas.clientHeight * 0.62, s = Math.sin(want.yaw), c = Math.cos(want.yaw); want.x -= (dx * c + dy * s) * k; want.z -= (-dx * s + dy * c) * k; };
  const on = {
    pointerdown(e) { down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 1) moved = 0; pinch = null; if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); },
    pointermove(e) {
      const a = down.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse' && scene) canvas.style.cursor = !quiet && spotAt(e) ? 'pointer' : 'grab'; return; }
      const dx = e.clientX - a[0], dy = e.clientY - a[1]; moved += Math.abs(dx) + Math.abs(dy); down.set(e.pointerId, [e.clientX, e.clientY]); if (moved < 6) return;
      if (down.size === 1) { if (e.buttons === 2 || e.shiftKey) slide(dx, dy); else { want.yaw -= dx * 0.007; if (e.pointerType === 'mouse') want.tilt += dy * 0.005; } } else {
        const [p, q] = [...down.values()], far = Math.hypot(p[0] - q[0], p[1] - q[1]), cx = (p[0] + q[0]) / 2, cy = (p[1] + q[1]) / 2;
        if (pinch) { want.zoom *= far / pinch[0]; if (Math.abs(far - pinch[0]) < 2 && want.zoom < 1.15) want.tilt += (cy - pinch[2]) * 0.008; else slide(cx - pinch[1], cy - pinch[2]); } pinch = [far || 1, cx, cy];
      } clamp();
    },
    pointerup(e) { const was = down.delete(e.pointerId); pinch = null; if (was && moved < 9 && !down.size && e.button === 0 && scene) { const s = spotAt(e); if (s) onTap(s.key); } },
    pointercancel(e) { down.delete(e.pointerId); pinch = null; },
    wheel(e) { if (!e.ctrlKey && !e.metaKey && document.activeElement !== canvas) return; e.preventDefault(); want.zoom *= Math.exp(-e.deltaY * 0.0014); clamp(); },
    contextmenu(e) { e.preventDefault(); },
    webglcontextlost(e) { e.preventDefault(); lost = true; canvas.dispatchEvent(new CustomEvent('table-lost')); },
  };
  for (const [k, f] of Object.entries(on)) canvas.addEventListener(k, f, k === 'wheel' ? { passive: false } : undefined);
  const watch = new ResizeObserver(wake); watch.observe(canvas);
  document.fonts?.ready.then(() => { if (!dead) { wipe(); bigKey = ''; wake(); } });

  return {
    draw,
    /** Straight down like a map, or back to your own chair. */
    view(k) { Object.assign(want, { yaw: 0, zoom: 1, x: 0, z: 0, tilt: k === 'top' ? 1.53 : seat() }); if (quiet && k !== 'top') lean(); const c = cam.yaw % 6.28318; cam.yaw = c > Math.PI ? c - 6.28318 : c < -Math.PI ? c + 6.28318 : c; aim(); clamp(); },
    zoom(k) { want.zoom *= k; clamp(); }, turn(a) { want.yaw += a; clamp(); },
    get top() { return want.tilt > 1.4; },
    /** Every piece and where it stands or is heading (for tests). */ pieces: () => [...stands].filter(([, s]) => !s.gone).map(([id, s]) => [id, ...(s.go ? s.go.b : s.at), s.thing.color]),
    /** What a tap there would pick. */ hit: e => spotAt(e)?.key ?? null,
    /** Where a place on the table is on the page (for tests, and for things that fly in from outside). */
    spot(x, y, z) { const M = now.vp; if (!M) return null; const w = M[3] * x + M[7] * y + M[11] * z + M[15], r = canvas.getBoundingClientRect(); return [r.left + ((M[0] * x + M[4] * y + M[8] * z + M[12]) / w + 1) / 2 * r.width, r.top + (1 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w) / 2 * r.height]; },
    destroy() { dead = true; cancelAnimationFrame(frame); watch.disconnect(); for (const [k, f] of Object.entries(on)) canvas.removeEventListener(k, f); if (!lost) gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
