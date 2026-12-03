/* Glitch Rig engine (AudioWorklet). Castle Danger Music Company.
   Sits on the studio's master bus, keeps the last 30 seconds of the mix, and bends it while a glitch event is active.
   Events: {at (context seconds), dur (seconds), type, p (settings), sx (seconds per 16th note)}. */
class CdsGlitch extends AudioWorkletProcessor {
  constructor(o) {
    super();
    this.N = Math.ceil(sampleRate * 30);
    this.buf = [new Float32Array(this.N), new Float32Array(this.N)];
    this.q = []; this.cur = null; this.XF = Math.round(sampleRate * 0.006); this.xf = 0;
    this.last = [0, 0]; this.held = [0, 0]; this.mute = false; this.holdEnd = 0; this.FIN = Math.round(sampleRate * 0.012); this.fin = 0;
    const ev = (o && o.processorOptions && o.processorOptions.events) || [];
    ev.forEach(e => this.add(e));
    this.port.onmessage = m => { const d = m.data || {}; if (d.t === 'ev') this.add(d); else if (d.t === 'clear') { this.q = []; if (this.mute || (this.cur && this.cur.type === 'tapestop')) { this.cur = null; this.mute = true; this.holdEnd = Infinity; } else if (this.cur) { this.cur = null; this.xf = this.XF; } } else if (d.t === 'go') { if (this.mute) { this.mute = false; this.fin = this.FIN; } } };
  }
  add(e) {
    const s = Math.round(e.at * sampleRate), len = Math.max(64, Math.round(e.dur * sampleRate));
    const h = +e.hold; this.q.push({ type: e.type, p: e.p || {}, sx: e.sx || 0.125, start: s, end: s + len, len: len, hold: isNaN(h) ? 0 : h });
    this.q.sort((a, b) => a.start - b.start);
  }
  rd(c, r) {
    const N = this.N, b = this.buf[c], i = Math.floor(r), fr = r - i;
    const a = b[((i % N) + N) % N], n = b[(((i + 1) % N) + N) % N];
    return a + (n - a) * fr;
  }
  v(p, k, d) { const x = p[k]; return (x === undefined || x === null || x === '' || isNaN(+x)) ? d : +x; }
  process(inputs, outputs) {
    const inp = inputs[0], out = outputs[0], n = out[0].length, chs = out.length, sr = sampleRate, N = this.N, f0 = currentFrame;
    for (let i = 0; i < n; i++) {
      const f = f0 + i;
      for (let c = 0; c < 2; c++) { const src = inp && inp.length ? inp[Math.min(c, inp.length - 1)] : null; this.buf[c][f % N] = src ? src[i] : 0; }
      if (this.cur && f >= this.cur.end) { const c0 = this.cur; this.cur = null; if (c0.type === 'tapestop') { this.mute = true; this.holdEnd = c0.hold < 0 ? Infinity : c0.end + Math.round(c0.hold * sr); this.xf = 0; } else this.xf = this.XF; }
      if (this.mute && f >= this.holdEnd) { this.mute = false; this.fin = this.FIN; }
      while (this.q.length && this.q[0].end <= f) this.q.shift();
      if (this.q.length && f >= this.q[0].start) {
        const e = this.q.shift(); e.f0 = f; e.r = f; e.pos = 0; e.L = 0; e.segEnd = f; e.segStart = f; e.back = 0; e.rev = false; e.off = false;
        if (this.mute) { this.mute = false; this.last[0] = this.last[1] = 0; } this.cur = e; this.xf = this.XF;
      }
      const e = this.cur; let mode = 0, r = 0, g = 1;
      if (e) {
        const t = (f - e.start) / e.len, p = e.p;
        switch (e.type) {
          case 'tapestop': { const rate = Math.pow(Math.max(0, 1 - t), 1 + 3 * this.v(p, 'curve', 0.5)); mode = 1; r = e.r; e.r += rate; g = Math.min(1, rate * 6); break; }
          case 'tapestart': { const rate = Math.pow(Math.min(1, t), 1 + 3 * this.v(p, 'curve', 0.5)); mode = 1; r = e.r; e.r = Math.min(e.r + rate, f); g = Math.min(1, rate * 6); break; }
          case 'stutter': {
            const sl = Math.max(32, this.v(p, 'slice', 1) * e.sx * sr);
            if (!e.L) e.L = sl;
            const rate = Math.pow(2, this.v(p, 'pitch', 0) * t / 12);
            mode = 1; r = Math.min(e.f0 + e.pos, f);
            const fade = Math.min(1, e.pos / (sr * 0.002), (e.L - e.pos) / (sr * 0.003));
            g = Math.max(0, fade) * (1 - this.v(p, 'decay', 0) * t);
            e.pos += rate;
            if (e.pos >= e.L) { e.pos = 0; e.L = Math.max(sr * 0.004, sl * Math.pow(0.5, Math.floor(this.v(p, 'accel', 0) * 4 * t + 1e-9))); }
            break;
          }
          case 'reverse': { mode = 1; r = 2 * e.f0 - f; g = Math.max(0, Math.min(1, (f - e.f0) / (sr * 0.004), (e.end - f) / (sr * 0.004))); break; }
          case 'gate': {
            const P = Math.max(16, this.v(p, 'rate', 1) * e.sx * sr), ph = ((f - e.start) % P) / P, duty = this.v(p, 'duty', 0.5), sm = Math.min(0.25, (sr * 0.002) / P);
            let gg = ph < duty ? 1 : 0; if (ph < sm) gg = ph / sm; else if (ph >= duty && ph < duty + sm) gg = 1 - (ph - duty) / sm;
            g = 1 - this.v(p, 'depth', 1) * (1 - gg); break;
          }
          case 'crush': { mode = 2; break; }
          case 'scramble': {
            const L = Math.max(64, this.v(p, 'slice', 1) * e.sx * sr);
            if (f >= e.segEnd) {
              e.segStart = f; e.segEnd = f + L;
              const range = Math.max(L, this.v(p, 'range', 1) * 16 * e.sx * sr), slots = Math.max(1, Math.floor(range / L));
              if (Math.random() < this.v(p, 'chaos', 0.6)) { e.back = (1 + Math.floor(Math.random() * slots)) * L; e.rev = Math.random() < this.v(p, 'rev', 0.2); } else { e.back = 0; e.rev = false; }
            }
            const pos = f - e.segStart;
            if (e.back) { mode = 1; r = e.rev ? (e.segStart - e.back + L - pos) : (e.segStart - e.back + pos); g = Math.max(0, Math.min(1, pos / (sr * 0.002), (L - pos) / (sr * 0.002))); }
            break;
          }
          case 'dropout': {
            if (f >= e.segEnd) { e.segStart = f; e.segEnd = f + sr * (0.02 + Math.random() * 0.12); e.off = Math.random() < this.v(p, 'amount', 0.4); }
            const pos = f - e.segStart, L = e.segEnd - e.segStart, fd = Math.max(0, Math.min(1, pos / (sr * 0.003), (L - pos) / (sr * 0.003)));
            g = e.off ? 1 - fd : 1; break;
          }
          case 'wow': { const rate = 1 - this.v(p, 'depth', 0.04) * (0.5 - 0.5 * Math.cos(2 * Math.PI * this.v(p, 'rate', 2) * (f - e.start) / sr)); mode = 1; r = e.r; e.r += rate; break; }
        }
      }
      for (let c = 0; c < chs; c++) {
        const cc = Math.min(c, 1), live = this.buf[cc][f % N]; let y;
        if (mode === 1) y = this.rd(cc, r) * g;
        else if (mode === 2) {
          const p = e.p, dn = Math.max(1, Math.round(this.v(p, 'down', 10))), mx = this.v(p, 'mix', 1);
          if ((f - e.start) % dn === 0) { const st = Math.pow(2, this.v(p, 'bits', 5) - 1); this.held[cc] = Math.round(live * st) / st; }
          y = this.held[cc] * mx + live * (1 - mx);
        } else y = live * g;
        if (this.mute && !e) { y = 0; this.last[c] = 0; }
        else if (this.fin > 0) { y *= 1 - this.fin / this.FIN; this.last[c] = y; }
        else if (this.xf > 0) { const k = 1 - this.xf / this.XF; y = this.last[c] * (1 - k) + y * k; } else this.last[c] = y;
        out[c][i] = y;
      }
      if (this.xf > 0) this.xf--;
      if (this.fin > 0 && !this.mute) this.fin--;
    }
    return true;
  }
}
registerProcessor('cds-glitch', CdsGlitch);
