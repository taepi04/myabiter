// 외부 오디오 파일 없이 Web Audio API로 모든 소리를 만들어요.
// - 효과음(sfx), 배경음악(music), 밤의 소리, 자장가, 읽어주기(TTS)
// - 갑작스럽거나 큰 소리가 나지 않도록 모든 소리는 부드럽게 시작하고 끝나요.

let ctx = null;
let master, sfxBus, musicBus;
let noiseBuffer = null;
const settings = { muted: false, sfx: true, music: true, voice: false, volume: 0.7 };

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    sfxBus = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus.connect(master);
    musicBus.connect(master);
    master.connect(ctx.destination);
    applyGains();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function applyGains() {
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(settings.muted ? 0 : settings.volume, t, 0.05);
  sfxBus.gain.setTargetAtTime(settings.sfx ? 1 : 0, t, 0.05);
  musicBus.gain.setTargetAtTime(settings.music ? 0.55 : 0, t, 0.3);
}

export function applySettings(s) {
  Object.assign(settings, s);
  applyGains();
  if (settings.muted || !settings.voice) stopSpeaking();
  if (musicWanted) {
    if (settings.music && !settings.muted) startMusicLoop();
    else stopMusicLoop();
  }
}

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

function tone(freq, dur, opts = {}) {
  const c = ensure();
  if (!c) return;
  const { type = 'sine', vol = 0.18, attack = 0.01, delay = 0, glideTo, bus = sfxBus, release } = opts;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (release ?? dur));
  osc.connect(g);
  g.connect(bus);
  osc.start(t);
  osc.stop(t + (release ?? dur) + 0.05);
  return osc;
}

function getNoise() {
  const c = ensure();
  if (!noiseBuffer) {
    const len = c.sampleRate * 2;
    noiseBuffer = c.createBuffer(1, len, c.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

function noise({ dur = 1, vol = 0.2, filter = 'lowpass', freq = 800, q = 1, delay = 0, attack = 0.2, bus = sfxBus }) {
  const c = ensure();
  if (!c) return null;
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = getNoise();
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, t + Math.max(attack, dur - 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f);
  f.connect(g);
  g.connect(bus);
  src.start(t);
  src.stop(t + dur + 0.1);
  return { src, f, g, t };
}

// ───────── 효과음 ─────────
export const sfx = {
  tap: () => tone(660, 0.12, { vol: 0.12, glideTo: 880 }),
  pop: () => tone(520, 0.15, { type: 'triangle', vol: 0.16, glideTo: 1040 }),
  select: () => { tone(784, 0.1, { vol: 0.12 }); tone(1046, 0.15, { vol: 0.1, delay: 0.06 }); },
  sparkle: () => [1318, 1568, 1976, 2637].forEach((f, i) => tone(f, 0.25, { vol: 0.06, delay: i * 0.06 })),
  star: () => [988, 1318, 1760].forEach((f, i) => tone(f, 0.3, { vol: 0.1, delay: i * 0.08, type: 'triangle' })),
  success: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, { vol: 0.12, delay: i * 0.1, type: 'triangle' })),
  levelUp: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.5, { vol: 0.11, delay: i * 0.11, type: 'triangle' })),
  soft: () => tone(440, 0.3, { vol: 0.1, glideTo: 523 }),
  giggle: () => [880, 988, 880, 1046].forEach((f, i) => tone(f, 0.09, { vol: 0.08, delay: i * 0.08, type: 'triangle' })),
  whoosh: () => noise({ dur: 0.6, vol: 0.08, filter: 'bandpass', freq: 1200, q: 0.8, attack: 0.25 }),
  bounce: () => tone(300, 0.25, { vol: 0.15, glideTo: 600, type: 'sine' }),
  magic: () => { [659, 831, 988, 1318, 1661].forEach((f, i) => tone(f, 0.35, { vol: 0.07, delay: i * 0.07 })); noise({ dur: 0.7, vol: 0.03, filter: 'highpass', freq: 5000, attack: 0.1 }); },
  bubble: () => tone(400 + Math.random() * 400, 0.12, { vol: 0.1, glideTo: 1200 }),
  drop: () => tone(1200, 0.2, { vol: 0.08, glideTo: 500 }),
  hello: () => [784, 988].forEach((f, i) => tone(f, 0.25, { vol: 0.12, delay: i * 0.15, type: 'triangle' })),
};

export function play(name) {
  try {
    if (settings.muted || !settings.sfx) return;
    sfx[name]?.();
  } catch (e) { /* 소리가 안 나도 게임은 계속 */ }
}

// ───────── 밤의 소리 ─────────
let activeNight = [];
function stopNight() {
  activeNight.forEach((n) => { try { n.stop(); } catch (e) {} });
  activeNight = [];
}

export function playNightSound(id) {
  const c = ensure();
  if (!c || settings.muted) return 0;
  stopNight();
  const t0 = c.currentTime;
  const D = 3.5;
  const track = (o) => { if (o && o.src) activeNight.push(o.src); else if (o) activeNight.push(o); };

  if (id === 'wind') {
    const n = noise({ dur: D, vol: 0.22, filter: 'bandpass', freq: 500, q: 1.5, attack: 0.8 });
    if (n) {
      n.f.frequency.setValueAtTime(350, t0);
      n.f.frequency.linearRampToValueAtTime(900, t0 + 1.4);
      n.f.frequency.linearRampToValueAtTime(400, t0 + 2.4);
      n.f.frequency.linearRampToValueAtTime(750, t0 + D);
      track(n);
    }
  } else if (id === 'cricket') {
    for (let i = 0; i < 7; i++) {
      for (let k = 0; k < 3; k++) {
        track(tone(4200, 0.04, { vol: 0.05, delay: i * 0.48 + k * 0.07, attack: 0.005 }));
      }
    }
  } else if (id === 'owl') {
    const hoot = (d, len) => {
      const o = tone(midi(64), len, { vol: 0.2, delay: d, attack: 0.08, glideTo: midi(62) });
      track(o);
    };
    hoot(0.1, 0.45); hoot(0.75, 0.3); hoot(1.15, 0.7);
    hoot(2.3, 0.45); hoot(2.9, 0.5);
  } else if (id === 'rain') {
    track(noise({ dur: D, vol: 0.08, filter: 'highpass', freq: 2500, attack: 0.6 }));
    for (let i = 0; i < 26; i++) track(tone(1500 + Math.random() * 1800, 0.06, { vol: 0.04, delay: Math.random() * (D - 0.3), glideTo: 700 }));
  } else if (id === 'leaves') {
    for (let i = 0; i < 6; i++) {
      track(noise({ dur: 0.55, vol: 0.12, filter: 'bandpass', freq: 2500 + Math.random() * 2000, q: 2, delay: i * 0.55 + Math.random() * 0.15, attack: 0.15 }));
    }
  }
  return D * 1000;
}

// ───────── 배경음악 (잔잔한 우주 음악) ─────────
let musicWanted = false;
let musicNodes = null;
let twinkleTimer = null;

function startMusicLoop() {
  const c = ensure();
  if (!c || musicNodes) return;
  const pad = c.createGain();
  pad.gain.value = 0;
  pad.gain.setTargetAtTime(0.06, c.currentTime, 2);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  pad.connect(lp);
  lp.connect(musicBus);
  const oscs = [48, 55, 60, 64].map((m, i) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = midi(m);
    o.detune.value = i % 2 ? 4 : -4;
    o.connect(pad);
    o.start();
    return o;
  });
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(pad.gain);
  lfo.start();
  musicNodes = { pad, oscs, lfo };
  const scale = [72, 74, 76, 79, 81, 84, 86, 88];
  const twinkle = () => {
    const m = scale[Math.floor(Math.random() * scale.length)];
    tone(midi(m), 1.6, { vol: 0.035, attack: 0.05, bus: musicBus });
    twinkleTimer = setTimeout(twinkle, 1800 + Math.random() * 2600);
  };
  twinkleTimer = setTimeout(twinkle, 1200);
}

function stopMusicLoop() {
  clearTimeout(twinkleTimer);
  if (!musicNodes || !ctx) return;
  const { pad, oscs, lfo } = musicNodes;
  pad.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  setTimeout(() => { oscs.forEach((o) => o.stop()); lfo.stop(); }, 1500);
  musicNodes = null;
}

export function setMusicWanted(on) {
  musicWanted = on;
  if (on && settings.music && !settings.muted) startMusicLoop();
  else stopMusicLoop();
}

// 첫 터치 이후에만 소리를 켤 수 있어요(브라우저 규칙).
export function unlockAudio() { ensure(); }

// ───────── 자장가 (오르골 소리) ─────────
// 반짝반짝 작은 별(전래 동요), 브람스 자장가(1868) - 저작권이 끝난 곡 + 직접 만든 오르골 곡
export const LULLABIES = [
  {
    id: 'twinkle', name: '반짝반짝 작은 별', emoji: '⭐', tempo: 0.5,
    notes: [60, 60, 67, 67, 69, 69, [67, 2], 65, 65, 64, 64, 62, 62, [60, 2],
      67, 67, 65, 65, 64, 64, [62, 2], 67, 67, 65, 65, 64, 64, [62, 2],
      60, 60, 67, 67, 69, 69, [67, 2], 65, 65, 64, 64, 62, 62, [60, 2]],
  },
  {
    id: 'brahms', name: '브람스 자장가', emoji: '🌙', tempo: 0.45,
    notes: [64, 64, [67, 3], 64, 64, [67, 3], 64, 67, [72, 2], [71, 2], 69, 69, [67, 2],
      62, 64, [65, 2], 62, 62, 64, [65, 3], 62, 65, 71, 69, [67, 2], 71, [72, 4]],
  },
  {
    id: 'musicbox', name: '별빛 오르골', emoji: '🎠', tempo: 0.42,
    notes: [72, 76, 79, 84, 79, 76, [72, 2], 74, 77, 81, 86, 81, 77, [74, 2],
      76, 79, 83, 88, 83, 79, [76, 2], 77, 76, 74, 72, 71, 74, [72, 4]],
  },
];

let lullabyTimers = [];
export function stopLullaby() {
  lullabyTimers.forEach(clearTimeout);
  lullabyTimers = [];
}

export function playLullaby(id, { onNote, onEnd } = {}) {
  const song = LULLABIES.find((s) => s.id === id) || LULLABIES[0];
  stopLullaby();
  const c = ensure();
  let t = 0;
  song.notes.forEach((n, i) => {
    const [m, len] = Array.isArray(n) ? n : [n, 1];
    const dur = len * song.tempo;
    const startMs = t * 1000;
    lullabyTimers.push(setTimeout(() => {
      if (c && !settings.muted) {
        tone(midi(m), dur + 0.6, { vol: 0.13, attack: 0.02, type: 'sine' });
        tone(midi(m + 12), dur + 0.3, { vol: 0.03, attack: 0.02, type: 'triangle' });
      }
      onNote?.(i, m);
    }, startMs));
    t += dur;
  });
  lullabyTimers.push(setTimeout(() => onEnd?.(), t * 1000 + 600));
  return t * 1000;
}

// ───────── 읽어주기 (브라우저 내장 음성) ─────────
export function speak(text, force = false) {
  try {
    if (!('speechSynthesis' in window)) return;
    if (settings.muted || (!settings.voice && !force)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[^\p{L}\p{N}\s.,!?~…'"]/gu, ''));
    u.lang = 'ko-KR';
    u.rate = 0.95;
    u.pitch = 1.3;
    u.volume = settings.volume;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

export function stopSpeaking() {
  try { window.speechSynthesis?.cancel(); } catch (e) {}
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// ───────── 성인 모드: 사운드스케이프 (끝없이 이어지는 배경 소리) ─────────
export const SOUNDSCAPES = [
  { id: 'rain', name: '밤비', en: 'RAIN', desc: '창가에 토독토독 내리는 비' },
  { id: 'ocean', name: '파도', en: 'OCEAN', desc: '천천히 밀려왔다 사라지는 물결' },
  { id: 'forest', name: '숲', en: 'FOREST', desc: '나뭇잎 사이로 지나가는 바람' },
  { id: 'night', name: '여름밤', en: 'NIGHT', desc: '멀리서 들리는 풀벌레 소리' },
  { id: 'fire', name: '모닥불', en: 'CAMPFIRE', desc: '타닥타닥 따뜻한 불꽃' },
  { id: 'space', name: '우주', en: 'COSMOS', desc: '깊고 고요한 우주의 울림' },
];

let ambient = null; // { gain, nodes:[], timers:[] }
let ambientBus = null;

function ensureAmbientBus() {
  const c = ensure();
  if (!c) return null;
  if (!ambientBus) {
    ambientBus = c.createGain();
    ambientBus.gain.value = 1;
    ambientBus.connect(master);
  }
  return c;
}

export function setAmbientLevel(v) {
  if (!ambientBus || !ctx) return;
  ambientBus.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), ctx.currentTime, 0.3);
}

function loopNoise(c, out, { type = 'lowpass', freq = 800, q = 0.7, vol = 0.1 }) {
  const src = c.createBufferSource();
  src.buffer = getNoise();
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(out);
  src.start();
  return { src, f, g };
}

function lfo(c, target, rate, depth) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.value = rate; g.gain.value = depth;
  o.connect(g); g.connect(target); o.start();
  return o;
}

export function stopAmbient() {
  if (!ambient || !ctx) return;
  const a = ambient;
  ambient = null;
  a.timers.forEach(clearTimeout);
  a.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
  setTimeout(() => a.nodes.forEach((n) => { try { n.stop(); } catch (e) {} }), 2500);
}

export function startAmbient(id) {
  const c = ensureAmbientBus();
  if (!c) return;
  stopAmbient();
  const out = c.createGain();
  out.gain.value = 0;
  out.gain.setTargetAtTime(1, c.currentTime, 1.2);
  out.connect(ambientBus);
  const a = { gain: out, nodes: [], timers: [] };
  ambient = a;
  const keep = (x) => { if (x?.src) a.nodes.push(x.src); else if (x) a.nodes.push(x); return x; };
  const every = (fn, min, max) => {
    const tick = () => { if (ambient !== a) return; fn(); a.timers.push(setTimeout(tick, min + Math.random() * (max - min))); };
    a.timers.push(setTimeout(tick, 400));
  };
  const blip = (freq, dur, vol, glideTo, type = 'sine') => {
    const t = c.currentTime;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  };

  if (id === 'rain') {
    keep(loopNoise(c, out, { type: 'highpass', freq: 1200, vol: 0.09 }));
    keep(loopNoise(c, out, { type: 'lowpass', freq: 500, vol: 0.05 }));
    every(() => blip(1800 + Math.random() * 2200, 0.05, 0.02, 900), 60, 220);
  } else if (id === 'ocean') {
    const n = keep(loopNoise(c, out, { type: 'lowpass', freq: 520, vol: 0.12 }));
    n.g.gain.value = 0.1;
    keep(lfo(c, n.g.gain, 0.09, 0.09));
    keep(lfo(c, n.f.frequency, 0.09, 260));
  } else if (id === 'forest') {
    const n = keep(loopNoise(c, out, { type: 'bandpass', freq: 700, q: 0.6, vol: 0.08 }));
    keep(lfo(c, n.f.frequency, 0.05, 300));
    every(() => { const f = 2400 + Math.random() * 1400; blip(f, 0.12, 0.02, f * 1.3); setTimeout(() => blip(f * 1.1, 0.1, 0.015, f * 0.9), 140); }, 3000, 7000);
  } else if (id === 'night') {
    keep(loopNoise(c, out, { type: 'lowpass', freq: 400, vol: 0.04 }));
    every(() => { for (let k = 0; k < 3; k++) setTimeout(() => blip(4300, 0.035, 0.018), k * 70); }, 420, 620);
  } else if (id === 'fire') {
    keep(loopNoise(c, out, { type: 'lowpass', freq: 320, vol: 0.13 }));
    every(() => blip(1500 + Math.random() * 3000, 0.02, 0.05, 400, 'triangle'), 80, 600);
  } else {
    const pad = c.createGain(); pad.gain.value = 0.05; pad.connect(out);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(pad);
    [36, 43, 48, 55, 60].forEach((m, i) => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = midi(m); o.detune.value = i % 2 ? 6 : -6;
      o.connect(lp); o.start(); a.nodes.push(o);
    });
    keep(lfo(c, pad.gain, 0.05, 0.02));
    every(() => blip(midi(pickNote([72, 76, 79, 83, 86])), 2.5, 0.015, null), 2500, 6000);
  }
}

const pickNote = (arr) => arr[Math.floor(Math.random() * arr.length)];
