// Звук считается на лету, без файлов: бит, бас, аккорды и отклик на каждое касание.
const M = (n) => 440 * 2 ** ((n - 69) / 12), PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
const SONG = { freeze: { bpm: 92, root: 41, ch: [0, 1, -4, -2], w: 'triangle' }, giant: { bpm: 100, root: 43, ch: [0, -4, 3, -5], w: 'triangle' }, lights: { bpm: 116, root: 47, ch: [0, 5, -3, -5], w: 'sawtooth' }, knock: { bpm: 0, root: 45, ch: [0, -4, 3, -2], w: 'triangle' }, swift: { bpm: 120, root: 50, ch: [0, -5, -3, 2], w: 'sawtooth' }, wave: { bpm: 124, root: 45, ch: [0, -4, 3, -2], w: 'sawtooth' }, orbit: { bpm: 104, root: 48, ch: [0, 5, -3, 2], w: 'triangle' }, tower: { bpm: 112, root: 50, ch: [0, -3, 5, -5], w: 'square' }, beat: { bpm: 0, root: 45, ch: [0, -4, 3, -2], w: 'sawtooth' }, drift: { bpm: 128, root: 43, ch: [0, 3, -2, 5], w: 'sawtooth' }, bakery: { bpm: 92, root: 53, ch: [0, -3, -7, -5], w: 'triangle' } };
// Стук по бронзовой трубе: несколько нестройных призвуков
const v2 = (s, f, t, v) => { for (const [m, a, l] of [[1, 0.24, 0.5], [2.76, 0.1, 0.3], [5.4, 0.05, 0.16]]) s.tone(f * m * 0.5, t, l, a * v, 'sine', null, s.sfx, 0.002); s.noise(t, 0.04, 0.16 * v, 1800, 'bandpass'); s.kick(t, 0.26 * v); };
class Sound {
  on = true; game = null; heat = 0; step = 0;
  start(ctx) {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume?.(); return; } const A = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!A && !ctx) return; const c = (this.c = ctx ?? new A({ latencyHint: 'interactive' }));
    this.out = c.createGain(); this.out.gain.value = this.on ? 0.8 : 0; const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 5; cmp.release.value = 0.16; this.out.connect(cmp).connect(c.destination);
    this.mus = c.createGain(); this.mus.gain.value = 0.5; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 900; this.mus.connect(this.lp).connect(this.out); this.sfx = c.createGain(); this.sfx.gain.value = 0.75; this.sfx.connect(this.out);
    const len = c.sampleRate * 1.7, b = c.createBuffer(2, len, c.sampleRate); let sd = 7; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1; for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < len; i++) d[i] = rn() * (1 - i / len) ** 2.6; } const rv = c.createConvolver(); rv.buffer = b; const rg = c.createGain(); rg.gain.value = 0.2; this.sfx.connect(rv); this.mus.connect(rv); rv.connect(rg).connect(this.out);
    this.nz = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rn(); this.next = c.currentTime + 0.06;
  }
  mute(v) { this.on = !v; if (this.c) this.out.gain.setTargetAtTime(v ? 0 : 0.8, this.c.currentTime, 0.03); }
  sleep(v) { if (!this.c?.suspend) return; if (v) this.c.suspend(); else this.c.resume(); }
  tone(f, at, len, vol, type = 'triangle', to = null, out = this.sfx, a = 0.004) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.02); }
  noise(at, len, vol, f = 4000, type = 'highpass', to = null, out = this.sfx) { const c = this.c, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nz; s.loop = true; q.type = type; q.frequency.setValueAtTime(f, at); if (to) q.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(q).connect(g).connect(out); s.start(at, (at * 7) % 0.9); s.stop(at + len + 0.02); }
  kick(at, v = 0.5) { this.tone(150, at, 0.17, v, 'sine', 44, this.sfx, 0.002); }
  play(id, live) { if (this.game !== id) { this.game = id; this.step = 0; } this.live = live; if (this.c) { this.lp.frequency.setTargetAtTime(live ? 5200 + this.heat * 700 : 620, this.c.currentTime, live ? 0.35 : 0.2); this.mus.gain.setTargetAtTime(live ? 0.5 : 0.3, this.c.currentTime, 0.2); } }
  // Вызывается каждый кадр: расставляет ноты на полсекунды вперёд.
  pump() {
    const c = this.c; if (!c || c.state !== 'running' && !this.off || !this.game) return; const g = SONG[this.game]; if (!g?.bpm) return; const d = 60 / g.bpm / 4; if (this.next < c.currentTime - 0.3) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.22) { const i = this.step++, t = this.next, b = i % 16, bar = Math.floor(i / 16), r = g.root + g.ch[bar % 4]; this.next += d;
      if (this.live) { if (b % 4 === 0) this.kick(t, 0.34); if (b % 4 === 2) this.noise(t, 0.05, 0.05, 7500, 'highpass', null, this.mus); if (b % 8 === 4) this.noise(t, 0.13, 0.12, 1800, 'bandpass', null, this.mus); if (this.heat > 3 && b % 2) this.noise(t, 0.025, 0.03, 9500, 'highpass', null, this.mus); }
      if ([0, 3, 6, 8, 11, 14].includes(b)) this.tone(M(r - 12), t, d * 1.7, 0.26, 'sawtooth', null, this.mus); if (b === 0) for (const n of [0, 7, 12, 16]) this.tone(M(r + n), t, d * 15, 0.045, g.w, null, this.mus, 0.12);
      if (this.live && this.heat > 1 && (b * 5) % 16 < 7) this.tone(M(r + 12 + PENTA[(b * 3 + bar) % 8]), t, d * 1.5, 0.05, 'square', null, this.mus); }
  }
  take() { if (!this.c) return; const t = this.c.currentTime; this.heat = 0; this.tone(220, t, 0.34, 0.2, 'sawtooth', 1320); this.noise(t, 0.4, 0.16, 500, 'bandpass', 7000); this.kick(t + 0.3, 0.55); this.tone(M(81), t + 0.3, 0.5, 0.14, 'triangle'); this.tone(M(88), t + 0.36, 0.5, 0.1, 'triangle'); }
  rewind() { if (!this.c || !this.loud) return; const t = this.c.currentTime; this.noise(t, 0.6, 0.06, 3000, 'bandpass', 700); this.tone(900, t, 0.55, 0.03, 'sawtooth', 240); }
  win(n = 1) { if (!this.c) return; const t = this.c.currentTime; for (let i = 0; i < 4 + n; i++) this.tone(M(69 + PENTA[i]), t + i * 0.07, 0.4, 0.13, 'triangle'); }
  ui() { if (this.c) this.tone(M(84), this.c.currentTime, 0.07, 0.07, 'sine'); }
  get loud() { return this.c && this.c.state === 'running' || this.off; }
  event(id, e, me) {
    if (!this.loud) return; const t = this.c.currentTime, v = me ? 1 : 0.22, k = e.k, n = Math.min(e.n || 0, 13), up = (i) => M(69 + PENTA[Math.min(i, 13)]); if (me && ['near', 'land', 'good', 'merge', 'note', 'gem', 'join', 'knock', 'stomp', 'catch'].includes(k)) this.heat = Math.min(6, this.heat + 0.25);
    if (k === 'tick' && id !== 'drift') this.tone(M(76), t, 0.06, 0.035 * v, 'sine');
    else if (k === 'gem') { this.tone(M(88), t, 0.12, 0.13 * v, 'square'); this.tone(M(93), t + 0.07, 0.24, 0.12 * v, 'square'); }
    else if (k === 'near') { this.noise(t, 0.16, 0.16 * v, 2500, 'bandpass', 8000); this.tone(up(n), t, 0.16, 0.1 * v, 'triangle'); }
    else if (k === 'jump') { this.tone(330, t, 0.16, 0.12 * v, 'triangle', 880); this.noise(t, 0.14, 0.05 * v, 1500, 'bandpass', 5000); }
    else if (k === 'land') { this.kick(t, 0.3 * v); this.tone(up(n), t, 0.5, 0.17 * v, 'triangle'); this.tone(up(n + 2), t + 0.02, 0.4, 0.07 * v, 'sine'); }
    else if (k === 'skip') for (let i = 0; i < 4; i++) this.tone(up(5 + i * 2), t + i * 0.05, 0.25, 0.1 * v, 'square');
    else if (k === 'turn') { this.noise(t, 0.26, 0.11 * v, 1900, 'bandpass', 900); this.tone(e.n > 0 ? M(64) : M(67), t, 0.13, 0.09 * v, 'triangle'); }
    else if (k === 'floor') { this.kick(t, 0.38 * v); this.noise(t, 0.05, 0.1 * v, 2200, 'bandpass'); }
    else if (k === 'good') { if (id === 'beat') { this.tone(up(6 + n), t, 0.3, 0.05 * v, 'sine'); } else { this.tone(up(n), t, 0.5, 0.18 * v, 'triangle'); this.tone(up(n) * 1.5, t + 0.03, 0.45, 0.08 * v, 'sine'); } }
    else if (k === 'count') { const f = [0, 98, 110, 131][n]; this.tone(f, t, 0.5, 0.34 * v, 'sawtooth', f * 0.97); this.tone(f * 2, t, 0.35, 0.16 * v, 'triangle'); this.kick(t, 0.5 * v); }
    else if (k === 'eyes') { for (const f of [65, 98, 155, 185]) this.tone(f, t, 0.9, 0.17 * v, 'sawtooth', f * 0.985); this.noise(t, 0.5, 0.2 * v, 900, 'lowpass', 200); }
    else if (k === 'close' || k === 'yawn') { this.tone(196, t, 0.5, 0.09 * v, 'sine', 147); this.noise(t, 0.6, 0.05 * v, 700, 'bandpass', 300); }
    else if (k === 'join') { this.tone(up(n), t, 0.2, 0.15 * v, 'triangle'); this.tone(up(n + 2), t + 0.06, 0.28, 0.12 * v, 'triangle'); }
    else if (k === 'save') { for (let i = 0; i < Math.min(n + 2, 9); i++) this.tone(up(i + 2), t + i * 0.055, 0.34, 0.13 * v, 'triangle'); this.kick(t, 0.5 * v); }
    else if (k === 'stomp') { this.tone(92, t, 0.34, 0.6 * v, 'sine', 32, this.sfx, 0.002); this.noise(t, 0.22, 0.24 * v, 500, 'lowpass', 120); if (e.n) this.noise(t, 0.5, 0.4 * v, 2600, 'bandpass', 500); }
    else if (k === 'crash') { this.noise(t, 0.6, 0.5 * v, 3200, 'bandpass', 300); this.tone(180, t, 0.3, 0.3 * v, 'square', 60); }
    else if (k === 'honk') for (const q of [0, 0.16]) { this.tone(392, t + q, 0.11, 0.06 * v, 'square'); this.tone(494, t + q, 0.11, 0.05 * v, 'square'); }
    else if (k === 'call' || k === 'knock') { const c = k === 'call', f = c ? 523 : 659; v2(this, f, t, c ? 0.55 + 0.45 * v : v); }
    else if (k === 'your') { for (const q of [57, 64, 69, 72]) this.tone(M(q), t, 1.5, 0.035 * v, 'triangle', null, this.sfx, 0.08); }
    else if (k === 'open') { for (let i = 0; i < 5; i++) this.tone(up(i * 2 + 1), t + i * 0.06, 0.6, 0.1 * v, 'sine'); this.noise(t, 0.5, 0.06 * v, 5000, 'highpass'); }
    else if (k === 'crack') { this.noise(t, 0.28, 0.4 * v, 4200, 'bandpass', 900); this.tone(700, t, 0.1, 0.12 * v, 'square', 180); }
    else if (k === 'hook') { this.tone(240, t, 0.14, 0.14 * v, 'sawtooth', 620); this.noise(t, 0.09, 0.1 * v, 4000, 'bandpass', 7000); }
    else if (k === 'catch') { this.tone(up(n + 3), t, 0.22, 0.17 * v, 'triangle'); this.tone(up(n + 5), t + 0.07, 0.36, 0.15 * v, 'triangle'); }
    else if (k === 'grow') this.win(2); else if (k === 'cut') this.noise(t, 0.16, 0.16 * v, 3800, 'bandpass', 900);
    else if (k === 'note') { const bar = Math.floor(e.y / 8), r = 45 + SONG.beat.ch[bar % 4], f = M(r + 24 + PENTA[n]); this.kick(t, 0.42 * v); this.tone(f, t, 0.42, 0.17 * v, 'sawtooth', null, this.mus); this.tone(f * 2, t, 0.3, 0.06 * v, 'triangle'); this.tone(M(r - 12 + (e.y % 2 ? 12 : 0)), t, 0.3, 0.3 * v, 'sawtooth', null, this.mus); if (e.y % 2) this.noise(t, 0.1, 0.1 * v, 2000, 'bandpass'); if (e.y % 8 === 0) for (const q of [12, 19, 24, 28]) this.tone(M(r + q), t, 2.2, 0.04 * v, 'sawtooth', null, this.mus, 0.05); }
    else if (k === 'drop') this.tone(520, t, 0.1, 0.1 * v, 'sine', 300); else if (k === 'thud') this.tone(120, t, 0.09, 0.12 * v, 'sine', 70);
    else if (k === 'merge') { this.tone(up(n), t, 0.3, 0.2 * v, 'triangle', up(n) * 1.02); this.tone(M(45 + n * 2), t, 0.18, 0.24 * v, 'sine', M(40 + n * 2)); if (n > 4) this.win(n - 4); }
    else if (k === 'combo') this.tone(up(4 + n), t + 0.06, 0.3, 0.13 * v, 'square'); else if (k === 'eat') this.noise(t, 0.09, 0.2 * v, 1400, 'bandpass');
    else if (k === 'dead') { this.tone(300, t, 0.55, 0.26 * v, 'sawtooth', 38); this.noise(t, 0.5, 0.3 * v, 1600, 'lowpass', 120); if (me) { this.heat = 0; this.lp.frequency.cancelScheduledValues(t); this.lp.frequency.setValueAtTime(3000, t); this.lp.frequency.exponentialRampToValueAtTime(180, t + 0.5); } }
  }
}
export const sound = new Sound();
