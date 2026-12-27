// Scanned props and rocks (CC0, Poly Haven), cut down to game size (about 1-4 thousand triangles each).
// Loaded before the world is built; if a file is missing the game falls back to its own built shapes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
export const ASSET_LIST = ['namaqualand_boulder_02', 'rock_07', 'stone_01', 'wine_barrel_01', 'wooden_crate_01', 'wooden_bucket_01', 'tree_stump_01', 'WoodenTable_01', 'stone_fire_pit',
  'service_pistol', 'fire_hydrant', 'metal_trash_can', 'covered_car', 'concrete_road_barrier', 'ammo_box', 'cardboard_box_01', 'barrel_03', 'trashbag', 'old_military_crate'];
const A = {};
async function load() {
  if (typeof fetch === 'undefined') return;
  const L = new GLTFLoader();
  await Promise.all(ASSET_LIST.map(async n => { try {
    const g = await L.loadAsync(new URL('./models/' + n + '.glb', import.meta.url).href); let mesh = null; g.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
    if (!mesh) return; const geo = mesh.geometry; geo.computeBoundingBox(); const b = geo.boundingBox, c = b.getCenter(new THREE.Vector3());
    geo.translate(-c.x, -b.min.y, -c.z); geo.computeBoundingBox(); geo.computeBoundingSphere();
    const m = mesh.material; m.envMapIntensity = 0.45; for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap']) if (m[k]) m[k].anisotropy = TOUCH ? 2 : 8;
    A[n] = { geo, mat: m, size: geo.boundingBox.getSize(new THREE.Vector3()) };
  } catch (e) { /* use the built shapes */ } }));
}
await load();
export const has = n => !!A[n];
export const asset = n => A[n];
// A mesh of the prop scaled so its largest side is `size` metres (or its real size when size is 0).
export function prop(n, size = 0, tint = null) {
  const a = A[n]; if (!a) return null; let mat = a.mat;
  if (tint != null) { mat = mat.clone(); mat.color = new THREE.Color(tint); }
  const m = new THREE.Mesh(a.geo, mat); if (size) m.scale.setScalar(size / Math.max(a.size.x, a.size.y, a.size.z));
  m.castShadow = m.receiveShadow = true; return m;
}
// Geometry fitted to a unit rock (about 2 m across, 1.3 m high, sunk a little) for the instanced rocks.
export function rockGeo(n) {
  const a = A[n]; if (!a) return null; const g = a.geo.clone(), s = a.size, k = 2 / Math.max(s.x, s.z);
  g.scale(k, k * Math.min(1.6, 1.3 / (s.y * k)) , k); g.translate(0, -0.35, 0); g.computeBoundingSphere(); return g;
}
