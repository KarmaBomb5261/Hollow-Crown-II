// Shared rendering engine: renderer, post-processing, sky, terrain, foliage, water.
import * as THREE from 'three';
import { surface } from './textures.js';
import * as AS from './assets.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function hash(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, o = 5) {
  let s = 0, a = 1, f = 1, n = 0;
  for (let i = 0; i < o; i++) { s += a * vnoise(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}
export function ridge(x, y) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < 4; i++) { const n = 1 - Math.abs(vnoise(x * f + i * 31, y * f) * 2 - 1); s += n * n * a; a *= 0.5; f *= 2.1; }
  return s / 0.9375;
}
export function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- procedural textures ----------
const texCache = {};
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function detailTex(kind) {
  if (texCache[kind]) return texCache[kind];
  const S = 256, c = canvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S; let n;
    // tileable noise via wrapping the lattice
    const tn = (sx, sy, o) => { let s = 0, a = 1, f = 1, nn = 0; for (let k = 0; k < o; k++) { const p = sx * f, q = sy * f, P = 8 * f; const xi = Math.floor(u * P), yi = Math.floor(v * P), xf = u * P - xi, yf = v * P - yi; const uu = xf * xf * (3 - 2 * xf), vv = yf * yf * (3 - 2 * yf); const w = (X, Y) => hash(((X % P) + P) % P + k * 101 + p, ((Y % P) + P) % P + q); const A = w(xi, yi), B = w(xi + 1, yi), C = w(xi, yi + 1), D = w(xi + 1, yi + 1); s += a * (A + (B - A) * uu + (C - A) * vv + (A - B - C + D) * uu * vv); nn += a; a *= 0.5; f *= 2; } return s / nn; };
    switch (kind) {
      case 'fur': n = 0.55 + 0.45 * tn(0, 0, 4) * (0.6 + 0.4 * hash(i, Math.floor(j / 6))); break;
      case 'bark': n = 0.45 + 0.55 * (0.6 * hash(i >> 1, 3) + 0.4 * tn(5, 5, 4)); break;
      case 'cloth': n = 0.8 + 0.16 * tn(1, 1, 4) + ((i + j) % 2 ? 0.025 : -0.025) + 0.03 * Math.sin(u * 6.283 * 3 + tn(2, 1, 2) * 4); break;
      case 'metal': n = 0.82 + 0.06 * hash(3, j >> 1) + 0.12 * tn(2, 2, 3); break;
      case 'stone': n = 0.52 + 0.4 * tn(4, 4, 5); n *= 0.86 + 0.14 * tn(9, 9, 3); n -= 0.12 * Math.max(0, 1 - Math.abs(tn(11, 3, 2) - 0.5) * 40); break;
      case 'scales': { const cx = (u * 16) % 1, cy = ((v * 16) + (Math.floor(u * 16) % 2) * 0.5) % 1; const r = Math.hypot(cx - 0.5, cy - 0.3); n = 0.55 + 0.4 * (1 - clamp(r * 1.6, 0, 1)) + 0.05 * tn(6, 6, 2); break; }
      case 'grass': n = 0.62 + 0.38 * tn(7, 7, 5) * (0.75 + 0.25 * hash(i, j)); break;
      case 'sand': n = 0.82 + 0.1 * tn(8, 8, 4) + 0.08 * Math.sin(v * 60 + tn(1, 2, 2) * 8); break;
      case 'stripes': n = (Math.floor(v * 12) % 2) ? 0.95 : 0.5; break;
      case 'tiger': n = Math.sin(u * 30 + tn(3, 3, 3) * 10) > 0.4 ? 0.25 : 0.95; break;
      default: n = 0.85 + 0.15 * tn(0, 3, 4); // skin
    }
    n = clamp(n, 0, 1) * 255; const k = (j * S + i) * 4; d[k] = d[k + 1] = d[k + 2] = n; d[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (texCache[kind] = t);
}
export function leafTex(kind = 'oak') {
  const key = 'leaf-' + kind; if (texCache[key]) return texCache[key];
  const S = 256, c = canvas(S, S), x = c.getContext('2d'), r = rng(kind.length * 99);
  if (kind === 'pine') { // a drooping fir bough: main twig, side twigs, dense needles darker toward the inside
    const S2 = 512, c2 = canvas(S2, S2), y2 = c2.getContext('2d'); const twig = (x0, y0, x1, y1, w) => { y2.strokeStyle = '#3a2818'; y2.lineWidth = w; y2.beginPath(); y2.moveTo(x0, y0); y2.lineTo(x1, y1); y2.stroke(); };
    const needles = (x0, y0, x1, y1, len, n) => { for (let k = 0; k < n; k++) { const t = r(), px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, ang = Math.atan2(y1 - y0, x1 - x0), sd = r() < 0.5 ? -1 : 1, a = ang + sd * (0.9 + r() * 0.5), L = len * (0.6 + r() * 0.5) * (1 - t * 0.4), l = 0.55 + r() * 0.6 + t * 0.2;
      y2.strokeStyle = `rgb(${(26 * l) | 0},${(62 * l) | 0},${(44 * l) | 0})`; y2.lineWidth = 1.2 + r() * 0.8; y2.beginPath(); y2.moveTo(px, py); y2.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); y2.stroke(); } };
    twig(S2 / 2, S2, S2 / 2, S2 * 0.03, 5);
    for (let k = 0; k < 13; k++) { const t = 0.06 + k * 0.07, y = S2 - t * S2, sp = (1 - t) * S2 * 0.42; for (const sd of [-1, 1]) { const ex = S2 / 2 + sd * sp, ey = y - sp * 0.55; twig(S2 / 2, y, ex, ey, 2.5); needles(S2 / 2, y, ex, ey, 22, 140); } }
    needles(S2 / 2, S2, S2 / 2, S2 * 0.03, 26, 260);
    const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace; t2.anisotropy = 4; return (texCache[key] = t2);
  } else for (let i = 0; i < (kind === 'palm' ? 40 : 420); i++) {
    const px = 14 + r() * (S - 28), py = 14 + r() * (S - 28), d = Math.hypot(px - S / 2, py - S / 2);
    if (d > S * 0.47) continue;
    const sh = 0.55 + 0.45 * (1 - py / S) + (r() - 0.5) * 0.3, l = (38 + r() * 30) * sh, g = (105 + r() * 75) * sh, autumn = r() < 0.05;
    x.fillStyle = autumn ? `rgb(${(140 * sh) | 0},${(120 * sh) | 0},${(40 * sh) | 0})` : `rgb(${l | 0},${g | 0},${(l * 0.5) | 0})`;
    x.save(); x.translate(px, py); x.rotate(r() * 6.28);
    const L = kind === 'palm' ? 60 : 8 + r() * 5, W = kind === 'palm' ? 5 : 4 + r() * 2;
    x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -W * 1.4, L, 0); x.quadraticCurveTo(0, W * 1.4, -L, 0); x.fill();
    x.strokeStyle = 'rgba(15,35,8,.45)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-L, 0); x.lineTo(L, 0); x.stroke(); x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (texCache[key] = t);
}
function cloudTex() {
  if (texCache.cloud) return texCache.cloud;
  const W = 512, H = 256, c = canvas(W, H), x = c.getContext('2d'), img = x.createImageData(W, H), d = img.data;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = (i / W) * Math.PI * 2, rr = 3;
    let n = fbm(Math.cos(a) * rr + 10, Math.sin(a) * rr + j / 28, 6);
    n = smooth(0.48, 0.75, n) * smooth(0, 0.35, j / H) * (1 - smooth(0.85, 1, j / H));
    const k = (j * W + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = n * 235;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return (texCache.cloud = t);
}
function waterNormals() {
  if (texCache.wn) return texCache.wn;
  const S = 256, c = canvas(S, S), x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
  const h = (i, j) => Math.sin(i * 0.15 + Math.sin(j * 0.07) * 2) + Math.sin(j * 0.21 + i * 0.05) * 0.6 + hash(i >> 2, j >> 2) * 0.3;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = h(i + 1, j) - h(i - 1, j), dy = h(i, j + 1) - h(i, j - 1), k = (j * S + i) * 4;
    d[k] = 128 + dx * 40; d[k + 1] = 128 + dy * 40; d[k + 2] = 255; d[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (texCache.wn = t);
}

export function mat(kind, color, o = {}) {
  const T = surface(kind);
  // Skin, cloth and fur get a physical material: sheen gives soft fabric highlights and a warm rim on skin.
  const phys = kind === 'skin' || kind === 'cloth' || kind === 'fur';
  const ns = Math.max(0.15, Math.min(2.5, (o.bump ?? 2) / 2));
  const m = new (phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({
    color, map: T.map, normalMap: T.normalMap, normalScale: new THREE.Vector2(ns, ns), roughnessMap: T.roughnessMap,
    roughness: Math.min(1, (o.r ?? 0.8) / T.avgR), metalness: o.m ?? 0,
    emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide,
    flatShading: !!o.flat, transparent: !!o.transparent, opacity: o.opacity ?? 1,
  });
  if (phys) {
    if (kind === 'skin') { m.sheen = 0.35; m.sheenRoughness = 0.5; m.sheenColor = new THREE.Color(color).lerp(new THREE.Color(0xff6040), 0.5); m.clearcoat = 0.06; m.clearcoatRoughness = 0.6; m.normalScale.setScalar(Math.min(ns, 0.5)); }
    else { m.sheen = kind === 'fur' ? 0.8 : 0.55; m.sheenRoughness = 0.85; m.sheenColor = new THREE.Color(color).multiplyScalar(1.6); }
  }
  m.envMapIntensity = (o.m ?? 0) > 0.5 ? 1 : 0.45; // sky light fills less, so sun and shade read clearly
  if (o.rep) { for (const k of ['map', 'normalMap', 'roughnessMap']) { m[k] = m[k].clone(); m[k].repeat.set(o.rep, o.rep); m[k].needsUpdate = true; } }
  return m;
}

// Terrain: the ground colour comes from the vertex colours; the shader lays detailed grass, earth, sand, rock and snow
// textures over it, chosen by slope and by that colour, each sampled at two scales so no tiling shows, with relief from their normal maps.
// `ground` (from city.js) draws the streets: { uni, glsl, apply }.
export function terrainMaterial(ground = null) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, vertexColors: true, envMapIntensity: 0.45 });
  const L = ['grass', 'tdirt', 'trock', 'tsnow', 'sand', 'pave'].map(k => surface(k));
  m.onBeforeCompile = sh => {
    const names = ['Gr', 'Di', 'Ro', 'Sn', 'Sa', 'Pv']; Object.assign(sh.uniforms, ground?.uni);
    names.forEach((n, i) => { sh.uniforms['c' + n] = { value: L[i].map }; sh.uniforms['n' + n] = { value: L[i].normalMap }; });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; attribute float aRd; varying float vRd;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(position, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * normal); vRd = aRd;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP; varying vec3 vWN;
${names.map(n => `uniform sampler2D c${n}; uniform sampler2D n${n};`).join('\n')}
vec4 tW; vec3 tN; float gCity = 0.0, gLamp = 0.0, gWet = 0.0, gMir = 0.0; vec3 gRef = vec3(0.0);
${ground?.glsl ?? ''}
vec4 two(sampler2D t, vec2 p) { return mix(texture2D(t, p * 0.25), texture2D(t, p * 0.043), 0.35); }
vec3 twoN(sampler2D t, vec2 p) { return (texture2D(t, p * 0.25).xyz * 2.0 - 1.0) * 0.7 + (texture2D(t, p * 0.043).xyz * 2.0 - 1.0) * 0.3; }`)
      .replace('#include <map_fragment>', `
{ vec3 vc = vColor.rgb; float lum = dot(vc, vec3(0.3, 0.59, 0.11));
  float rock = smoothstep(0.17, 0.33, 1.0 - vWN.y);
  float snow = smoothstep(0.62, 0.78, min(vc.r, vc.b)) * (1.0 - rock);
  float brown = smoothstep(0.0, 0.1, vc.r - vc.g);
  float sand = brown * smoothstep(0.38, 0.52, lum) * (1.0 - snow);
  float dirt = brown * (1.0 - sand) * (1.0 - snow);
  float grass = max(0.0, 1.0 - dirt - sand - snow);
  vec2 p = vWP.xz;
  vec4 g = two(cGr, p), d = two(cDi, p), sa = two(cSa, p), s = two(cSn, p);
  vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec4 r = texture2D(cRo, vWP.zy * 0.2) * bw.x + texture2D(cRo, vWP.xz * 0.2) * bw.y + texture2D(cRo, vWP.xy * 0.2) * bw.z;
  vec4 ground = g * grass + d * dirt + sa * sand + s * snow;
  tW = mix(ground, r, rock);
  vec3 ng = twoN(nGr, p) * grass + twoN(nDi, p) * dirt + twoN(nSa, p) * sand + twoN(nSn, p) * snow;
  vec3 nr = (texture2D(nRo, vWP.xz * 0.2).xyz * 2.0 - 1.0);
  tN = mix(ng, nr, rock);
  float macro = 0.85 + 0.3 * texture2D(cGr, p * 0.007).g;
  diffuseColor.rgb *= tW.rgb * 1.55 * macro; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${ground?.apply ?? ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(roughness, 0.55, gWet), 0.09, gMir);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.66, 0.36) * gLamp * 2.6 + gRef;')
      .replace('#include <normal_fragment_maps>', `
{ vec3 nw = normalize(vWN + vec3(tN.x, 0.0, tN.y) * 0.9 * (1.0 - gCity * 0.8) * (1.0 - gMir)); normal = normalize((viewMatrix * vec4(nw, 0.0)).xyz); }`);
  };
  m.customProgramCacheKey = () => 'terrain-city-2';
  return m;
}

// ---------- renderer and post ----------
export function makeRenderer(canvasEl, w, h, opts = {}) {
  const r = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, preserveDrawingBuffer: !!opts.preserve, powerPreference: 'high-performance' });
  r.setPixelRatio(opts.pixelRatio ?? Math.min(devicePixelRatio, 1.5));
  r.setSize(w, h, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.5;
  return r;
}
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.18 }, warm: { value: 0.03 }, vig: { value: 0.32 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float sat,warm,vig;varying vec2 vUv;
  void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,sat);
  c.r+=warm;c.b-=warm*.6;float d=distance(vUv,vec2(.5));c.rgb*=1.-vig*smoothstep(.35,.85,d);gl_FragColor=c;}`,
};
// Draws the scene once with smoothed edges, then hands the picture on. When soft shading is on, the depth of the same
// picture is used to darken corners, the undersides of cars and where things meet the ground.
const QUAD_V = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const SHADE_F = `uniform sampler2D tDepth;uniform vec2 px;uniform mat4 pInv,pMat;varying vec2 vUv;
vec3 at(vec2 u){u=(floor(u/px+.01)+.5)*px;vec4 p=pInv*vec4(vec3(u,texture2D(tDepth,u).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 p=at(vUv);if(-p.z>70.){gl_FragColor=vec4(1.);return;}
  vec3 r=at(vUv+vec2(px.x,0.))-p,l=p-at(vUv-vec2(px.x,0.)),u=at(vUv+vec2(0.,px.y))-p,d=p-at(vUv-vec2(0.,px.y));
  vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
  float a=6.2832*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),R=.9,o=0.,rs=min(.14,.5*R*pMat[1][1]/-p.z);
  for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=a+float(i)*2.39996;vec2 q=vUv+vec2(cos(t)*pMat[0][0]/pMat[1][1],sin(t))*rs*sqrt(f);
    if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 v=at(q)-p;float d2=dot(v,v),h=dot(v,n)/sqrt(d2+1e-5);o+=max(0.,h-.12)*max(0.,1.-d2/(R*R));}
  float k=clamp(1.-o*.27,0.,1.);gl_FragColor=vec4(mix(k*k,1.,max(smoothstep(45.,70.,-p.z),1.-smoothstep(.9,1.4,-p.z))));}`;
const COPY_F = `uniform sampler2D tDiffuse,tShade,tDepth;uniform vec2 spx;uniform float shade,near,far;varying vec2 vUv;
float z(vec2 u){float d=texture2D(tDepth,u).x*2.-1.;return 2.*near*far/(far+near-d*(far-near));}
void main(){vec4 c=texture2D(tDiffuse,vUv);bool bad=!(c.r==c.r&&c.g==c.g&&c.b==c.b)||c.r>65000.||c.g>65000.||c.b>65000.;
  if(bad)c=vec4(0.,0.,0.,1.);c.rgb=min(c.rgb,vec3(64.));
  if(shade>.5){float z0=z(vUv),s=0.,w=1e-4;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=vUv+(vec2(x,y)+.5)*spx;float k=max(0.,1.-abs(z(q)-z0)/(.12+z0*.03));s+=texture2D(tShade,q).r*k;w+=k;}
    float a=w>.01?s/w:1.;c.rgb*=mix(a,1.,smoothstep(1.5,5.,max(c.r,max(c.g,c.b))));}
  gl_FragColor=c;}`;
class ScenePass extends Pass {
  constructor(scene, camera) { super(); this.scene = scene; this.camera = camera; this.samples = 4; this.shade = false; this.w = this.h = 2; this.rt = this.sh = null;
    const mk = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: QUAD_V, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false }), U = v => ({ value: v });
    this.mS = mk(SHADE_F, { tDepth: U(null), px: U(new THREE.Vector2()), pInv: U(new THREE.Matrix4()), pMat: U(new THREE.Matrix4()) });
    this.mC = mk(COPY_F, { tDiffuse: U(null), tShade: U(null), tDepth: U(null), spx: U(new THREE.Vector2()), shade: U(0), near: U(0.1), far: U(1000) }); this.quad = new FullScreenQuad(this.mC); }
  free() { this.rt?.depthTexture?.dispose(); this.rt?.dispose(); this.sh?.dispose(); this.rt = this.sh = null; const C = this.mC.uniforms; C.tDiffuse.value = C.tShade.value = C.tDepth.value = this.mS.uniforms.tDepth.value = null; }
  setSize(w, h) { this.w = Math.max(2, Math.floor(w)); this.h = Math.max(2, Math.floor(h)); this.free(); }
  set(samples, shade) { if (samples === this.samples && shade === this.shade) return; this.samples = samples; this.shade = shade; this.free(); }
  build(r) { const o = { type: THREE.HalfFloatType, samples: Math.min(this.samples, r.capabilities.maxSamples || 0) }; if (this.shade) { o.depthTexture = new THREE.DepthTexture(this.w, this.h, THREE.UnsignedIntType); o.depthTexture.format = THREE.DepthFormat; }
    this.rt = new THREE.WebGLRenderTarget(this.w, this.h, o); if (this.shade) this.sh = new THREE.WebGLRenderTarget(Math.ceil(this.w / 2), Math.ceil(this.h / 2), { depthBuffer: false }); }
  render(r, write) { if (!this.rt) this.build(r); const auto = r.autoClear, C = this.mC.uniforms, cam = this.camera; r.autoClear = true; r.setRenderTarget(this.rt); r.render(this.scene, cam);
    if (this.shade) { const S = this.mS.uniforms; S.tDepth.value = this.rt.depthTexture; S.px.value.set(1 / this.w, 1 / this.h); S.pInv.value.copy(cam.projectionMatrixInverse); S.pMat.value.copy(cam.projectionMatrix); this.quad.material = this.mS; r.setRenderTarget(this.sh); this.quad.render(r); C.tShade.value = this.sh.texture; C.tDepth.value = this.rt.depthTexture; C.spx.value.set(1 / this.sh.width, 1 / this.sh.height); C.near.value = cam.near; C.far.value = cam.far; }
    C.shade.value = this.shade ? 1 : 0; C.tDiffuse.value = this.rt.texture; this.quad.material = this.mC; r.setRenderTarget(this.renderToScreen ? null : write); this.quad.render(r); r.autoClear = auto; }
}
export function makePost(renderer, scene, camera, w, h) {
  const composer = new EffectComposer(renderer), main = new ScenePass(scene, camera);
  composer.addPass(main);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.4, 0.45, 3.0), size = bloom.setSize.bind(bloom); let half = 1; bloom.setSize = (W, H) => size(W * half, H * half);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);
  composer.setSize(w, h);
  return { composer, bloom, grade, main, setSize: (W, H) => composer.setSize(W, H), setRatio: p => composer.setPixelRatio(p), glowSize: k => { half = k; },
    // The neon glow: gentle by day, strong after dark. `n` runs from 0 (noon) to 1 (night).
    night(n) { bloom.threshold = lerp(3, 1.05, n); bloom.strength = lerp(0.4, 0.55, n); bloom.radius = lerp(0.45, 0.5, n); grade.uniforms.warm.value = lerp(0.03, -0.012, n); } };
}

// ---------- sky, sun, clouds, stars ----------
export function makeSkyRig(scene, renderer) {
  // After dark the sky is painted a deep blue, a little lighter where the lights of the city reach it.
  const nightU = { uDark: { value: 0 } }, blue = k => { const m = k.material; m.uniforms.uDark = nightU.uDark; m.fragmentShader = 'uniform float uDark;\n' + m.fragmentShader.replace('gl_FragColor = vec4( retColor, 1.0 );', 'float hy = clamp(normalize(vWorldPosition - cameraPosition).y, 0.0, 1.0); gl_FragColor = vec4(mix(retColor, mix(vec3(0.042, 0.085, 0.18), vec3(0.006, 0.014, 0.04), pow(hy, 0.45)), uDark), 1.0);'); };
  const sky = new Sky(); sky.scale.setScalar(4000); scene.add(sky); blue(sky);
  const su = sky.material.uniforms;
  su.turbidity.value = 2.2; su.rayleigh.value = 3.0; su.mieCoefficient.value = 0.003; su.mieDirectionalG.value = 0.85;
  const envScene = new THREE.Scene(); const envSky = new Sky(); envSky.scale.setScalar(100); envScene.add(envSky); blue(envSky);
  const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;

  const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x5a5030, 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 4.2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 500;
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  const clouds = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: cloudTex(), transparent: true, opacity: 0.7, depthWrite: false, fog: false, side: THREE.BackSide }));
  clouds.renderOrder = -1; scene.add(clouds);

  const sg = new THREE.BufferGeometry(), sp = [], r = rng(5);
  for (let i = 0; i < 2500; i++) { const a = r() * 6.283, b = Math.asin(r()), R = 1700; sp.push(Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R, Math.sin(a) * Math.cos(b) * R); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false }));
  scene.add(stars);

  const dir = new THREE.Vector3(), fogDay = new THREE.Color(0x8fb2d8), fogDusk = new THREE.Color(0xd59a6a), fogNight = new THREE.Color(0x18305c), tmp = new THREE.Color();
  const rig = {
    sky, sun, hemi, clouds, stars, dir, dayF: 1,
    // hour: 0..24. Sun rises in the east (+x), sets in the west.
    setHour(hour, opts = {}) {
      const a = ((hour - 6) / 24) * Math.PI * 2;
      dir.set(Math.cos(a), Math.sin(a), -0.35).normalize();
      if (opts.azimuth) dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), opts.azimuth);
      su.sunPosition.value.copy(dir); envSky.material.uniforms.sunPosition.value.copy(dir);
      const dayF = smooth(-0.08, 0.25, dir.y), dusk = smooth(0.35, 0.02, Math.abs(dir.y)) * smooth(-0.12, 0.02, dir.y);
      rig.dayF = dayF; nightU.uDark.value = 1 - smooth(-0.12, 0.03, dir.y);
      if (dir.y > -0.05) { sun.color.setHSL(0.1, 0.6, lerp(0.62, 0.92, smooth(0, 0.4, dir.y))); sun.intensity = 5.5 * smooth(-0.05, 0.12, dir.y); }
      else { sun.color.set(0xa8c4ff); sun.intensity = 2.6; } // moonlight: bright enough to find your way
      hemi.intensity = lerp(0.6, 1.05, dayF); hemi.color.setHSL(0.6, 0.45, lerp(0.58, 0.82, dayF));
      tmp.copy(fogNight).lerp(fogDay, dayF).lerp(fogDusk, dusk * 0.7);
      if (scene.fog) scene.fog.color.copy(tmp);
      clouds.material.color.copy(tmp).lerp(new THREE.Color(0xffffff), dayF * 0.6);
      stars.material.opacity = 1 - smooth(-0.2, 0.05, dir.y);
      return rig;
    },
    follow(p) {
      const d = dir.y > -0.05 ? dir : tmpV.copy(dir).negate().setY(Math.abs(dir.y) + 0.3).normalize();
      sun.position.copy(p).addScaledVector(d, 200); sun.target.position.copy(p);
      clouds.position.set(p.x, 0, p.z); stars.position.set(p.x, 0, p.z); sky.position.set(p.x, 0, p.z);
    },
    updateEnv() { envRT?.dispose(); envRT = pmrem.fromScene(envScene); return envRT.texture; },
  };
  const tmpV = new THREE.Vector3();
  return rig;
}

// ---------- terrain ----------
export const PALETTES = {
  vale: { grass: 0x55752e, grass2: 0x7c8f3a, dirt: 0x6e5a3a, rock: 0x77746e, snow: 0xc8d0da, sand: 0xbfae80, snowLine: 48 },
  desert: { grass: 0xc9a16a, grass2: 0xd8b57a, dirt: 0xa77a4a, rock: 0x9b6a48, snow: 0xd8b57a, sand: 0xd9bd86, snowLine: 999 },
  jungle: { grass: 0x3f6e2a, grass2: 0x5a8a2e, dirt: 0x5a4a2a, rock: 0x6a6a5a, snow: 0x3f6e2a, sand: 0x8a7a50, snowLine: 999 },
};
export function buildTerrain(scene, { size, seg, H, palette = 'vale', water = null, dirtFn = null, rep = 90 }) {
  const P = PALETTES[palette];
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
  g.computeVertexNormals();
  const nor = g.attributes.normal, cols = new Float32Array(pos.count * 3);
  const C = k => new THREE.Color(P[k]); const cg = C('grass'), cg2 = C('grass2'), cd = C('dirt'), cr = C('rock'), cs = C('snow'), csa = C('sand');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), slope = 1 - nor.getY(i), n = fbm(x * 0.03, z * 0.03, 3);
    c.copy(cg).lerp(cg2, smooth(0.3, 0.7, n));
    c.lerp(cd, smooth(0.62, 0.75, fbm(x * 0.06 + 4, z * 0.06, 2)) * 0.45);
    if (water != null) c.lerp(csa, smooth(water + 1.6, water + 0.2, y));
    if (dirtFn) c.lerp(cd, dirtFn(x, z));
    c.lerp(cr, smooth(0.16, 0.32, slope));
    c.lerp(cs, smooth(P.snowLine - 6, P.snowLine + 6, y + n * 10) * (1 - smooth(0.45, 0.65, slope)));
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = mat(palette === 'desert' ? 'sand' : 'grass', 0xffffff, { rep, r: 0.95 }); m.bumpMap = null;
  m.vertexColors = true;
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
  return mesh;
}
export function normalAt(H, x, z, out = new THREE.Vector3()) {
  const e = 0.8; return out.set(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize();
}
export function buildWater(scene, size, y, envTex) {
  const wn = waterNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0x1f4656, roughness: 0.06, metalness: 0.35, normalMap: wn, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.9, envMap: envTex || null, envMapIntensity: 1.2 });
  m.normalMap.repeat.set(size / 12, size / 12);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); w.rotation.x = -Math.PI / 2; w.position.y = y; w.receiveShadow = true;
  scene.add(w); return w;
}

// ---------- foliage ----------
function domeNormals(g, cy) { const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i), (p.getY(i) - cy) * 1.2 + 0.6, p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; }
function cards(n, radius, cy, spread, r, sizeMin, sizeMax) {
  const gs = [];
  for (let i = 0; i < n; i++) {
    const s = lerp(sizeMin, sizeMax, r()); const p = new THREE.PlaneGeometry(s, s);
    p.rotateY(r() * Math.PI); p.rotateX((r() - 0.5) * 1.2);
    const a = r() * 6.283, d = Math.sqrt(r()) * radius;
    p.translate(Math.cos(a) * d, cy + (r() - 0.5) * spread, Math.sin(a) * d);
    gs.push(p);
  }
  return mergeGeometries(gs);
}
function branchGeo(r) {
  const gs = [];
  const trunk = new THREE.CylinderGeometry(0.22, 0.42, 4.2, 8); trunk.translate(0, 2.1, 0); gs.push(trunk);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.CylinderGeometry(0.06, 0.14, 2.2, 5); b.translate(0, 1.1, 0);
    b.rotateZ(0.7 + r() * 0.4); b.rotateY(i * 1.3 + r()); b.translate(0, 3 + r() * 1.2, 0); gs.push(b);
  }
  return mergeGeometries(gs);
}
export function treeKit() {
  const r = rng(11);
  const bark = mat('bark', 0x5a4a3a, { rep: 1, bump: 3 });
  const leafM = new THREE.MeshStandardMaterial({ map: leafTex('oak'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xffffff });
  const needle = new THREE.MeshStandardMaterial({ map: leafTex('pine'), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9, color: 0xffffff });
  const oakTrunk = branchGeo(r);
  const oakLeaf = domeNormals(mergeGeometries([cards(34, 2.5, 5.6, 2.4, r, 2.0, 3.0), cards(18, 1.7, 7.2, 1.4, r, 1.8, 2.6), cards(14, 2.9, 4.4, 1.2, r, 1.8, 2.4)]), 5.8);
  const pineTrunk = new THREE.CylinderGeometry(0.08, 0.3, 8.2, 9); pineTrunk.translate(0, 4.1, 0);
  // fir boughs: rings of drooping branch cards, smaller toward the top
  const tiers = []; for (let i = 0; i < 15; i++) { const f = i / 14, len = 2.9 * (1 - f) + 0.45, y = 0.9 + i * 0.5, n = Math.round(9 - f * 4);
    for (let k = 0; k < n; k++) { const p = new THREE.PlaneGeometry(len * 0.95, len); p.translate(0, len / 2, 0); p.rotateX(-Math.PI / 2 - 0.5 - (r() - 0.5) * 0.25); p.rotateY(k / n * Math.PI * 2 + i * 0.9 + r() * 0.3); p.translate(0, y, 0); tiers.push(p); } }
  { const p = new THREE.PlaneGeometry(0.9, 1.6); p.translate(0, 8.1, 0); tiers.push(p, p.clone().rotateY(Math.PI / 3), p.clone().rotateY(-Math.PI / 3)); }
  const pineLeaf = domeNormals(mergeGeometries(tiers), 4.5);
  const palmTrunk = new THREE.CylinderGeometry(0.16, 0.26, 6.5, 6); palmTrunk.translate(0, 3.25, 0);
  const pl = []; for (let i = 0; i < 9; i++) { const p = new THREE.PlaneGeometry(4.2, 1.2); p.translate(2.1, 0, 0); p.rotateZ(-0.45); p.rotateY(i * 0.7); p.translate(0, 6.4, 0); pl.push(p); }
  const palmLeaf = mergeGeometries(pl);
  const palmM = new THREE.MeshStandardMaterial({ map: leafTex('palm'), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 });
  const rockG = new THREE.IcosahedronGeometry(1, 3); const rp = rockG.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), z = rp.getZ(i), k = 1 + (fbm(x * 1.7 + 3, z * 1.7 + y * 1.3, 4) - 0.5) * 0.55; rp.setXYZ(i, x * k, Math.max(-0.35, y * k * 0.72), z * k); }
  rockG.deleteAttribute('normal'); let rg2 = mergeVertices(rockG); rg2.computeVertexNormals();
  let rockM = mat('stone', 0x8a8780, { rep: 1, bump: 4 });
  // a scanned boulder when it loaded
  if (AS.has('rock_07')) { rg2 = AS.rockGeo('rock_07'); rockM = AS.asset('rock_07').mat; }
  return { bark, leafM, needle, oakTrunk, oakLeaf, pineTrunk, pineLeaf, palmTrunk, palmLeaf, palmM, rockG: rg2, rockM };
}
// list: [{x,y,z,s,r,type}] type: 'oak'|'pine'|'palm'|'rock'
export function placeFoliage(scene, list, kit = treeKit()) {
  const groups = { oak: [], pine: [], palm: [], rock: [] };
  for (const t of list) groups[t.type].push(t);
  const d = new THREE.Object3D(), col = new THREE.Color(), out = [];
  const make = (geo, m, arr, shadow = true, tint = null) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(geo, m, arr.length);
    arr.forEach((t, i) => {
      d.position.set(t.x, t.y - 0.2, t.z); d.rotation.set(0, t.r, 0); d.scale.setScalar(t.s); if (t.type === 'rock') d.scale.set(t.s, t.s * 0.8, t.s * 1.1);
      d.updateMatrix(); im.setMatrixAt(i, d.matrix);
      if (tint) { col.setHSL(tint[0] + (hash(i, 1) - 0.5) * 0.06, tint[1], tint[2] + (hash(i, 2) - 0.5) * 0.12); im.setColorAt(i, col); }
    });
    im.castShadow = shadow; im.receiveShadow = true; scene.add(im); out.push(im);
  };
  make(kit.oakTrunk, kit.bark, groups.oak); make(kit.oakLeaf, kit.leafM, groups.oak, true, [0.25, 0.45, 0.62]);
  make(kit.pineTrunk, kit.bark, groups.pine); make(kit.pineLeaf, kit.needle, groups.pine, true, [0.33, 0.35, 0.5]);
  make(kit.palmTrunk, kit.bark, groups.palm); make(kit.palmLeaf, kit.palmM, groups.palm, true, [0.22, 0.4, 0.6]);
  make(kit.rockG, kit.rockM, groups.rock, true, [0.1, 0.05, 0.62]);
  return out;
}
export function makeGrass(scene, count, color = 0x86a848) {
  // thin tapered blades, dark at the root and sunlit at the tip, a few dry ones among them
  const S = 256, c = canvas(S, S), x = c.getContext('2d'), r = rng(3);
  for (let i = 0; i < 300; i++) { const bx = 6 + r() * (S - 12), h = S * (0.35 + r() * 0.65), w = 0.7 + r() * 1.4, lean = (r() - 0.5) * 60, dry = r() < 0.1;
    const gr = x.createLinearGradient(0, S, 0, S - h), l = 0.75 + r() * 0.5;
    gr.addColorStop(0, `rgb(${(28 * l) | 0},${(48 * l) | 0},${(14 * l) | 0})`); gr.addColorStop(0.6, dry ? `rgb(${(150 * l) | 0},${(140 * l) | 0},${(70 * l) | 0})` : `rgb(${(90 * l) | 0},${(150 * l) | 0},${(45 * l) | 0})`); gr.addColorStop(1, dry ? `rgb(${(200 * l) | 0},${(185 * l) | 0},${(110 * l) | 0})` : `rgb(${(150 * l) | 0},${(200 * l) | 0},${(80 * l) | 0})`);
    x.fillStyle = gr; x.beginPath(); x.moveTo(bx - w, S); x.quadraticCurveTo(bx - w * 0.5 + lean * 0.3, S - h * 0.6, bx + lean, S - h); x.quadraticCurveTo(bx + w * 0.5 + lean * 0.3, S - h * 0.6, bx + w, S); x.closePath(); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const gs = []; for (let i = 0; i < 3; i++) { const p = new THREE.PlaneGeometry(0.9, 0.6); p.translate(0, 0.3, 0); p.rotateY(i * 1.05); gs.push(p); }
  const geo = mergeGeometries(gs); { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); } // lit like the ground beneath
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, side: THREE.DoubleSide, color: 0xffffff, roughness: 0.9, envMapIntensity: 0.5 });
  const gc = new THREE.Color(color), tc = [0, 0, 0];
  m.onBeforeCompile = s => {
    s.uniforms.uTime = { value: 0 }; m.userData.shader = s;
    s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp0 = instanceMatrix * vec4(0.,0.,0.,1.);
      float hh = position.y;
      transformed.x += sin(uTime*1.8 + wp0.x*.4 + wp0.z*.25) * hh * .22;
      transformed.z += cos(uTime*1.4 + wp0.z*.35) * hh * .14;`);
  };
  const im = new THREE.InstancedMesh(geo, m, count); im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im);
  const d = new THREE.Object3D();
  return {
    mesh: im,
    // place tufts in a disc around (cx,cz); ok(x,z) decides where grass grows
    // colorAt(x, z, out) gives the ground colour there, so each tuft matches the land it grows from
    place(cx, cz, radius, H, ok, step = 0.9, colorAt = null) {
      let n = 0; const x0 = Math.floor((cx - radius) / step), x1 = Math.ceil((cx + radius) / step), z0 = Math.floor((cz - radius) / step), z1 = Math.ceil((cz + radius) / step);
      for (let gx = x0; gx <= x1 && n < count; gx++) for (let gz = z0; gz <= z1 && n < count; gz++) {
        const x = (gx + hash(gx, gz)) * step, z = (gz + hash(gz, gx + 7)) * step;
        if ((x - cx) ** 2 + (z - cz) ** 2 > radius * radius || !ok(x, z)) continue;
        const fade = Math.min(1, (1 - Math.hypot(x - cx, z - cz) / radius) * 3.5); // shrink toward the edge so no line shows
        d.position.set(x, H(x, z) - 0.05, z); d.rotation.set(0, hash(gx * 3, gz) * 6.28, 0); d.scale.setScalar((0.55 + hash(gx, gz * 5) * 0.6) * fade);
        d.updateMatrix(); im.setMatrixAt(n, d.matrix);
        if (colorAt) { colorAt(x, z, tc); gc.setRGB(tc[0] * 1.6, tc[1] * 1.5, tc[2] * 1.6); } else gc.set(color);
        im.setColorAt(n++, gc);
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    },
    tick(t) { if (m.userData.shader) m.userData.shader.uniforms.uTime.value = t; },
  };
}
export { THREE };
