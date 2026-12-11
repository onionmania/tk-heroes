/* ===== 소리: 옛 게임기 같은 삑삑 효과음 ===== */
const Sound = {
  ctx: null, on: true, noiseBuf: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const n = this.ctx.sampleRate * 0.4 | 0;
      this.noiseBuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  },
  tone(freq, dur, type, vol, slide, delay) {
    if (!this.on || !this.ctx) return;
    try {
      const t = this.ctx.currentTime + (delay || 0);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
      g.gain.setValueAtTime(vol || 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* 소리가 안 나도 게임은 계속 */ }
  },
  noise(dur, vol, delay) {
    if (!this.on || !this.ctx || !this.noiseBuf) return;
    try {
      const t = this.ctx.currentTime + (delay || 0);
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
      s.buffer = this.noiseBuf;
      g.gain.setValueAtTime(vol || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      s.connect(g); g.connect(this.ctx.destination);
      s.start(t); s.stop(t + dur);
    } catch (e) { /* 무시 */ }
  },
  play(name) {
    switch (name) {
      case 'tap': this.tone(660, .06, 'square', .05); break;
      case 'ok': this.tone(523, .07, 'square', .06); this.tone(784, .1, 'square', .06, 0, .07); break;
      case 'no': this.tone(180, .15, 'square', .06, 120); break;
      case 'coin': this.tone(988, .06, 'square', .06); this.tone(1319, .14, 'square', .06, 0, .06); break;
      case 'hit': this.noise(.12, .12); this.tone(160, .1, 'square', .07, 70); break;
      case 'big': this.noise(.3, .18); this.tone(120, .3, 'sawtooth', .1, 40); break;
      case 'arrow': this.tone(900, .12, 'triangle', .06, 300); break;
      case 'fire': this.noise(.35, .1); this.tone(300, .3, 'sawtooth', .05, 90); break;
      case 'thunder': this.noise(.4, .2); this.tone(90, .35, 'square', .1, 40); break;
      case 'heal': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .12, 'triangle', .07, 0, i * .07)); break;
      case 'buff': [392, 523, 659].forEach((f, i) => this.tone(f, .1, 'square', .06, 0, i * .06)); break;
      case 'skill': this.tone(220, .35, 'sawtooth', .07, 880); this.noise(.2, .05, .1); break;
      case 'stun': this.tone(700, .1, 'triangle', .07, 350); this.tone(500, .12, 'triangle', .07, 250, .1); break;
      case 'down': this.tone(300, .35, 'square', .06, 60); break;
      case 'win': [523, 523, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, i === 5 ? .5 : .11, 'square', .07, 0, [0, .12, .24, .36, .5, .66][i])); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, .25, 'triangle', .08, 0, i * .22)); break;
      case 'join': [659, 784, 988, 1319].forEach((f, i) => this.tone(f, .1, 'square', .06, 0, i * .08)); break;
      case 'fanfare': {
        const mel = [[523, 0, .12], [523, .14, .12], [523, .28, .12], [659, .42, .3], [587, .74, .12], [659, .88, .12], [784, 1.02, .5], [659, 1.56, .12], [784, 1.7, .12], [1047, 1.84, .9]];
        mel.forEach(([f, d, l]) => { this.tone(f, l, 'square', .07, 0, d); this.tone(f / 2, l, 'triangle', .06, 0, d); });
        break;
      }
      case 'pop': this.noise(.25, .07); this.tone(rand(700, 1200), .18, 'triangle', .04, 200); break;
      case 'turn': this.tone(440, .08, 'triangle', .07); this.tone(660, .12, 'triangle', .07, 0, .09); break;
    }
  },
};
