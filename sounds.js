// Sound for The Hollow Crown, all made on the fly with the Web Audio API: no sound files.
// Voices (greetings, effort, pain, death, battle cries) are shaped from a pitched source through vowel formants, pitched by
// gender, age and race; creatures growl, roar, hiss, screech, howl or moan by kind; combat, spells, footsteps and the
// natural world (wind, rain, thunder, birds, crickets, owls, frogs, water) sit on top. Sounds have distance and stereo.
let A = null, master = null, amb = null, noiseBuf = null, on = true, vol = 0.7, voices = true;
const ear = { x: 0, z: 0, fx: 0, fz: -1 };
export function init(actx) {
  if (A === actx || !actx) return; A = actx; master = A.createGain(); master.gain.value = on ? vol : 0;
  const comp = A.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; master.connect(comp).connect(A.destination);
  amb = A.createGain(); amb.gain.value = 1; amb.connect(master);
  const len = A.sampleRate * 2; noiseBuf = A.createBuffer(1, len, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  loops = null;
}
export function setOptions(o) { on = o.sound !== false; vol = o.vol ?? 0.7; voices = o.voices !== false; if (master) master.gain.setTargetAtTime(on ? vol : 0, A.currentTime, 0.05); }
export function resume() { if (A && A.state === 'suspended') A.resume().catch(() => {}); }
export const ready = () => !!A && on && (A.state === 'running' || (typeof OfflineAudioContext !== 'undefined' && A instanceof OfflineAudioContext));
export function setEar(x, z, fx, fz) { ear.x = x; ear.z = z; const l = Math.hypot(fx, fz) || 1; ear.fx = fx / l; ear.fz = fz / l; }

// ---- building blocks ----
const now = () => A.currentTime;
function out(pos, g0 = 1, maxD = 45) { // a gain + stereo pan for a sound at pos (null = at the listener)
  let gain = g0, pan = 0;
  if (pos) { const dx = pos.x - ear.x, dz = pos.z - ear.z, d = Math.hypot(dx, dz); if (d > maxD) return null; const k = 1 - d / maxD; gain *= k * k * 0.9 + 0.1 * k;
    if (d > 0.5) pan = Math.max(-1, Math.min(1, (dx * -ear.fz + dz * ear.fx) / d)) * 0.8; }
  if (!(gain >= 0.004) || !Number.isFinite(pan)) return null;
  const g = A.createGain(); g.gain.value = gain; let node = g;
  if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master);
  return node;
}
function noise(t, dur) { const s = A.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return s; }
function env(g, t, a, peak, dur, end = 0.0001) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + dur); }
function filt(type, f, q = 1) { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function osc(type, f, t, dur) { const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + 0.05); return o; }
function burst(dest, t, dur, type, f, q, peak, a = 0.004) { const n = noise(t, dur), b = filt(type, f, q), g = A.createGain(); env(g, t, a, peak, dur); n.connect(b).connect(g).connect(dest); return b; }

// ---- voices ----
const VOW = { a: [800, 1150, 2900], o: [470, 820, 2800], e: [420, 1800, 2600], u: [340, 620, 2700], i: [300, 2250, 3000], h: [500, 1400, 2500] };
const RACE_V = { hrimborn: [0.8, 0.9], lamassi: [0.85, 0.92], theronai: [0.95, 0.97], volkari: [0.92, 0.96], kitsunari: [1.12, 1.08], sidhe: [1.08, 1.06], nagari: [1.0, 1.04], djinnari: [0.97, 1.0], anubari: [0.9, 0.95], longwei: [0.94, 0.98], itzari: [1.0, 1.0], midfolk: [1, 1] };
function hash(s) { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function voiceOf(w = {}) { const h = hash(w.id || w.name), j = 1 + ((h % 17) - 8) / 100, [rp, rf] = RACE_V[w.race] || [1, 1];
  const child = w.child, f = w.gender === 'f'; return { f0: (child ? 290 : f ? 205 : 112) * rp * j, fk: (child ? 1.28 : f ? 1.16 : 1) * rf * (1 + ((h >> 5) % 9 - 4) / 100), breath: w.race === 'djinnari' || w.race === 'nagari' ? 0.5 : 0.25 }; }
function vocal(dest, t, v, dur, f0s, vowels, peak, opts = {}) { // a pitched source through moving formants
  const src = osc('sawtooth', f0s[0] * v.f0, t, dur); const n = f0s.length;
  for (let i = 1; i < n; i++) src.frequency.exponentialRampToValueAtTime(Math.max(40, f0s[i] * v.f0), t + dur * i / (n - 1));
  const vib = osc('sine', 5.5, t, dur), vg = A.createGain(); vg.gain.value = v.f0 * 0.025; vib.connect(vg).connect(src.frequency);
  const mix = A.createGain(); env(mix, t, opts.a ?? 0.03, peak, dur); mix.connect(dest);
  let shaped = src; if (opts.rough) { const ws = A.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 3); } ws.curve = c; src.connect(ws); shaped = ws; }
  for (let k = 0; k < 3; k++) { const b = filt('bandpass', VOW[vowels[0]][k] * v.fk, 7 + k * 3), g = A.createGain(); g.gain.value = [1, 0.6, 0.22][k];
    for (let i = 1; i < vowels.length; i++) b.frequency.linearRampToValueAtTime(VOW[vowels[i]][k] * v.fk, t + dur * i / (vowels.length - 1));
    shaped.connect(b).connect(g).connect(mix); }
  const br = noise(t, dur), bb = filt('bandpass', 1600 * v.fk, 1), bg = A.createGain(); bg.gain.value = v.breath * 0.35; br.connect(bb).connect(bg).connect(mix);
}
const lastV = new Map();
// kind: greet, hurt, die, cry, grunt, laugh. who: { id, gender, race, child }
export function voice(kind, who, pos, loud = 1) { if (!ready() || !voices) return; const key = String(who?.id || who?.name || 'you'); const t0 = now(); if (lastV.size > 400) lastV.clear(); if ((lastV.get(key) ?? -9) > t0 - (kind === 'die' ? 0 : 0.28)) return; lastV.set(key, t0);
  const v = voiceOf(who), d = out(pos, loud, kind === 'cry' || kind === 'die' ? 55 : 30); if (!d) return; const t = t0 + 0.01, r = Math.random();
  if (kind === 'greet') { const pick = [[[1, 1.12, 0.98], ['h', 'e', 'a'], 0.42], [[1.05, 0.95], ['a', 'o'], 0.32], [[0.95, 1.15], ['h', 'i'], 0.3], [[1.1, 0.9, 1], ['e', 'a', 'e'], 0.45]][hash(who?.id) % 4];
    vocal(d, t, v, pick[2], pick[0], pick[1], 0.22, { a: 0.04 }); }
  else if (kind === 'hurt') vocal(d, t, v, 0.2 + r * 0.08, [1.25 + r * 0.2, 0.9], ['u', 'a'], 0.32, { a: 0.008, rough: 1 });
  else if (kind === 'grunt') vocal(d, t, v, 0.13, [1.05, 0.85], ['h', 'a'], 0.18, { a: 0.006 });
  else if (kind === 'die') vocal(d, t, v, 0.85, [1.3, 1.05, 0.6], ['a', 'a', 'o', 'u'], 0.34, { a: 0.02, rough: 1 });
  else if (kind === 'cry') vocal(d, t, v, 0.6, [0.95, 1.35, 1.3, 1.1], ['h', 'a', 'a', 'o'], 0.36, { a: 0.03, rough: 1 });
  else if (kind === 'laugh') for (let i = 0; i < 3; i++) vocal(d, t + i * 0.16, v, 0.12, [1.25 - i * 0.05, 1.1], ['h', 'a'], 0.16, { a: 0.01 });
}

// ---- creatures ----
// kind: growl, roar, hiss, screech, howl, moan, chitter, bellow, squeal, rumble, hum, whinny. size ~0.5-3
export function creature(kind, pos, size = 1, loud = 1) { if (!ready()) return; const d = out(pos, loud, kind === 'roar' || kind === 'howl' ? 70 : 40); if (!d) return; const t = now() + 0.01, s = Math.max(0.4, Math.min(3, size)), lo = 1 / Math.sqrt(s);
  if (kind === 'growl' || kind === 'roar') { const dur = kind === 'roar' ? 1.1 : 0.75, o = osc('sawtooth', 95 * lo, t, dur); o.frequency.exponentialRampToValueAtTime(62 * lo, t + dur);
    const am = osc('sine', 27, t, dur), ag = A.createGain(); ag.gain.value = 0.5; const g = A.createGain(); g.gain.value = 0.5; am.connect(ag).connect(g.gain);
    const lp = filt('lowpass', kind === 'roar' ? 900 : 550, 2), e = A.createGain(); env(e, t, 0.06, kind === 'roar' ? 0.5 : 0.32, dur); o.connect(g).connect(lp).connect(e).connect(d);
    const b = burst(d, t, dur, 'bandpass', 350 * lo, 1.5, kind === 'roar' ? 0.35 : 0.15, 0.08); if (kind === 'roar') { b.frequency.linearRampToValueAtTime(900 * lo, t + dur * 0.35); b.frequency.linearRampToValueAtTime(380 * lo, t + dur); } }
  else if (kind === 'hiss') burst(d, t, 0.7, 'highpass', 3200, 0.7, 0.22, 0.05);
  else if (kind === 'screech') { const o = osc('sawtooth', 900 * lo, t, 0.5); o.frequency.linearRampToValueAtTime(1500 * lo, t + 0.12); o.frequency.exponentialRampToValueAtTime(700 * lo, t + 0.5); const b = filt('bandpass', 1700 * lo, 3), e = A.createGain(); env(e, t, 0.02, 0.22, 0.5); o.connect(b).connect(e).connect(d); }
  else if (kind === 'howl') vocal(d, t, { f0: 330 * lo, fk: 0.8, breath: 0.15 }, 1.6, [0.85, 1.25, 1.3, 0.95], ['u', 'o', 'u', 'u'], 0.28, { a: 0.18 });
  else if (kind === 'moan') vocal(d, t, { f0: 105 * lo, fk: 0.85, breath: 0.6 }, 1.3, [1, 1.08, 0.85], ['o', 'u', 'u'], 0.26, { a: 0.25 });
  else if (kind === 'bellow' || kind === 'whinny') { if (kind === 'whinny') vocal(d, t, { f0: 520, fk: 1.1, breath: 0.3 }, 0.8, [1, 1.3, 1.1, 0.8, 1.0, 0.7], ['e', 'i', 'e', 'i', 'e', 'a'], 0.22, { a: 0.03, rough: 1 }); else vocal(d, t, { f0: 85 * lo, fk: 0.8, breath: 0.3 }, 0.9, [1, 1.1, 0.8], ['a', 'o', 'u'], 0.3, { a: 0.06, rough: 1 }); }
  else if (kind === 'squeal') { const o = osc('square', 700, t, 0.22); o.frequency.exponentialRampToValueAtTime(1100, t + 0.08); o.frequency.exponentialRampToValueAtTime(600, t + 0.22); const b = filt('bandpass', 1300, 2), e = A.createGain(); env(e, t, 0.01, 0.13, 0.22); o.connect(b).connect(e).connect(d); }
  else if (kind === 'chitter') for (let i = 0; i < 9; i++) burst(d, t + i * 0.045 + Math.random() * 0.015, 0.03, 'bandpass', 3500 + Math.random() * 2000, 4, 0.2, 0.002);
  else if (kind === 'rumble') { burst(d, t, 1.2, 'lowpass', 220 * lo, 1, 0.4, 0.1); const o = osc('sawtooth', 55 * lo, t, 1.2), e = A.createGain(); env(e, t, 0.1, 0.18, 1.2); o.connect(filt('lowpass', 300)).connect(e).connect(d); }
  else if (kind === 'hum') { const o = osc('sine', 180, t, 1), o2 = osc('sine', 271, t, 1), e = A.createGain(); env(e, t, 0.2, 0.15, 1); o.connect(e); o2.connect(e); e.connect(d); }
}
// which sound a creature makes, from its bestiary definition
export function creatureKind(def, mood = 'alert') {
  const k = def.kit || (def.beast ? 'beast' : def.undead ? 'skel' : 'man'), n = (def.name || '').toLowerCase();
  if (def.wild) return /elk|aurochs|deer|ibex/.test(n) ? 'bellow' : 'squeal';
  if (/wolf|hound|dog|jackal|barghest|cu sith|c\u00fa sith/.test(n)) return mood === 'alert' ? 'howl' : 'growl';
  if (k === 'beast') return def.boss || (def.hp ?? 0) > 140 ? 'roar' : 'growl';
  if (k === 'snake') return 'hiss'; if (k === 'spider') return 'chitter'; if (k === 'bird') return 'screech';
  if (k === 'skel' || k === 'spirit' || def.undead) return 'moan'; if (k === 'elem') return 'rumble'; if (k === 'orb') return 'hum'; if (k === 'horse') return 'whinny';
  return null; // people: a voice
}

// ---- combat, spells, the world ----
export function fx(kind, pos, loud = 1) { if (!ready()) return; const d = out(pos, loud, kind === 'thunder' ? 400 : ['boom', 'sniper', 'gun', 'rifle', 'shotgun'].includes(kind) ? 90 : 40); if (!d) return; const t = now() + 0.005;
  switch (kind) {
    case 'swing': { const b = burst(d, t, 0.2, 'bandpass', 500, 2.5, 0.16, 0.03); b.frequency.exponentialRampToValueAtTime(2200, t + 0.16); break; }
    case 'flesh': { burst(d, t, 0.12, 'lowpass', 900, 1, 0.4); const o = osc('sine', 130, t, 0.14), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(55, t + 0.14); env(e, t, 0.004, 0.45, 0.14); o.connect(e).connect(d); break; }
    case 'metal': case 'block': { for (const [f, a] of (kind === 'block' ? [[640, 0.2], [1610, 0.12], [2730, 0.07]] : [[520, 0.16], [1340, 0.1], [2210, 0.06]])) { const o = osc('sine', f * (0.97 + Math.random() * 0.06), t, 0.6), e = A.createGain(); env(e, t, 0.002, a, 0.55); o.connect(e).connect(d); } burst(d, t, 0.05, 'highpass', 2500, 1, 0.25, 0.001); break; }
    case 'bow': { const o = osc('triangle', 118, t, 0.25), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(104, t + 0.25); env(e, t, 0.003, 0.3, 0.25); o.connect(e).connect(d); burst(d, t, 0.05, 'bandpass', 1800, 2, 0.15, 0.001); break; }
    case 'hook': { burst(d, t, 0.09, 'highpass', 1800, 0.8, 0.35); burst(d, t + 0.02, 0.5, 'bandpass', 900, 3, 0.16); break; }
    case 'gun': case 'rifle': case 'shotgun': case 'sniper': { const [lo, len, hi, pk_] = { gun: [150, 0.16, 2400, 0.5], rifle: [120, 0.2, 2000, 0.5], shotgun: [80, 0.38, 1300, 0.75], sniper: [90, 0.55, 1700, 0.75] }[kind]; burst(d, t, len * 0.45, 'highpass', hi, 0.7, pk_ * 0.5, 0.001); const b = burst(d, t, len * 1.5, 'lowpass', hi, 0.8, pk_, 0.001); b.frequency.exponentialRampToValueAtTime(200, t + len * 1.4); const o = osc('sine', lo, t, len), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(38, t + len); env(e, t, 0.002, pk_, len); o.connect(e).connect(d); if (kind === 'sniper') burst(d, t + 0.12, 0.7, 'bandpass', 600, 0.6, 0.12, 0.05); break; }
    case 'gunq': { burst(d, t, 0.07, 'bandpass', 900, 1.2, 0.22, 0.002); burst(d, t + 0.04, 0.03, 'highpass', 3000, 1, 0.08, 0.001); break; }
    case 'laser': { const o = osc('sawtooth', 1900, t, 0.16), e = A.createGain(), f = filt('bandpass', 1600, 2); o.frequency.exponentialRampToValueAtTime(260, t + 0.15); env(e, t, 0.002, 0.22, 0.16); o.connect(f).connect(e).connect(d); break; }
    case 'plasma': { const o = osc('square', 520, t, 0.3), e = A.createGain(), f = filt('lowpass', 900, 4); o.frequency.exponentialRampToValueAtTime(90, t + 0.28); env(e, t, 0.004, 0.25, 0.3); o.connect(f).connect(e).connect(d); burst(d, t, 0.18, 'bandpass', 1800, 1, 0.15, 0.003); break; }
    case 'rail': { const o = osc('sawtooth', 90, t, 0.7), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(2400, t + 0.05); o.frequency.exponentialRampToValueAtTime(60, t + 0.65); env(e, t, 0.002, 0.28, 0.7); o.connect(filt('bandpass', 900, 1)).connect(e).connect(d); burst(d, t, 0.5, 'highpass', 2500, 0.7, 0.3, 0.001); break; }
    case 'boom': { const b = burst(d, t, 1.1, 'lowpass', 1400, 0.7, 0.9, 0.002); b.frequency.exponentialRampToValueAtTime(90, t + 0.9); const o = osc('sine', 85, t, 0.7), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(28, t + 0.7); env(e, t, 0.003, 0.8, 0.7); o.connect(e).connect(d); break; }
    case 'flash': { burst(d, t, 0.25, 'highpass', 1800, 0.7, 0.8, 0.001); const o = osc('sine', 3200, t, 1.6), e = A.createGain(); env(e, t, 0.01, 0.07, 1.6); o.connect(e).connect(d); break; }
    case 'reload': { for (const [q, f] of [[0, 1400], [0.1, 900], [0.42, 1100], [0.5, 2200]]) burst(d, t + q, 0.05, 'bandpass', f, 3, 0.25, 0.001); break; }
    case 'click': { burst(d, t, 0.03, 'bandpass', 2600, 4, 0.25, 0.001); break; }
    case 'arrow': { burst(d, t, 0.08, 'bandpass', 700, 2, 0.3, 0.002); break; }
    case 'fire': { const b = burst(d, t, 0.55, 'lowpass', 250, 1, 0.35, 0.05); b.frequency.exponentialRampToValueAtTime(1600, t + 0.3); for (let i = 0; i < 6; i++) burst(d, t + 0.1 + Math.random() * 0.4, 0.02, 'highpass', 3000, 1, 0.12, 0.001); break; }
    case 'frost': { for (let i = 0; i < 7; i++) { const o = osc('sine', 1800 + Math.random() * 2600, t + i * 0.04, 0.35), e = A.createGain(); env(e, t + i * 0.04, 0.005, 0.06, 0.35); o.connect(e).connect(d); } burst(d, t, 0.4, 'highpass', 5000, 1, 0.08, 0.05); break; }
    case 'shock': { for (let i = 0; i < 10; i++) burst(d, t + Math.random() * 0.35, 0.03, 'bandpass', 2500 + Math.random() * 3000, 1.5, 0.25, 0.001); const o = osc('sawtooth', 60, t, 0.4), e = A.createGain(); env(e, t, 0.01, 0.12, 0.4); o.connect(e).connect(d); break; }
    case 'magic': { const o = osc('sine', 440, t, 0.5), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(880, t + 0.4); env(e, t, 0.03, 0.12, 0.5); o.connect(e).connect(d); burst(d, t, 0.4, 'bandpass', 3000, 3, 0.05, 0.1); break; }
    case 'heal': for (const [i, f] of [523, 659, 784].entries()) { const o = osc('sine', f, t + i * 0.08, 0.6), e = A.createGain(); env(e, t + i * 0.08, 0.02, 0.09, 0.6); o.connect(e).connect(d); } break;
    case 'land': { const o = osc('sine', 90, t, 0.15), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(45, t + 0.15); env(e, t, 0.003, 0.35, 0.15); o.connect(e).connect(d); burst(d, t, 0.1, 'lowpass', 700, 1, 0.2); break; }
    case 'splash': { const b = burst(d, t, 0.35, 'bandpass', 900, 0.8, 0.3, 0.01); b.frequency.exponentialRampToValueAtTime(400, t + 0.35); break; }
    case 'thunder': { const dur = 3 + Math.random() * 1.5, n = noise(t, dur), lp = filt('lowpass', 260, 0.7), g = A.createGain(); g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < 7; i++) g.gain.linearRampToValueAtTime(0.2 + Math.random() * 0.6, t + 0.05 + i * dur / 9); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(lp).connect(g).connect(d); break; }
    case 'coin': for (let i = 0; i < 3; i++) { const o = osc('sine', 2400 + i * 500, t + i * 0.05, 0.15), e = A.createGain(); env(e, t + i * 0.05, 0.002, 0.06, 0.15); o.connect(e).connect(d); } break;
    case 'door': { burst(d, t, 0.6, 'bandpass', 380, 6, 0.12, 0.1); const o = osc('sawtooth', 70, t, 0.5), e = A.createGain(); env(e, t, 0.05, 0.05, 0.5); o.connect(filt('lowpass', 400)).connect(e).connect(d); break; }
  }
}
// One footstep. surface: grass, dirt, stone, snow, sand, water, wood, mud. loud is already scaled for walking, sprinting and sneaking.
export function step(surface, loud, pos = null) { if (!ready() || loud < 0.01) return; const d = out(pos, loud); if (!d) return; const t = now() + 0.005, j = 0.85 + Math.random() * 0.3;
  const S = { grass: ['bandpass', 1300, 0.8, 0.075, 0.5], dirt: ['bandpass', 650, 1, 0.07, 0.55], stone: ['bandpass', 2400, 1.5, 0.045, 0.45], snow: ['bandpass', 1900, 0.6, 0.12, 0.55], sand: ['bandpass', 2600, 0.5, 0.1, 0.4], water: ['bandpass', 900, 0.8, 0.16, 0.55], wood: ['bandpass', 800, 2, 0.06, 0.5], mud: ['lowpass', 500, 1, 0.12, 0.6] }[surface] || ['bandpass', 1000, 1, 0.07, 0.5];
  burst(d, t, S[3] * j, S[0], S[1] * j, S[2], S[4], 0.004);
  if (surface === 'stone' || surface === 'wood') { const o = osc('sine', (surface === 'wood' ? 160 : 230) * j, t, 0.06), e = A.createGain(); env(e, t, 0.002, 0.25, 0.06); o.connect(e).connect(d); }
  if (surface === 'snow') for (let i = 0; i < 3; i++) burst(d, t + 0.02 + i * 0.02, 0.02, 'highpass', 3500, 1, 0.15, 0.001);
}

// ---- the natural world ----
// Call every frame with { day 0..1, wx: rain|storm|snow|fog|sand|clear, biome, region, indoors, town, water 0..1, height, dt }
let loops = null, chirpT = 2, nightT = 1, owlT = 20, dripT = 3;
// Tremolo for frogs and crickets: a separate gain stage swung between 0 and 1, so the envelope still sets the loudness.
// (The old version added the wobble straight onto the envelope's gain, at ten times its level: a loud buzzing click
// that kept going after the call had ended. That was the night-time ambience glitch.)
function trem(dest, t, dur, rate) { const g = A.createGain(), d = A.createGain(), m = osc('sine', rate, t, dur); g.gain.value = 0.5; d.gain.value = 0.5; m.connect(d).connect(g.gain); g.connect(dest); return g; }
function loop(f, q, type = 'bandpass') { const n = A.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const b = filt(type, f, q), g = A.createGain(); g.gain.value = 0; n.connect(b).connect(g).connect(amb); n.start(); return { b, g }; }
export function ambience(w) { if (!A || !on) return; if (!loops) loops = { wind: loop(420, 0.6), rain: loop(2500, 0.4), sea: loop(420, 0.8, 'lowpass'), drone: loop(110, 2, 'lowpass') };
  const t = now(), L = loops, set = (o, v, tc = 0.8) => o.g.gain.setTargetAtTime(v, t, tc), dt = w.dt || 0.016;
  const storm = w.wx === 'storm', rain = w.wx === 'rain' || storm, high = Math.max(0, Math.min(1, (w.height - 60) / 120));
  set(L.wind, w.indoors ? 0.004 : 0.018 + high * 0.05 + (storm ? 0.06 : 0) + (w.wx === 'sand' ? 0.07 : 0) + (w.wx === 'snow' ? 0.03 : 0));
  L.wind.b.frequency.setTargetAtTime(Math.max(140, 340 + 180 * Math.sin(t * 0.13) + 90 * Math.sin(t * 0.37)), t, 1.2);
  set(L.rain, rain ? (w.indoors ? 0.015 : storm ? 0.11 : 0.07) : 0); L.rain.b.frequency.setTargetAtTime(w.indoors ? 700 : 2500, t, 0.3);
  set(L.sea, w.indoors ? 0 : (w.water || 0) * (0.05 + 0.035 * Math.sin(t * 0.5)), 0.4);
  set(L.drone, w.dungeon ? 0.05 : 0, 1.5);
  if (w.indoors) { if (w.dungeon && (dripT -= dt) < 0) { dripT = 1.5 + Math.random() * 4; const d = out({ x: ear.x + (Math.random() - 0.5) * 20, z: ear.z + (Math.random() - 0.5) * 20 }, 0.35); if (d) { const o = osc('sine', 1300 + Math.random() * 500, t, 0.12), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(700, t + 0.1); env(e, t, 0.002, 0.2, 0.12); o.connect(e).connect(d); } } return; }
  const around = () => ({ x: ear.x + (Math.random() - 0.5) * 50, z: ear.z + (Math.random() - 0.5) * 50 });
  if (w.day > 0.35 && !rain && w.wx !== 'snow' && w.biome !== 'desert' && (chirpT -= dt) < 0) { chirpT = 1.5 + Math.random() * 5 * (w.town ? 2 : 1); const d = out(around(), 0.5); if (d) { const n = 2 + Math.floor(Math.random() * 5), f = 2600 + Math.random() * 2200, sp = 0.06 + Math.random() * 0.06;
    for (let i = 0; i < n; i++) { const o = osc('sine', f, t + i * sp, sp * 0.8), e = A.createGain(); o.frequency.setValueAtTime(f * (1 + (i % 2) * 0.18), t + i * sp); o.frequency.exponentialRampToValueAtTime(f * 1.35, t + i * sp + sp * 0.7); env(e, t + i * sp, 0.005, 0.05, sp * 0.8); o.connect(e).connect(d); } } }
  if (w.day < 0.25 && !rain && w.wx !== 'snow' && (nightT -= dt) < 0) { nightT = 0.8 + Math.random() * 2; const d = out(around(), 0.4); if (d) {
    if (w.biome === 'swamp' || w.region === 'greyfen') { const o = osc('sawtooth', 120 + Math.random() * 60, t, 0.25), e = A.createGain(); env(e, t, 0.02, 0.06, 0.25); o.connect(filt('lowpass', 600)).connect(e).connect(trem(d, t, 0.25, 30)); }
    else if (w.biome !== 'snow' && w.region !== 'jotunfell') for (let i = 0; i < 3; i++) { const o = osc('sine', 4400 + Math.random() * 300, t + i * 0.09, 0.06), e = A.createGain(); env(e, t + i * 0.09, 0.004, 0.03, 0.06); o.connect(e).connect(trem(d, t + i * 0.09, 0.06, 70)); } } }
  if (w.day < 0.25 && (owlT -= dt) < 0) { owlT = 15 + Math.random() * 30; const d = out(around(), 0.4); if (d) for (const [i, dl] of [[0, 0], [1, 0.45]]) { const o = osc('sine', 390 - i * 25, t + dl, 0.32), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(340, t + dl + 0.3); env(e, t + dl, 0.06, 0.09, 0.32); o.connect(e).connect(d); } }
}
// a soft blip for menus and old cues
export function beep(type, f0, f1, dur, peak) { if (!ready()) return; const d = out(null, 1); if (!d) return; const t = now(), o = osc(type, f0, t, dur), e = A.createGain(); o.frequency.exponentialRampToValueAtTime(f1, t + dur); env(e, t, 0.005, peak, dur); o.connect(e).connect(d); }
