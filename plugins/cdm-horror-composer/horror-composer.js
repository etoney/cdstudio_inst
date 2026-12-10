/*
 * Horror Composer: a guided, step-by-step horror song builder that teaches as it goes.
 * Mounts into every [data-cdm-app="horror-composer"] host as a shadow component.
 * Needs horror-composer-core.js (window.CDMHorrorCore). Castle Danger Music Company.
 */
(function () {
  'use strict';
  var H = window.CDMHorrorCore;
  if (!H) return;
  var STORE = 'cdm-horror-composer-v1';
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ================= Audio ================= */
  function Engine() {
    this.ctx = null;
    this.bus = null;
    this.timer = null;
    this.onTick = null;
    this.onStop = null;
    this.playing = false;
  }

  Engine.prototype.ensure = function (shared) {
    // On the Studio page the composer shares the Studio's audio context, so both run on one clock.
    if (shared && this.ctx !== shared) this.ctx = null;
    if (!this.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC && !shared) return null;
      // Let iPhone play through the silent switch, like a music app.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
      var ctx = this.ctx = shared || new AC();
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14; this.comp.ratio.value = 4;
      this.out = ctx.createGain(); this.out.gain.value = 0.8;
      this.comp.connect(this.out); this.out.connect(ctx.destination);
      this.verb = ctx.createConvolver();
      this.verb.buffer = this.impulse(3.2);
      this.verbGain = ctx.createGain(); this.verbGain.gain.value = 0.42;
      this.verb.connect(this.verbGain); this.verbGain.connect(this.comp);
      this.noise = this.noiseBuffer();
      // Unlock on iOS with a silent buffer.
      var b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0);
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
    return this.ctx;
  };

  Engine.prototype.impulse = function (sec) {
    var ctx = this.ctx, len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  };

  Engine.prototype.noiseBuffer = function () {
    var ctx = this.ctx, len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  };

  /* A synthetic choir voice: detuned saws through vowel formants. add: an extra interval sung against it (0 for none). */
  Engine.prototype.choir = function (t, f, dur, v, vowel, add, atk) {
    var ctx = this.ctx, g = ctx.createGain(); g.connect(this.dest(0.7));
    var end = this.env(g, t, atk, 0.05 * v, dur, 0.8);
    var F = vowel === 'mm' ? [[300, 5, 1], [600, 6, 0.2]] : vowel === 'oo' ? [[400, 6, 1], [800, 7, 0.5]] : [[730, 6, 1], [1090, 7, 0.6], [2440, 9, 0.35]];
    F.forEach(function (fm) {
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fm[0]; bp.Q.value = fm[1];
      var fg = ctx.createGain(); fg.gain.value = fm[2] * 3; bp.connect(fg); fg.connect(g);
      [-14, 0, 15].forEach(function (c) { this.osc('sawtooth', f, t, end, bp, c); }, this);
      if (add) this.osc('sawtooth', f * Math.pow(2, add / 12), t, end, bp, 7);
    }, this);
    return end;
  };

  Engine.prototype.drive = function () {
    if (!this._drive) {
      var c = new Float32Array(1024);
      for (var i = 0; i < 1024; i++) { var x = i / 511.5 - 1; c[i] = Math.tanh(x * 6) / Math.tanh(6); }
      this._drive = c;
    }
    return this._drive;
  };

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  Engine.prototype.dest = function (wet) {
    var g = this.ctx.createGain();
    g.connect(this.bus);
    var s = this.ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(this.busVerb);
    return g;
  };

  Engine.prototype.env = function (gainNode, t, a, peak, hold, r) {
    var g = gainNode.gain;
    g.setValueAtTime(0.0001, t);
    g.linearRampToValueAtTime(peak, t + a);
    g.setValueAtTime(peak, t + Math.max(a, hold));
    g.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + r);
    return t + Math.max(a, hold) + r + 0.05;
  };

  Engine.prototype.osc = function (type, freq, t, end, outNode, detune) {
    var o = this.ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (detune) o.detune.value = detune;
    o.connect(outNode); o.start(t); o.stop(end);
    return o;
  };

  Engine.prototype.noiseSrc = function (t, end, outNode) {
    var n = this.ctx.createBufferSource();
    n.buffer = this.noise; n.loop = true;
    n.connect(outNode); n.start(t, Math.random() * 1.5); n.stop(end);
    return n;
  };

  Engine.prototype.voice = function (e, t, spb) {
    var ctx = this.ctx, dur = e.dur * spb, f = mtof(e.midi), v = e.vel;
    var g, end, lp;
    switch (e.track) {
      case 'pad': {
        var sound = e.sound || 'strings';
        g = ctx.createGain(); g.connect(this.dest(sound === 'organ' ? 0.5 : sound === 'stabs' ? 0.35 : 0.7));
        if (sound === 'choir' || sound === 'hum') {
          this.choir(t, f, dur, v * 1.4, sound === 'hum' ? 'mm' : 'ah', 0, 0.6);
          break;
        }
        if (sound === 'stabs') {
          // Hard, distorted string stab: three detuned saws through a clipper, bright and short.
          var sh = ctx.createWaveShaper(); sh.curve = this.drive(); sh.connect(g);
          lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.3); lp.connect(sh);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11 * v, t + 0.006);
          g.gain.setTargetAtTime(0.0001, t + Math.max(0.08, dur), 0.05); end = t + Math.max(0.08, dur) + 0.35;
          this.osc('sawtooth', f, t, end, lp, -12); this.osc('sawtooth', f, t, end, lp, 0); this.osc('sawtooth', f, t, end, lp, 13);
        } else if (sound === 'organ') {
          end = this.env(g, t, 0.06, 0.07 * v, dur, 0.5);
          [[1, 1], [2, 0.5], [3, 0.25], [0.5, 0.6], [4, 0.12]].forEach(function (h) {
            var hg = ctx.createGain(); hg.gain.value = h[1]; hg.connect(g);
            this.osc('sine', f * h[0], t, end, hg);
          }, this);
        } else {
          lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700 + 900 * v; lp.Q.value = 0.6;
          lp.connect(g);
          end = this.env(g, t, sound === 'tremolo' ? 0.15 : 0.7, 0.055 * v, dur, 0.9);
          if (sound === 'tremolo') {
            var trem = ctx.createGain(); trem.gain.value = 0.55; trem.connect(lp);
            var lfo = ctx.createOscillator(), depth = ctx.createGain();
            lfo.frequency.value = 7 + Math.random(); depth.gain.value = 0.45;
            lfo.connect(depth); depth.connect(trem.gain); lfo.start(t); lfo.stop(end);
            this.osc('sawtooth', f, t, end, trem, -6); this.osc('sawtooth', f, t, end, trem, 6);
          } else {
            this.osc('sawtooth', f, t, end, lp, -8); this.osc('sawtooth', f, t, end, lp, 8);
            this.osc('triangle', f / 2, t, end, lp);
          }
        }
        break;
      }
      case 'bass': {
        g = ctx.createGain(); g.connect(this.dest(0.15));
        lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260 + 300 * v; lp.Q.value = 3; lp.connect(g);
        end = this.env(g, t, 0.012, 0.26 * v, Math.max(0.02, dur - 0.08), 0.25);
        this.osc('sawtooth', f, t, end, lp); this.osc('sine', f, t, end, g);
        break;
      }
      case 'pedal': {
        if (e.sound === 'choir' || e.sound === 'children') {
          // choir: a screaming "ah" with a tritone sung against each note; children: a soft "oo".
          end = this.choir(t, f, dur, v, e.sound === 'choir' ? 'ah' : 'oo', e.sound === 'choir' ? 6 : 0, e.sound === 'choir' ? 0.12 : 0.8);
          break;
        }
        g = ctx.createGain(); g.connect(this.dest(0.8));
        end = this.env(g, t, 1.2, 0.05 * v, dur, 1.2);
        var vib = ctx.createOscillator(), vd = ctx.createGain();
        vib.frequency.value = 4.5; vd.gain.value = 5; vib.connect(vd);
        var o1 = this.osc('sine', f, t, end, g), o2 = this.osc('triangle', f * 1.002, t, end, g);
        vd.connect(o1.detune); vd.connect(o2.detune); vib.start(t); vib.stop(end);
        break;
      }
      case 'motif': {
        g = ctx.createGain(); g.connect(this.dest(0.6));
        if (e.sound === 'plain') {
          end = this.env(g, t, 0.01, 0.16 * v, dur * 0.8, 0.2);
          this.osc('triangle', f, t, end, g);
        } else if (e.sound === 'musicbox' || e.sound === 'lullaby') {
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * v, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); end = t + 2.3;
          this.osc('sine', f, t, end, g);
          var hg = ctx.createGain(); hg.gain.value = 0.25; hg.connect(g); this.osc('sine', f * 4.01, t, end, hg);
        } else if (e.sound === 'scream') {
          // A violin screech that bends up as it is held.
          end = this.env(g, t, 0.02, 0.1 * v, dur * 0.95, 0.25);
          lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 2400; lp.Q.value = 0.9; lp.connect(g);
          [-9, 9].forEach(function (c) {
            var o = this.osc('sawtooth', f, t, end, lp, c);
            o.frequency.setValueAtTime(f, t + 0.05); o.frequency.exponentialRampToValueAtTime(f * Math.pow(2, 1.5 / 12), end);
          }, this);
        } else {
          end = this.env(g, t, 0.08, 0.12 * v, dur * 0.9, 0.5);
          lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(g);
          this.osc('sawtooth', f, t, end, lp, -4); this.osc('square', f, t, end, lp, 4);
        }
        break;
      }
      case 'perc': this.drum(e, t); break;
    }
  };

  Engine.prototype.drum = function (e, t) {
    var ctx = this.ctx, D = H.DRUMS, v = e.vel, g, o, f;
    g = ctx.createGain();
    switch (e.midi) {
      case D.kick:
        g.connect(this.dest(0.1));
        o = this.osc('sine', 110, t, t + 0.6, g); o.frequency.exponentialRampToValueAtTime(38, t + 0.16);
        g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        break;
      case D.timp:
        g.connect(this.dest(0.6));
        o = this.osc('sine', 98, t, t + 1.8, g); o.frequency.exponentialRampToValueAtTime(82, t + 0.4);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.connect(g);
        this.noiseSrc(t, t + 0.25, f);
        g.gain.setValueAtTime(0.75 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (v > 0.5 ? 1.7 : 0.5));
        break;
      case D.tom:
        g.connect(this.dest(0.35));
        o = this.osc('sine', 150, t, t + 0.5, g); o.frequency.exponentialRampToValueAtTime(85, t + 0.25);
        g.gain.setValueAtTime(0.6 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        break;
      case D.snare:
        g.connect(this.dest(0.3));
        f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.8; f.connect(g);
        this.noiseSrc(t, t + 0.3, f); this.osc('triangle', 185, t, t + 0.1, g);
        g.gain.setValueAtTime(0.55 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        break;
      case D.tick:
        g.connect(this.dest(0.25));
        o = this.osc('square', 2400, t, t + 0.05, g);
        f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000; f.connect(g);
        this.noiseSrc(t, t + 0.03, f);
        g.gain.setValueAtTime(0.12 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        break;
      case D.taiko: case D.taikoHi: case D.battle: {
        var hi = e.midi === D.taikoHi, bt = e.midi === D.battle;
        g.connect(this.dest(0.3));
        o = this.osc('sine', hi ? 180 : bt ? 120 : 75, t, t + 0.9, g); o.frequency.exponentialRampToValueAtTime(hi ? 120 : bt ? 70 : 42, t + 0.2);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hi ? 2200 : 900; f.connect(g);
        this.noiseSrc(t, t + 0.08, f);
        g.gain.setValueAtTime((hi ? 0.5 : 1) * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (hi ? 0.25 : bt ? 0.4 : 0.8));
        break;
      }
      case D.anvil:
        g.connect(this.dest(0.35));
        [1, 2.76, 5.4].forEach(function (k, i) { var hg = ctx.createGain(); hg.gain.value = [0.5, 0.3, 0.2][i]; hg.connect(g); this.osc('square', 1180 * k, t, t + 0.7, hg); }, this);
        g.gain.setValueAtTime(0.12 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        break;
      case D.gong:
        g.connect(this.dest(0.8));
        [1, 1.48, 2.13, 2.9].forEach(function (k) { this.osc('sine', 62 * k, t, t + 4, g); }, this);
        f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 0.7; f.connect(g);
        this.noiseSrc(t, t + 1.5, f);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.4 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.8);
        break;
      case D.block: case D.bell:
        g.connect(this.dest(e.midi === D.bell ? 0.8 : 0.3));
        (e.midi === D.bell ? [[1, 0.5], [2.4, 0.3], [3.0, 0.2], [4.3, 0.12]] : [[1, 1]]).forEach(function (h) {
          var hg = ctx.createGain(); hg.gain.value = h[1]; hg.connect(g); this.osc('sine', (e.midi === D.bell ? 196 : 900) * h[0], t, t + 3.5, hg);
        }, this);
        g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (e.midi === D.bell ? 3.3 : 0.08));
        break;
      case D.chains: case D.rattle:
        g.connect(this.dest(0.4));
        f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = e.midi === D.chains ? 5200 : 3000; f.Q.value = 3; f.connect(g);
        for (var cj = 0; cj < 6; cj++) this.noiseSrc(t + cj * 0.035 + Math.random() * 0.02, t + cj * 0.035 + 0.03, f);
        g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        break;
      case D.roll:
        g.connect(this.dest(0.3));
        f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 0.8; f.connect(g);
        this.noiseSrc(t, t + 0.15, f);
        g.gain.setValueAtTime(0.4 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        break;
      case D.crash:
        g.connect(this.dest(0.6));
        f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 4500; f.connect(g);
        this.noiseSrc(t, t + 2.2, f);
        g.gain.setValueAtTime(0.3 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
        break;
    }
  };

  /* Can the Studio on this page play our parts on its own players? (studio.js 1.8.3 and later) */
  function studioVoices() {
    var S = window.CDStudio;
    return S && typeof S.voices === 'function' ? S : null;
  }

  /* Play a built song. opts.loop repeats it. onTick(beat) drives the playhead.
   * opts.studio: the Studio tracks for the parts (H.studioTracks) and opts.settings, to play them on the Studio's players. */
  Engine.prototype.play = function (song, opts) {
    opts = opts || {};
    var S = studioVoices(), self = this;
    if (S && opts.studio && opts.studio.length) {
      this.stop(true);
      var gen = this.gen = (this.gen || 0) + 1;
      this.playing = true;
      // Ask the Studio for its players; fall back to the built-in sounds if that fails.
      Promise.resolve().then(function () { return S.voices({ tracks: opts.studio }); }).then(function (player) {
        if (gen !== self.gen || !self.playing) { if (player) player.stop(); return; }
        self.player = player; self.parts = {}; self.settings = opts.settings;
        opts.studio.forEach(function (t, i) { self.parts[t.composer.part] = i; });
        self.run(song, opts, player.ctx);
      }).catch(function (e) {
        if (window.console) console.warn('Horror Composer: Studio players unavailable, using built-in sounds', e);
        if (gen === self.gen && self.playing) { self.player = null; self.run(song, opts); }
      });
      return true;
    }
    this.stop(true);
    return this.run(song, opts);
  };

  Engine.prototype.run = function (song, opts, shared) {
    var ctx = this.ensure(shared);
    if (!ctx) return false;
    this.halt();
    this.playing = true;
    // Sections can have their own tempo, so beats turn into seconds through the song's tempo map.
    var self = this, spb = 60 / song.bpm, idx = 0, start = ctx.currentTime + 0.08, events = song.events;
    var songLen = H.beatTime(song, song.beats);
    this.bus = ctx.createGain(); this.bus.connect(this.comp);
    this.busVerb = ctx.createGain(); this.busVerb.connect(this.verb);
    this.playing = true;
    this.song = song; this.start = start; this.spb = spb; this.loop = !!opts.loop;

    function pump() {
      if (!self.playing) return;
      var horizon = ctx.currentTime + 0.25;
      while (true) {
        if (idx >= events.length) {
          if (self.loop) { idx = 0; start += songLen; self.start = start; continue; }
          break;
        }
        var e = events[idx], t = start + H.beatTime(song, e.t);
        if (t > horizon) break;
        if (t >= ctx.currentTime - 0.02) {
          var at = Math.max(t, ctx.currentTime), pi = self.player ? self.parts[e.track] : null;
          if (pi != null) {
            var m = H.studioNote(self.settings, e.track, e);
            var dur = e.track === 'perc' ? 15 / H.bpmAt(song, e.t) : H.beatTime(song, e.t + e.dur) - H.beatTime(song, e.t);
            if (m != null) self.player.note(pi, at, m, dur, Math.max(0.05, Math.min(1, e.vel)));
          } else self.voice(e, at, 60 / H.bpmAt(song, e.t));
        }
        idx++;
      }
      if (!self.loop && idx >= events.length && ctx.currentTime > start + songLen + 0.5) { self.stop(); return; }
      self.timer = setTimeout(pump, 40);
    }
    pump();
    (function frame() {
      if (!self.playing) return;
      var beat = H.timeBeat(song, ctx.currentTime - self.start);
      if (self.onTick) self.onTick(Math.max(0, beat), song);
      requestAnimationFrame(frame);
    })();
    return true;
  };

  Engine.prototype.stop = function (quiet) {
    var wasPlaying = this.playing;
    this.playing = false;
    this.gen = (this.gen || 0) + 1;
    if (this.player) { try { this.player.stop(); } catch (e) { /* gone */ } this.player = null; }
    this.halt();
    if (wasPlaying && !quiet && this.onStop) this.onStop();
  };

  /* Stop scheduling and fade out the built-in sounds. */
  Engine.prototype.halt = function () {
    clearTimeout(this.timer);
    if (this.bus && this.ctx) {
      var bus = this.bus, bv = this.busVerb, t = this.ctx.currentTime;
      bus.gain.setTargetAtTime(0, t, 0.06); bv.gain.setTargetAtTime(0, t, 0.06);
      setTimeout(function () { try { bus.disconnect(); bv.disconnect(); } catch (e) { /* gone */ } }, 600);
      this.bus = null;
    }
  };

  /* ================= Steps ================= */
  var STEPS = [
    { id: 'mood', label: 'Mood', title: 'Pick a fear',
      lesson: 'Every horror cue starts with one question: what should the listener feel? Choose a mood. The composer will recommend keys, a tempo and every part to match it, and you can change any of them along the way.' },
    { id: 'key', label: 'Key', title: 'Choose a key',
      lesson: 'A key is the home note (the tonic) plus the scale built on it. In modern tuning every key has the same intervals, so the big differences come from the scale you pick and how low or high the music sits. Start with a recommended key, or choose your own below.' },
    { id: 'tempo', label: 'Tempo', title: 'Set the pulse',
      lesson: 'Tempo is how many beats there are in a minute (BPM). Your listener’s body follows it: slower than a resting heartbeat feels heavy and dreadful, walking pace feels like stalking, and anything past 130 feels like running for your life.' },
    { id: 'prog', label: 'Harmony', title: 'Build the harmony',
      lesson: 'A chord progression is the order of chords under the music. Each choice below is four bars long and repeats. Horror harmony often uses chords from outside the key: they sound wrong in exactly the right way.' },
    { id: 'bass', label: 'Bass', title: 'Lay the bass',
      lesson: 'The bass is the floor of the music. The same chords feel very different over a still bass, a pulsing bass or a bass that creeps. Try each one with Hear this step.' },
    { id: 'perc', label: 'Drums', title: 'Add the drums',
      lesson: 'Percussion controls energy. In horror, drums are often used sparingly: a single deep hit can be scarier than a full beat.' },
    { id: 'pedal', label: 'Pedal', title: 'Pedal points and color',
      lesson: 'A pedal point is a note held still while the harmony moves around it. A high one stretches tension like a wire. Choose a pedal point, then the sound that plays your chords.' },
    { id: 'motif', label: 'Motif', title: 'Give it a motif',
      lesson: 'A motif is a short musical idea the listener can remember. Horror motifs are usually tiny: two or three notes. The best ones are easy to recognize when they come back.' },
    { id: 'form', label: 'Sections', title: 'Build the sections',
      lesson: 'A song is made of sections: an intro, a theme, a build, a climax and so on. Add, repeat and reorder them here. Each section can move to a new key. How far it moves, and how the music gets there, decides how big the shock is.' },
    { id: 'arrange', label: 'Arrange', title: 'Arrange the song',
      lesson: 'Arranging is deciding which parts play in each section. Building up by adding layers, then taking them away, gives the song its shape. Tap a square to switch a part on or off, and use the arrows to move, copy or remove a section.' },
    { id: 'done', label: 'Your song', title: 'Your horror song',
      lesson: 'Here is everything you chose, with the reasons. Play it from the top, download it as MIDI to keep working in your DAW, or go back to any step and try something else.' }
  ];

  var CHOICE_TABLE = {
    prog: function () { return H.PROGRESSIONS; }, bass: function () { return H.BASSES; }, perc: function () { return H.PERCS; },
    pedal: function () { return H.PEDALS; }, motif: function () { return H.MOTIFS; }
  };

  /* ================= UI ================= */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'cls') n.className = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  function load() {
    try { var raw = JSON.parse(localStorage.getItem(STORE) || 'null'); if (raw) return { s: H.sanitize(raw.s), step: raw.step | 0 }; } catch (e) { /* private mode */ }
    return null;
  }
  function save(state) {
    try { localStorage.setItem(STORE, JSON.stringify({ s: state.s, step: state.step })); } catch (e) { /* private mode */ }
  }

  function keyboard(tonic, mode, highlightNotes) {
    var W = 24, Hh = 92, whites = [0, 2, 4, 5, 7, 9, 11], blacks = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 };
    var steps = {}, inScale = {};
    H.MODES[mode].steps.forEach(function (s, i) { steps[(tonic + s) % 12] = i + 1; inScale[(tonic + s) % 12] = true; });
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + (W * 14 + 2) + ' ' + (Hh + 30));
    svg.setAttribute('class', 'hc-kb'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', H.keyName(tonic, mode) + ': ' + H.MODES[mode].steps.map(function (s) { return H.noteName(tonic + s, true); }).join(', '));
    function rect(x, y, w, h, cls) {
      var r = document.createElementNS(SVGNS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h); r.setAttribute('class', cls);
      svg.appendChild(r);
    }
    function label(x, y, t, cls) {
      var tx = document.createElementNS(SVGNS, 'text');
      tx.setAttribute('x', x); tx.setAttribute('y', y); tx.setAttribute('class', cls); tx.textContent = t;
      svg.appendChild(tx);
    }
    var sharp = { 1: 1, 4: 1, 6: 1, 9: 1, 11: 1 }[tonic];
    for (var o = 0; o < 2; o++) {
      whites.forEach(function (pc, i) {
        var x = 1 + (o * 7 + i) * W, cls = 'w' + (inScale[pc] ? ' on' : '') + (pc === tonic ? ' root' : '');
        rect(x, 1, W, Hh, cls);
        if (inScale[pc]) label(x + W / 2, Hh + 18, H.noteName(pc, sharp), 'nm' + (pc === tonic ? ' root' : ''));
      });
      Object.keys(blacks).forEach(function (k) {
        var pc = +k, x = 1 + (o * 7 + blacks[k]) * W + W * 0.66;
        rect(x, 1, W * 0.68, Hh * 0.6, 'b' + (inScale[pc] ? ' on' : '') + (pc === tonic ? ' root' : ''));
        if (inScale[pc]) label(x + W * 0.34, Hh + 18, H.noteName(pc, sharp), 'nm' + (pc === tonic ? ' root' : ''));
      });
    }
    return svg;
  }

  function mount(host) {
    if (host.shadowRoot) return;
    var root = host.attachShadow({ mode: 'open' });
    var tpl = host.querySelector('template');
    if (tpl) root.appendChild(tpl.content.cloneNode(true));
    else root.appendChild(el('main', { cls: 'app hc' }, [
      el('h1', null, ['Horror ', el('span', { text: 'Composer' })]),
      el('p', { cls: 'lead', text: 'Build a horror soundtrack one step at a time, and learn why every choice is scary.' }),
      el('div', { id: 'hc-app' })
    ]));
    if (host.getAttribute('data-title') === 'no') {
      var h1 = root.querySelector('h1'), lead = root.querySelector('.lead');
      if (h1) h1.hidden = true; if (lead) lead.hidden = true;
    }
    var app = root.getElementById ? root.getElementById('hc-app') : root.querySelector('#hc-app');
    if (!app) { app = el('div', { id: 'hc-app' }); (root.querySelector('main') || root).appendChild(app); }
    var appsUrl = host.getAttribute('data-apps-url') || '/interactive-applications/';
    var isOverlay = host.getAttribute('data-mode') === 'overlay';
    if (!isOverlay) {
      var mainEl = root.querySelector('main');
      if (mainEl) mainEl.insertBefore(el('p', { cls: 'hc-appslink' }, [el('a', { href: appsUrl, target: '_top' }, ['← All apps'])]), mainEl.firstChild);
    }
    var opts = {
      studioUrl: host.getAttribute('data-studio-url') || '/project/castle-danger-studio/',
      overlay: isOverlay ? overlay(host, root, appsUrl) : null
    };
    start(root, app, opts);
  }

  /* On the Studio page the composer floats over the Studio: a Composer button, and a full-screen panel. */
  var AUTOSHOW = 'cdm-horror-composer-autoshow';
  var AUTOPLAY = 'cdm-horror-composer-autoplay';
  var SENT = 'cdm-horror-composer-sent';   // sessionStorage: the next load follows Send to Studio
  function overlay(host, root, appsUrl) {
    // Live at the end of <body> like the Studio does, so no page container can trap it underneath.
    if (host.parentNode !== document.body) document.body.appendChild(host);
    var main = root.querySelector('main');
    var auto = true;
    try { auto = localStorage.getItem(AUTOSHOW) !== 'no'; } catch (e) { /* private mode */ }
    var box = el('input', { type: 'checkbox', checked: auto });
    box.addEventListener('change', function () { try { localStorage.setItem(AUTOSHOW, box.checked ? 'yes' : 'no'); } catch (e) { /* private mode */ } });
    // Back to Studio sits top right, where the Studio's own Exit is. A click that lands on the Studio
    // right after closing is swallowed (see api.close), so a quick double click can't leave the Studio.
    var close = el('button', { type: 'button', cls: 'hc-close', 'aria-label': 'Close the Composer and go to the Studio' }, ['✕ Back to Studio']);
    var apps = el('a', { cls: 'hc-apps', href: appsUrl || '/interactive-applications/', target: '_top' }, ['← All apps']);
    var panel = el('div', { cls: 'hc-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Castle Danger Studio Composer' }, [
      el('div', { cls: 'hc-ovbar' }, [
        el('div', { cls: 'hc-ovleft' }, [apps]),
        el('div', { cls: 'hc-ovtitle', 'aria-hidden': 'true' }, [
          el('img', { cls: 'hc-raven', src: host.getAttribute('data-raven-url') || '', alt: '', width: '55', height: '60' }),
          el('span', {}, ['CASTLE DANGER STUDIO COMPOSER'])
        ]),
        el('div', { cls: 'hc-ovright' }, [
          el('label', { cls: 'hc-auto' }, [box, ' Open the Composer with the Studio']),
          close
        ])
      ])
    ]);
    if (main) panel.appendChild(main);
    var launch = el('button', { type: 'button', cls: 'play hc-launch', 'aria-haspopup': 'dialog' }, ['☠ Composer']);
    root.appendChild(launch);
    root.appendChild(panel);
    // Dock the Composer button in the Studio's header, beside Full screen, so it never covers
    // the Studio itself. The floating button stays only until the Studio's header is there.
    var docked = null;
    function dock() {
      if (docked) return true;
      var studio = document.querySelector('.cdm-studio');
      var sr = studio && studio.shadowRoot;
      var bar = sr && sr.querySelector('.winbtns');
      if (!bar) return false;
      docked = document.createElement('button');
      docked.type = 'button'; docked.className = 'btn'; docked.id = 'bComposer';
      docked.setAttribute('aria-haspopup', 'dialog');
      docked.title = 'Open the Castle Danger Studio Composer';
      docked.textContent = '☠ Composer';
      docked.addEventListener('click', function () { api.open(); });
      bar.insertBefore(docked, bar.firstChild);
      launch.hidden = true; launch.classList.add('hc-docked');
      return true;
    }
    if (!dock()) {
      var tries = 0, timer = setInterval(function () { if (dock() || ++tries > 60) clearInterval(timer); }, 250);
    }
    var api = {
      panel: panel,
      onClose: null,
      open: function () {
        panel.classList.add('open'); launch.hidden = true;
        document.documentElement.classList.add('hc-ov-open');
        setTimeout(function () { close.focus(); }, 30);
      },
      close: function () {
        closedAt = Date.now();
        panel.classList.remove('open'); launch.hidden = !!docked;
        document.documentElement.classList.remove('hc-ov-open');
        if (api.onClose) api.onClose();
        (docked || launch).focus();
      }
    };
    var closedAt = 0;
    document.addEventListener('click', function (e) {
      if (Date.now() - closedAt < 600 && !panel.classList.contains('open')) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    launch.addEventListener('click', api.open);
    close.addEventListener('click', api.close);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') api.close(); });
    // Open by itself whenever the Studio opens, except on the reload that follows Send to Studio,
    // which should land in the Studio with the new song.
    var skip = false;
    try {
      skip = sessionStorage.getItem(SENT) === '1';
      sessionStorage.removeItem(SENT);
    } catch (e) { /* private mode */ }
    if (auto && !skip) api.open();
    return api;
  }

  function start(root, app, opts) {
    opts = opts || {};
    var saved = load();
    var state = saved || { s: H.defaultSettings('dread'), step: 0 };
    state.step = Math.max(0, Math.min(STEPS.length - 1, state.step));
    var engine = new Engine();
    var mode = null; // 'song' | 'step' | 'scale'

    /* --- static frame --- */
    var stepNav = el('nav', { cls: 'hc-steps', 'aria-label': 'Steps' });
    var stepBox = el('div', { cls: 'hc-stepsbox scroll-x' }, [stepNav]);
    var playSong = el('button', { cls: 'play hc-playsong', type: 'button' }, ['Play song']);
    var hearStep = el('button', { cls: 'hc-hear', type: 'button' }, ['Hear this step']);
    var readout = el('span', { cls: 'hc-readout', 'aria-live': 'polite' });
    // Play each choice as soon as it is picked (on by default, remembered).
    var autoplay = true;
    try { autoplay = localStorage.getItem(AUTOPLAY) !== 'no'; } catch (e) { /* private mode */ }
    var autoBox = el('input', { type: 'checkbox', checked: autoplay });
    autoBox.addEventListener('change', function () {
      autoplay = autoBox.checked;
      try { localStorage.setItem(AUTOPLAY, autoplay ? 'yes' : 'no'); } catch (e) { /* private mode */ }
    });
    var autoLabel = el('label', { cls: 'hc-auto hc-autoplay' }, [autoBox, ' Play my choices']);
    var timeline = el('div', { cls: 'hc-timeline', 'aria-hidden': 'true' });
    var head = el('div', { cls: 'hc-head' });
    var body = el('div', { cls: 'hc-body' });
    var back = el('button', { type: 'button', cls: 'hc-back' }, ['← Back']);
    var next = el('button', { type: 'button', cls: 'play hc-next' }, ['Next →']);
    var transport = el('div', { cls: 'hc-transport panel' }, [
      el('div', { cls: 'hc-tbtns' }, [playSong, hearStep, autoLabel]), readout, timeline
    ]);
    app.appendChild(stepBox);
    app.appendChild(transport);
    app.appendChild(head);
    app.appendChild(body);
    app.appendChild(el('div', { cls: 'hc-nav' }, [back, next]));

    var segs = [];
    var playhead = el('i', { cls: 'hc-ph' });
    var sel = null; // the section picked on the Sections step
    var tlKey = '';
    function buildTimeline() {
      var form = state.s.form, names = H.sectionNames(form);
      var key = form.map(function (x, i) { return names[i] + x.bars; }).join('|');
      if (key === tlKey) return;
      tlKey = key; segs = []; timeline.textContent = '';
      form.forEach(function (sec, i) {
        var seg = el('span', { cls: 'hc-seg', style: 'flex:' + sec.bars + ' 1 0', title: names[i] }, [names[i]]);
        segs.push(seg); timeline.appendChild(seg);
      });
      timeline.appendChild(playhead);
      timeline.dataset.total = H.totalBars(form);
    }

    function setPlayingUi() {
      playSong.textContent = mode === 'song' ? 'Stop' : 'Play song';
      playSong.setAttribute('aria-pressed', mode === 'song' ? 'true' : 'false');
      hearStep.textContent = mode === 'step' ? 'Stop' : 'Hear this step';
      hearStep.setAttribute('aria-pressed', mode === 'step' ? 'true' : 'false');
      timeline.classList.toggle('live', mode === 'song');
      if (mode !== 'song') { playhead.style.left = '0%'; segs.forEach(function (x) { x.classList.remove('now'); }); }
      var sb = body.querySelector('.hc-scalebtn');
      if (sb) { sb.textContent = mode === 'scale' ? 'Stop' : 'Hear the scale'; sb.setAttribute('aria-pressed', mode === 'scale' ? 'true' : 'false'); }
    }
    engine.onStop = function () { mode = null; setPlayingUi(); };
    engine.onTick = function (beat, song) {
      if (mode !== 'song') return;
      var pct = Math.min(100, beat / song.beats * 100);
      playhead.style.left = pct + '%';
      song.sections.forEach(function (sec, i) {
        var on = beat >= sec.startBeat && beat < sec.startBeat + sec.bars * 4;
        if (segs[i]) segs[i].classList.toggle('now', on);
      });
    };

    function play(kind) {
      if (mode === kind) { engine.stop(); return; }
      var song = kind === 'song' ? H.buildSong(state.s) : kind === 'scale' ? H.buildScale(state.s) : H.buildPreview(state.s, STEPS[state.step].id, sel);
      var studio = kind === 'scale' ? null : H.studioTracks(state.s);
      if (!engine.play(song, { loop: kind === 'step', studio: studio, settings: JSON.parse(JSON.stringify(state.s)) })) { readout.textContent = 'Your browser can’t play audio here.'; return; }
      mode = kind; setPlayingUi();
    }
    // Restart a running preview so a new choice is heard right away.
    function refreshAudio() {
      if (mode === 'step') { mode = null; play('step'); }
      else if (mode === 'song') { mode = null; play('song'); }
      else if (mode === 'scale') { engine.stop(true); mode = null; setPlayingUi(); }
    }
    playSong.addEventListener('click', function () { play('song'); });
    hearStep.addEventListener('click', function () { play('step'); });
    back.addEventListener('click', function () { go(state.step - 1); });
    next.addEventListener('click', function () { go(state.step + 1); });

    function change(key, value) {
      state.s[key] = value;
      save(state); render(); afterPick();
    }

    // With "Play my choices" on, a pick starts the step preview when nothing else is playing.
    function afterPick() {
      var id = STEPS[state.step].id;
      if (autoplay && (mode === null || mode === 'scale') && id !== 'done' && id !== 'arrange') {
        if (mode === 'scale') engine.stop(true);
        mode = null; play('step');
      } else {
        refreshAudio();
      }
    }

    function go(i) {
      if (i < 0 || i >= STEPS.length) return;
      state.step = i; save(state); render();
      if (mode === 'step' || mode === 'scale') { engine.stop(true); mode = null; setPlayingUi(); }
      // Bring the top of the step into view on small screens.
      if (opts.overlay) {
        var pn = opts.overlay.panel, rel = head.getBoundingClientRect().top - pn.getBoundingClientRect().top;
        if (rel < 0) pn.scrollTo({ top: pn.scrollTop + rel - 110, behavior: 'smooth' });
      } else {
        var top = head.getBoundingClientRect().top + window.scrollY - 90;
        if (head.getBoundingClientRect().top < 0) window.scrollTo({ top: top, behavior: 'smooth' });
      }
      var cur = stepNav.querySelector('[aria-current="step"]');
      if (cur) {
        var left = cur.offsetLeft - stepBox.clientWidth / 2 + cur.offsetWidth / 2;
        var move = function () { stepBox.scrollTo({ left: Math.max(0, left), behavior: 'smooth' }); };
        move(); requestAnimationFrame(move);
      }
    }

    function learnLink(id) {
      var L = H.LEARN[id];
      if (!L) return null;
      return el('p', { cls: 'hc-learn' }, ['Learn more: ', el('a', { href: L.href, target: '_top' }, [L.label + ' ↗'])]);
    }

    function card(opts) {
      var b = el('button', {
        type: 'button', cls: 'cc hc-card' + (opts.rec ? ' rec' : ''),
        'aria-pressed': opts.on ? 'true' : 'false', onclick: opts.onclick
      }, [
        opts.rec ? el('span', { cls: 'hc-rec', text: 'Recommended' }) : null,
        el('span', { cls: 'hc-cname', text: opts.name }),
        opts.sub ? el('span', { cls: 'hc-csub', text: opts.sub }) : null,
        opts.text ? el('span', { cls: 'hc-ctext', text: opts.text }) : null
      ]);
      return b;
    }

    function whyPanel(title, text, learn, extra) {
      return el('section', { cls: 'panel hc-why' }, [
        el('div', { cls: 'ttl', text: title }),
        el('p', { text: text }),
        extra || null,
        learnLink(learn)
      ]);
    }

    function render() {
      var step = STEPS[state.step], s = state.s;
      // Step strip
      stepNav.textContent = '';
      STEPS.forEach(function (st, i) {
        stepNav.appendChild(el('button', {
          type: 'button', cls: 'hc-step' + (i < state.step ? ' past' : ''),
          'aria-current': i === state.step ? 'step' : false,
          onclick: function () { go(i); }
        }, [el('b', { text: String(i + 1) }), ' ' + st.label]));
      });
      buildTimeline();
      readout.textContent = H.keyName(s.tonic, s.mode) + ' · ' + s.bpm + ' BPM · ' + H.MOODS[s.mood].short;
      head.textContent = '';
      head.appendChild(el('h2', { text: step.title }));
      head.appendChild(el('p', { cls: 'hint hc-lesson', text: step.lesson }));
      hearStep.hidden = step.id === 'done' || step.id === 'arrange';
      back.disabled = state.step === 0;
      next.hidden = state.step === STEPS.length - 1;
      next.textContent = state.step === STEPS.length - 2 ? 'See my song →' : 'Next →';
      body.textContent = '';
      (renderers[step.id] || function () {})(s);
      setPlayingUi();
    }

    function grid(items) { return el('div', { cls: 'hc-cards' }, items); }

    function choiceStep(kind, extraTop, extraWhy) {
      var s = state.s, table = CHOICE_TABLE[kind](), rec = H.recommendedFor(s, kind);
      if (extraTop) body.appendChild(extraTop);
      var cards = Object.keys(table).map(function (id) {
        var it = table[id];
        return card({
          name: it.name, sub: it.roman || null, text: firstSentence(it.why), on: s[kind] === id,
          rec: rec.indexOf(id) >= 0, onclick: function () { change(kind, id); }
        });
      });
      body.appendChild(grid(cards));
      var cur = table[s[kind]];
      body.appendChild(whyPanel('Why it works: ' + cur.name, cur.why, cur.learn || 'theory', extraWhy ? extraWhy(cur) : null));
    }

    /* Move, copy and remove buttons for one section. */
    function secTools(i) {
      var form = state.s.form, names = H.sectionNames(form), name = names[i];
      function act(fn) { return function () { if (fn()) { save(state); render(); refreshAudio(); } }; }
      function tool(label, aria, fn, off) {
        return el('button', { type: 'button', cls: 'hc-tool', 'aria-label': aria, title: aria, disabled: !!off, onclick: act(fn) }, [label]);
      }
      return el('span', { cls: 'hc-tools' }, [
        tool('↑', 'Move ' + name + ' earlier', function () { return H.moveSection(state.s, i, -1); }, i === 0),
        tool('↓', 'Move ' + name + ' later', function () { return H.moveSection(state.s, i, 1); }, i === form.length - 1),
        tool('⧉', 'Duplicate ' + name, function () { var d = H.duplicateSection(state.s, i); if (d && STEPS[state.step].id === 'form') sel = d.id; return !!d; }, !H.canAdd(form, form[i].bars)),
        tool('✕', 'Remove ' + name, function () { return H.removeSection(state.s, i); }, form.length < 2)
      ]);
    }

    /* The key question for one section: change key here, and how to get there. */
    function secEditor(s, i) {
      var sec = s.form[i], T = H.SECTION_TYPES[sec.type];
      var prev = i ? H.sectionTonic(s, s.form[i - 1]) : s.tonic, tonic = H.sectionTonic(s, sec);
      var box = el('div', { cls: 'hc-editbox' });
      function set(k, v) { sec[k] = v; save(state); render(); afterPick(); }
      var used = H.totalBars(s.form) - sec.bars;
      box.appendChild(el('div', { cls: 'hc-barpick' }, [el('span', { cls: 'hc-barlbl', text: 'Length' })].concat(H.BAR_CHOICES.map(function (b) {
        return el('button', { type: 'button', 'aria-pressed': sec.bars === b ? 'true' : 'false', disabled: used + b > H.MAX_BARS,
          onclick: function () { if (H.setBars(state.s, i, b)) { save(state); render(); afterPick(); } } }, [b + ' bars']);
      }))));
      box.appendChild(el('h3', { cls: 'hc-sub', text: 'Change key here?' }));
      var recC = H.recommendedChanges(s, sec.type);
      box.appendChild(grid(Object.keys(H.CHANGES).map(function (id) {
        var c = H.CHANGES[id];
        return card({ name: c.name, sub: 'In ' + H.keyName(s.tonic + c.shift, s.mode), text: firstSentence(c.why),
          on: sec.change === id, rec: recC.indexOf(id) >= 0, onclick: function () { set('change', id); } });
      })));
      if (i > 0 && prev !== tonic) {
        box.appendChild(el('h3', { cls: 'hc-sub', text: 'How should the music get there?' }));
        var recM = H.recommendedMethods(s, sec.type, tonic === s.tonic);
        box.appendChild(grid(Object.keys(H.METHODS).map(function (id) {
          var m = H.METHODS[id];
          return card({ name: m.name, text: m.short, on: sec.method === id, rec: recM.indexOf(id) >= 0, onclick: function () { set('method', id); } });
        })));
        var M = H.METHODS[sec.method];
        box.appendChild(whyPanel('Why it works: ' + M.name, M.why, 'scales', el('p', { cls: 'hc-papernote',
          text: 'From ' + H.keyName(prev, s.mode) + ' to ' + H.keyName(tonic, s.mode) + '. Press Hear this step to hear the way in.' })));
      } else {
        var why = H.CHANGES[sec.change].why;
        box.appendChild(whyPanel(T.name + ': ' + (i === 0 ? 'the first section' : 'same key as before'),
          T.why + ' ' + (sec.change === 'none' ? 'It stays in ' + H.keyName(tonic, s.mode) + '.' : why), 'scales'));
      }
      // Each section can speed up or slow down. Stored as a share of the song tempo, so it follows the Tempo step.
      box.appendChild(el('h3', { cls: 'hc-sub', text: 'Change tempo here?' }));
      var recT = H.recommendedTempos(sec.type), prevBpm = i ? H.sectionBpm(s, s.form[i - 1]) : s.bpm;
      box.appendChild(grid(H.TEMPO_ORDER.map(function (id) {
        var t = H.TEMPOS[id], bpm = H.sectionBpm(s, { tempo: id });
        return card({ name: t.name, sub: bpm + ' BPM', text: t.why,
          on: (sec.tempo || 'same') === id, rec: recT.indexOf(id) >= 0, onclick: function () { set('tempo', id); } });
      })));
      var nowBpm = H.sectionBpm(s, sec);
      box.appendChild(el('p', { cls: 'hc-meter', text: nowBpm === prevBpm
        ? (i ? 'Same tempo as the section before (' + nowBpm + ' BPM).' : 'The song starts at ' + nowBpm + ' BPM.')
        : 'The tempo moves from ' + prevBpm + ' to ' + nowBpm + ' BPM where this section starts. The Studio plays the change too.' }));
      return box;
    }

    function firstSentence(t) { var m = /^[^.!?]+[.!?]/.exec(t); return m ? m[0] : t; }

    var renderers = {
      mood: function (s) {
        body.appendChild(grid(Object.keys(H.MOODS).map(function (id) {
          var m = H.MOODS[id];
          return card({
            name: m.name, sub: m.bpm + ' BPM · ' + H.keyName(m.keys[0].tonic, m.keys[0].mode), text: m.blurb, on: s.mood === id,
            onclick: function () { state.s = H.applyMood(state.s, id); save(state); render(); afterPick(); }
          });
        })));
        body.appendChild(whyPanel('How this works', 'Choosing a mood fills in a recommendation at every step. Press Hear this step at any time to loop four bars of your song as it stands, or Play song to hear the whole thing. Nothing is locked: change anything you like as you go.', 'theory'));
      },

      key: function (s) {
        var m = H.MOODS[s.mood];
        body.appendChild(el('h3', { cls: 'hc-sub', text: 'Recommended for ' + m.short.toLowerCase() }));
        body.appendChild(grid(m.keys.map(function (k) {
          return card({
            name: H.keyName(k.tonic, k.mode), sub: H.MODES[k.mode].alt, text: k.why,
            on: s.tonic === k.tonic && s.mode === k.mode, rec: true,
            onclick: function () { state.s.tonic = k.tonic; state.s.mode = k.mode; save(state); render(); afterPick(); }
          });
        })));
        var tonicSel = el('select', { 'aria-label': 'Home note', onchange: function () { change('tonic', +tonicSel.value); } },
          H.NOTE_NAMES.map(function (n, i) { return el('option', { value: i, selected: i === s.tonic }, [H.noteName(i, { 1: 1, 4: 1, 6: 1, 9: 1, 11: 1 }[i])]); }));
        var modeSel = el('select', { 'aria-label': 'Scale', onchange: function () { change('mode', modeSel.value); } },
          Object.keys(H.MODES).map(function (id) { return el('option', { value: id, selected: id === s.mode }, [H.MODES[id].name]); }));
        body.appendChild(el('div', { cls: 'hc-ctls' }, [
          el('div', { cls: 'ctl' }, [el('label', { text: 'Home note' }), tonicSel]),
          el('div', { cls: 'ctl' }, [el('label', { text: 'Scale' }), modeSel]),
          el('div', { cls: 'ctl hc-ctlbtn' }, [el('label', { text: 'Listen' }),
            el('button', { type: 'button', cls: 'hc-scalebtn', onclick: function () { play('scale'); } }, ['Hear the scale'])])
        ]));
        var md = H.MODES[s.mode];
        body.appendChild(el('div', { cls: 'cd-paper hc-paper' }, [
          el('div', { cls: 'hc-papertitle', text: H.keyName(s.tonic, s.mode) }),
          el('div', { cls: 'scroll-x' }, [keyboard(s.tonic, s.mode)]),
          el('p', { cls: 'hc-papernote', text: 'Red keys are in the scale. The darkest one is the tonic, the note that feels like home.' })
        ]));
        body.appendChild(whyPanel(md.name + ': ' + md.feel, md.why, md.learn));
      },

      tempo: function (s) {
        var m = H.MOODS[s.mood];
        var out = el('output', { cls: 'hc-bpm', text: s.bpm + ' BPM' });
        var slider = el('input', { type: 'range', min: 40, max: 180, step: 1, value: s.bpm, 'aria-label': 'Tempo in beats per minute' });
        slider.addEventListener('input', function () { out.textContent = slider.value + ' BPM'; out.nextSibling.textContent = tempoWord(+slider.value); });
        slider.addEventListener('change', function () { change('bpm', +slider.value); });
        body.appendChild(el('div', { cls: 'panel hc-tempo' }, [
          el('div', { cls: 'ctl' }, [el('label', { text: 'Tempo' }), slider]),
          out, el('span', { cls: 'hc-tword', text: tempoWord(s.bpm) }),
          el('button', { type: 'button', onclick: function () { change('bpm', m.bpm); } }, ['Use the recommended ' + m.bpm + ' BPM'])
        ]));
        body.appendChild(whyPanel('Tempo and the body', 'Most people’s resting heart rate is 60 to 100 beats per minute. Music just below it feels heavy and slow-motion. Music just above it raises the listener’s pulse without them noticing. For ' + m.short.toLowerCase() + ', ' + m.bpm + ' BPM is a good place to start.', 'reading'));
      },

      prog: function () {
        choiceStep('prog', null, function (cur) {
          var names = H.progressionNames(state.s.prog, state.s.tonic);
          return el('div', { cls: 'cd-paper hc-paper hc-chords' }, [
            el('div', { cls: 'hc-papertitle', text: 'In ' + H.keyName(state.s.tonic, state.s.mode) }),
            el('div', { cls: 'hc-chordrow' }, names.map(function (n, i) {
              return el('span', { cls: 'hc-chord' }, [el('b', { text: n }), el('small', { text: 'Bar ' + (i + 1) })]);
            })),
            el('p', { cls: 'hc-papernote', text: cur.roman + '. Roman numerals name each chord by its place in the key, so the same progression works in any key.' })
          ]);
        });
      },
      bass: function () { choiceStep('bass'); },
      perc: function () { choiceStep('perc'); },
      pedal: function (s) {
        choiceStep('pedal');
        body.appendChild(el('h3', { cls: 'hc-sub', text: 'Chord sound' }));
        body.appendChild(grid(Object.keys(H.PADS).map(function (id) {
          var p = H.PADS[id];
          return card({ name: p.name, text: p.why, on: s.pad === id, rec: H.MOODS[s.mood].defaults.pad === id, onclick: function () { change('pad', id); } });
        })));
      },
      motif: function () { choiceStep('motif'); },
      form: function (s) {
        var form = s.form, names = H.sectionNames(form), used = H.totalBars(form);
        if (!form.some(function (x) { return x.id === sel; })) sel = null;
        body.appendChild(el('p', { cls: 'hc-meter' }, [
          el('b', { text: used + ' of ' + H.MAX_BARS + ' bars' }),
          ' used. ' + H.MAX_BARS + ' bars is the most the Studio can hold, so make room before adding more.'
        ]));
        var list = el('ol', { cls: 'hc-seclist' });
        form.forEach(function (sec, i) {
          var tonic = H.sectionTonic(s, sec), prev = i ? H.sectionTonic(s, form[i - 1]) : s.tonic;
          var moves = i > 0 && prev !== tonic;
          var keyLine = H.keyName(tonic, s.mode) + (moves ? ' · ' + H.METHODS[sec.method].name.toLowerCase() : '') +
            ((sec.tempo || 'same') !== 'same' ? ' · ' + H.sectionBpm(s, sec) + ' BPM' : '');
          var row = el('li', { cls: 'hc-secrow' + (sec.id === sel ? ' on' : '') }, [
            el('button', { type: 'button', cls: 'hc-secpick', 'aria-expanded': sec.id === sel ? 'true' : 'false',
              onclick: function () { sel = sel === sec.id ? null : sec.id; render(); if (sel) afterPick(); } }, [
              el('b', { text: (i + 1) + '. ' + names[i] }),
              el('span', { text: sec.bars + ' bars · ' + keyLine })
            ]),
            secTools(i)
          ]);
          list.appendChild(row);
          if (sec.id === sel) list.appendChild(el('li', { cls: 'hc-secedit' }, [secEditor(s, i)]));
        });
        body.appendChild(list);

        body.appendChild(el('h3', { cls: 'hc-sub', text: 'Add a section' }));
        var room = H.MAX_BARS - used;
        body.appendChild(grid(Object.keys(H.SECTION_TYPES).map(function (t) {
          var T = H.SECTION_TYPES[t], fits = H.canAdd(form, 2);
          var b = card({ name: T.name, sub: Math.min(T.bars, Math.max(2, room)) + ' bars', text: firstSentence(T.why),
            onclick: function () {
              var sec = H.addSection(state.s, t);
              if (!sec) return;
              sel = sec.id; save(state); render(); afterPick();
              var r = body.querySelector('.hc-secedit');
              if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            } });
          if (!fits) { b.disabled = true; b.title = 'The song already has ' + used + ' bars. Shorten or remove a section first.'; }
          return b;
        })));
        body.appendChild(whyPanel('Changing key', 'A key change (modulation) is one of the strongest tools in horror. Moving up a little raises the pressure, moving far away throws the listener off balance, and coming back home at the end feels like a door closing. Pick a section above to choose its key and how the music gets there.', 'scales'));
      },

      arrange: function (s) {
        var form = s.form, names = H.sectionNames(form);
        var table = el('table', { cls: 'hc-grid hc-grid2' });
        table.appendChild(el('thead', null, [el('tr', null, [el('th', { scope: 'col', text: 'Section' })].concat(H.LAYERS.map(function (l) {
          return el('th', { scope: 'col', text: H.LAYER_NAMES[l] });
        })))]));
        var tb = el('tbody');
        form.forEach(function (sec, i) {
          var tr = el('tr', null, [el('th', { scope: 'row' }, [
            el('b', { text: names[i] }),
            el('small', { text: sec.bars + ' bars · ' + H.keyName(H.sectionTonic(s, sec), s.mode) }),
            secTools(i)
          ])]);
          H.LAYERS.forEach(function (l) {
            var on = sec.layers[l];
            tr.appendChild(el('td', null, [el('button', {
              type: 'button', cls: 'hc-cell', 'aria-pressed': on ? 'true' : 'false',
              'aria-label': H.LAYER_NAMES[l] + ' in ' + names[i],
              onclick: function () { sec.layers[l] = !on; save(state); render(); refreshAudio(); }
            }, [on ? '■' : '□'])]));
          });
          tb.appendChild(tr);
        });
        table.appendChild(tb);
        body.appendChild(el('div', { cls: 'scroll-x hc-gridbox' }, [table]));
        body.appendChild(el('section', { cls: 'panel hc-why' }, [
          el('div', { cls: 'ttl', text: 'The shape of a horror cue' }),
          el('div', { cls: 'hc-secs' }, Object.keys(H.SECTION_TYPES).filter(function (t) {
            return form.some(function (x) { return x.type === t; });
          }).map(function (t) {
            return el('p', null, [el('b', { text: H.SECTION_TYPES[t].name + '. ' }), H.SECTION_TYPES[t].why]);
          })),
          el('button', { type: 'button', onclick: function () {
            state.s.form.forEach(function (x) { var L = H.SECTION_TYPES[x.type].layers; H.LAYERS.forEach(function (l) { x.layers[l] = L[l]; }); });
            save(state); render(); refreshAudio();
          } }, ['Reset which parts play']),
          learnLink('theory')
        ]));
      },

      done: function (s) {
        var sum = H.summary(s);
        var dl = el('button', { type: 'button', onclick: function () { downloadMidi(); } }, ['Download MIDI']);
        body.appendChild(el('div', { cls: 'cd-paper hc-paper hc-score' }, [
          el('div', { cls: 'hc-papertitle', text: sum.mood + ' in ' + sum.key }),
          el('p', { cls: 'hc-papernote', text: sum.length + ' long at ' + sum.bpm + ' BPM · ' + sum.sections + ' sections · ' + sum.bars + ' bars' }),
          el('dl', null, [].concat.apply([], sum.lines.map(function (l, i) {
            return [el('dt', { text: l[0] }), el('dd', null, [l[1], ' ', el('button', { type: 'button', cls: 'hc-edit', onclick: function () { go([0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 8][i]); } }, ['Change'])])];
          })))
        ]));
        body.appendChild(el('div', { cls: 'hc-final' }, [
          el('button', { type: 'button', cls: 'play hc-send', onclick: function () { sendToStudio(); } }, ['Send to Studio →']),
          el('button', { type: 'button', onclick: function () { play('song'); } }, ['Play from the top']),
          dl,
          el('button', { type: 'button', onclick: function () { if (mode) engine.stop(); state = { s: H.defaultSettings(state.s.mood), step: 0 }; save(state); render(); } }, ['Start over'])
        ]));
        body.appendChild(sendBox);
        var proj = H.toStudioProject(s);
        body.appendChild(el('section', { cls: 'panel hc-why' }, [
          el('div', { cls: 'ttl', text: 'In the Studio' }),
          el('p', { text: 'Send to Studio turns each part into its own Studio track, played by the Studio’s players. You can then change sounds, edit notes, mix and save it like any Studio song.' }),
          el('ul', { cls: 'hc-map' }, proj.tracks.map(function (t) {
            return el('li', null, [el('b', { text: H.LAYER_NAMES[t.composer.part] }), ' → ' + t.role.charAt(0).toUpperCase() + t.role.slice(1) + ' lane, ' + H.STUDIO_PLAYER_NAMES[t.moduleId] + ' · ' + t.composer.preset]);
          })),
          el('p', { cls: 'hint', text: 'The song’s lessons (why each part works) go with it, under the Studio’s theory notes.' })
        ]));
        body.appendChild(el('section', { cls: 'panel hc-why' }, [
          el('div', { cls: 'ttl', text: 'Keep learning' }),
          el('p', { text: 'The MIDI file has one track per part (chords, bass, pedal point, motif and percussion on the drum channel). Load it into any DAW and swap in real instruments.' }),
          el('ul', { cls: 'hc-links' }, Object.keys(H.LEARN).map(function (k) {
            return el('li', null, [el('a', { href: H.LEARN[k].href, target: '_top' }, [H.LEARN[k].label + ' ↗'])]);
          }))
        ]));
      }
    };

    function tempoWord(b) {
      return b < 60 ? 'Funeral slow' : b < 76 ? 'Slower than a resting heartbeat' : b < 100 ? 'Walking, stalking' : b < 130 ? 'Pulse racing' : 'Running for your life';
    }

    var sendBox = el('div', { cls: 'hc-confirm', role: 'alert', hidden: true });

    function writeStudio(project) {
      try {
        var old = localStorage.getItem(H.STUDIO_KEY);
        if (old) localStorage.setItem(H.STUDIO_KEY + '.before-composer', old);
        localStorage.setItem(H.STUDIO_KEY, JSON.stringify(project));
        // The new song is not one of the account's cloud saves yet.
        localStorage.removeItem('cdstudio.cloud');
        return true;
      } catch (e) { return false; }
    }

    function sendToStudio(confirmed) {
      if (mode) engine.stop();
      var existing = null;
      try { existing = localStorage.getItem(H.STUDIO_KEY); } catch (e) { /* private mode */ }
      if (!confirmed && H.studioHasWork(existing)) {
        sendBox.textContent = '';
        sendBox.appendChild(el('p', null, [el('b', { text: 'Replace the song in the Studio? ' }), 'Your composer song takes its place. If you want to keep the Studio’s current song, cancel and save it from Saves in the Studio first.']));
        sendBox.appendChild(el('div', { cls: 'hc-final' }, [
          el('button', { type: 'button', cls: 'play', onclick: function () { sendToStudio(true); } }, ['Replace it']),
          el('button', { type: 'button', onclick: function () { sendBox.hidden = true; } }, ['Cancel'])
        ]));
        sendBox.hidden = false;
        sendBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      var project = H.toStudioProject(state.s);
      // With the Studio on this page and its openProject hook (studio.js 1.8.1+), hand the song over directly.
      var studio = window.CDStudio;
      if (opts.overlay && studio && typeof studio.openProject === 'function') {
        try {
          if (existing) localStorage.setItem(H.STUDIO_KEY + '.before-composer', existing);
        } catch (e) { /* private mode: the Studio still opens the song */ }
        Promise.resolve(studio.openProject(project, 'Opened from the Horror Composer: ' + project.name)).then(function () {
          sendBox.hidden = true;
          opts.overlay.close();
        }, function () { fallback(project); });
        return;
      }
      fallback(project);
    }

    function fallback(project) {
      if (!writeStudio(project)) {
        sendBox.textContent = 'Your browser blocked saving here (private browsing can do this). Download the MIDI file instead.';
        sendBox.hidden = false;
        return;
      }
      sendBox.textContent = 'Opening the Studio…';
      sendBox.hidden = false;
      try { sessionStorage.setItem(SENT, '1'); } catch (e) { /* private mode */ }
      // Reload only when the Studio is really on this page; otherwise go to the Studio.
      if (opts.overlay && document.querySelector('.cdm-studio')) location.reload();
      else location.href = opts.studioUrl;
    }

    function downloadMidi() {
      var song = H.buildSong(state.s);
      var bytes = H.toMidi(song, 'Horror Composer: ' + H.MOODS[state.s.mood].short + ' in ' + H.keyName(state.s.tonic, state.s.mode));
      var blob = new Blob([bytes], { type: 'audio/midi' });
      var url = URL.createObjectURL(blob);
      var a = el('a', { href: url, download: 'horror-' + state.s.mood + '.mid' });
      root.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }

    if (opts.overlay) opts.overlay.onClose = function () { if (mode) engine.stop(); };
    // Stop sound when the page is hidden (phone lock, tab switch).
    document.addEventListener('visibilitychange', function () { if (document.hidden && mode) engine.stop(); });

    render();
  }

  function boot() {
    var hosts = document.querySelectorAll('[data-cdm-app="horror-composer"]');
    for (var i = 0; i < hosts.length; i++) mount(hosts[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.CDMHorrorComposer = { boot: boot };
})();
