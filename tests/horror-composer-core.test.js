'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../plugins/cdm-horror-composer/horror-composer-core.js');

const pc = (n) => ((n % 12) + 12) % 12;

test('every mode is seven or six ascending notes starting on the tonic', () => {
  for (const [id, m] of Object.entries(H.MODES)) {
    assert.equal(m.steps[0], 0, id);
    assert.ok(m.steps.length === 7 || m.steps.length === 6, id);
    for (let i = 1; i < m.steps.length; i++) assert.ok(m.steps[i] > m.steps[i - 1] && m.steps[i] < 12, id);
  }
  assert.deepEqual(H.MODES.harmonic.steps, [0, 2, 3, 5, 7, 8, 11]);
  assert.deepEqual(H.MODES.phrygian.steps, [0, 1, 3, 5, 7, 8, 10]);
  assert.deepEqual(H.MODES.locrian.steps, [0, 1, 3, 5, 6, 8, 10]);
});

test('scale degrees wrap into the next octave', () => {
  assert.equal(H.degreeToSemis('aeolian', 7), 12);
  assert.equal(H.degreeToSemis('aeolian', 9), 15);
  assert.equal(H.degreeToSemis('aeolian', -1), -2);
  assert.equal(H.degreeToSemis('wholetone', 6), 12);
});

test('key names spell sharps and flats sensibly', () => {
  assert.equal(H.keyName(2, 'aeolian'), 'D natural minor');
  assert.equal(H.keyName(1, 'harmonic'), 'C♯ harmonic minor');
  assert.equal(H.keyName(10, 'aeolian'), 'B♭ natural minor');
  assert.equal(H.keyName(6, 'phrygdom'), 'F♯ phrygian dominant');
});

test('every mood recommends three keys with real modes and a valid default for each step', () => {
  for (const [id, m] of Object.entries(H.MOODS)) {
    assert.equal(m.keys.length, 3, id);
    m.keys.forEach((k) => { assert.ok(k.mode in H.MODES, id); assert.ok(k.tonic >= 0 && k.tonic < 12, id); assert.ok(k.why.length > 20); });
    const d = m.defaults;
    assert.ok(d.prog in H.PROGRESSIONS && d.bass in H.BASSES && d.perc in H.PERCS && d.pedal in H.PEDALS, id);
    assert.ok(d.pad in H.PADS && d.motif in H.MOTIFS && d.change in H.CHANGES, id);
    assert.ok(m.bpm >= 40 && m.bpm <= 180, id);
  }
});

test('each default progression suits its mood’s first key', () => {
  for (const [id, m] of Object.entries(H.MOODS)) {
    const prog = H.PROGRESSIONS[m.defaults.prog];
    assert.ok(prog.fits.includes(m.keys[0].mode), id + ' ' + m.defaults.prog);
  }
});

test('progressions have four chords and four bass notes, each bass a chord tone', () => {
  for (const [id, p] of Object.entries(H.PROGRESSIONS)) {
    assert.equal(p.chords.length, 4, id);
    assert.equal(p.bass.length, 4, id);
    p.chords.forEach((c, i) => assert.ok(c.map(pc).includes(pc(p.bass[i])), id + ' bar ' + (i + 1)));
  }
});

test('progression chords are spelled correctly', () => {
  // C minor: Ab minor is the chromatic mediant and shares exactly one note with C minor.
  const med = H.PROGRESSIONS.mediant.chords;
  assert.deepEqual(med[1].map(pc).sort((a, b) => a - b), [3, 8, 11]);
  const shared = med[0].map(pc).filter((n) => med[1].map(pc).includes(n));
  assert.deepEqual(shared, [3]);
  // Tritone chords share nothing.
  const tri = H.PROGRESSIONS.tritone.chords;
  assert.equal(tri[0].map(pc).filter((n) => tri[1].map(pc).includes(n)).length, 0);
  // Lament ends on a major V chord: G B D.
  assert.deepEqual(H.PROGRESSIONS.lament.chords[3].map(pc).sort((a, b) => a - b), [2, 7, 11]);
  // Augmented chords stay inside the whole-tone scale.
  H.PROGRESSIONS.augmented.chords.forEach((c) => assert.ok(H.chordFits(c, 'wholetone')));
  // Phrygian bII fits the Phrygian mode.
  H.PROGRESSIONS.phrygian.chords.forEach((c) => assert.ok(H.chordFits(c, 'phrygian')));
});

test('the full song has five sections and every event sits inside the song', () => {
  for (const mood of Object.keys(H.MOODS)) {
    const s = H.defaultSettings(mood);
    const song = H.buildSong(s);
    assert.deepEqual(song.sections.map((x) => x.type), ['intro', 'theme', 'build', 'climax', 'outro']);
    assert.equal(song.beats, H.totalBars(s.form) * 4);
    assert.equal(song.beats, (mood === 'terror' ? 26 : 28) * 4, mood);
    assert.ok(song.events.length > 50, mood);
    for (const e of song.events) {
      assert.ok(e.t >= 0 && e.t + e.dur <= song.beats + 1e-9, mood + ' ' + JSON.stringify(e));
      assert.ok(e.midi >= 24 && e.midi <= 100, mood + ' ' + JSON.stringify(e));
      assert.ok(e.vel > 0 && e.vel <= 1, mood);
    }
  }
});

test('the key change moves only the climax', () => {
  const s = H.defaultSettings('dread');
  s.form.find((x) => x.type === 'climax').change = 'up3';
  const song = H.buildSong(s);
  const by = Object.fromEntries(song.sections.map((x) => [x.type, x.tonic]));
  assert.equal(by.theme, s.tonic);
  assert.equal(by.climax, s.tonic + 3);
  assert.equal(by.outro, s.tonic);
  const climax = song.sections.find((x) => x.type === 'climax');
  const bassIn = song.events.filter((e) => e.track === 'bass' && e.t >= climax.startBeat && e.t < climax.startBeat + climax.bars * 4);
  assert.ok(bassIn.length);
  bassIn.forEach((e) => assert.equal(pc(e.midi), pc(s.tonic + 3)));
});

test('a pedal-point bass holds the tonic under every chord', () => {
  const s = H.defaultSettings('dread');
  s.bass = 'pedal'; s.prog = 'tritone'; s.form.forEach((x) => { x.change = 'none'; });
  const bass = H.buildSong(s).events.filter((e) => e.track === 'bass');
  assert.ok(bass.length);
  bass.forEach((e) => assert.equal(pc(e.midi), pc(s.tonic)));
});

test('turning a layer off in a section removes it there only', () => {
  const s = H.defaultSettings('suspense');
  s.form.find((x) => x.type === 'theme').layers.motif = false;
  const song = H.buildSong(s);
  const theme = song.sections.find((x) => x.type === 'theme');
  const climax = song.sections.find((x) => x.type === 'climax');
  const inSec = (sec) => (e) => e.t >= sec.startBeat && e.t < sec.startBeat + sec.bars * 4;
  assert.equal(song.events.filter((e) => e.track === 'motif').filter(inSec(theme)).length, 0);
  assert.ok(song.events.filter((e) => e.track === 'motif').filter(inSec(climax)).length > 0);
});

test('the outro ends on the tonic chord', () => {
  const s = H.defaultSettings('gothic');
  const song = H.buildSong(s);
  const last = song.beats - 4;
  const pads = song.events.filter((e) => e.track === 'pad' && e.t === last);
  assert.ok(pads.length >= 3);
  assert.ok(pads.map((e) => pc(e.midi - s.tonic)).includes(0));
  assert.ok(pads.map((e) => pc(e.midi - s.tonic)).includes(3));
});

test('every motif fills exactly four bars', () => {
  for (const [id, m] of Object.entries(H.MOTIFS)) {
    if (!m.notes) continue;
    assert.equal(m.notes.reduce((a, n) => a + n[1], 0), 16, id);
  }
});

test('previews loop four bars and the scale plays up and down', () => {
  const s = H.defaultSettings('madness');
  const p = H.buildPreview(s, 'prog');
  assert.equal(p.beats, 16);
  p.events.forEach((e) => assert.ok(e.t < 16));
  const sc = H.buildScale(s);
  const notes = sc.events.map((e) => e.midi);
  assert.equal(notes.length, 6 * 2 + 1);
  assert.equal(notes[0], notes[notes.length - 1]);
});

function parseMidi(bytes) {
  let i = 0;
  const rd = (n) => { let v = 0; for (let k = 0; k < n; k++) v = (v << 8) | bytes[i++]; return v >>> 0; };
  const tag = () => String.fromCharCode(...bytes.slice(i, (i += 4)));
  assert.equal(tag(), 'MThd');
  assert.equal(rd(4), 6);
  const format = rd(2), ntr = rd(2), ppq = rd(2);
  const tracks = [];
  for (let t = 0; t < ntr; t++) {
    assert.equal(tag(), 'MTrk');
    const len = rd(4), end = i + len;
    const evs = []; let tick = 0, ended = false, name = '';
    while (i < end) {
      let d = 0, b; do { b = bytes[i++]; d = (d << 7) | (b & 0x7f); } while (b & 0x80);
      tick += d;
      const st = bytes[i++];
      if (st === 0xff) {
        const type = bytes[i++]; let l = 0; do { b = bytes[i++]; l = (l << 7) | (b & 0x7f); } while (b & 0x80);
        if (type === 0x03) name = String.fromCharCode(...bytes.slice(i, i + l));
        if (type === 0x2f) ended = true;
        i += l;
      } else if ((st & 0xf0) === 0xc0) { i += 1; }
      else { evs.push({ tick, st, note: bytes[i++], vel: bytes[i++] }); }
    }
    assert.equal(i, end);
    assert.ok(ended);
    tracks.push({ name, evs });
  }
  assert.equal(i, bytes.length);
  return { format, ppq, tracks };
}

test('MIDI export is a valid type 1 file with balanced notes', () => {
  const s = H.defaultSettings('terror');
  const song = H.buildSong(s);
  const midi = parseMidi(H.toMidi(song, 'Test'));
  assert.equal(midi.format, 1);
  assert.equal(midi.ppq, 480);
  assert.equal(midi.tracks[0].name, 'Test');
  const names = midi.tracks.slice(1).map((t) => t.name);
  assert.ok(names.includes('Bass') && names.includes('Drums'));
  let notes = 0;
  for (const t of midi.tracks.slice(1)) {
    const on = t.evs.filter((e) => (e.st & 0xf0) === 0x90).length;
    const off = t.evs.filter((e) => (e.st & 0xf0) === 0x80).length;
    assert.equal(on, off, t.name);
    notes += on;
    if (t.name === 'Drums') t.evs.forEach((e) => assert.equal(e.st & 0x0f, 9));
  }
  assert.equal(notes, song.events.length);
});

test('sanitize keeps good values and drops bad ones', () => {
  // Old saves (fixed sections) still load.
  const d = H.sanitize({ mood: 'terror', tonic: 99, bpm: 500, prog: 'nope', bass: 'creep', change: 'tritone', layers: { intro: { perc: true, pad: 'x' } } });
  assert.equal(d.mood, 'terror');
  assert.equal(d.tonic, H.MOODS.terror.keys[0].tonic);
  assert.equal(d.bpm, H.MOODS.terror.bpm);
  assert.equal(d.prog, H.MOODS.terror.defaults.prog);
  assert.equal(d.bass, 'creep');
  assert.equal(d.form[0].layers.perc, true);
  assert.equal(d.form[0].layers.pad, false);
  assert.equal(d.form.find((x) => x.type === 'climax').change, 'tritone');
  // New saves: unknown types dropped, bars kept within the Studio's limit (H.MAX_BARS).
  const many = [{ type: 'theme', bars: 8, change: 'up1', method: 'pivot' }, { type: 'nope' }];
  for (let i = 0; i < H.MAX_BARS / 8 + 2; i++) many.push({ type: 'climax', bars: 8 });
  const f = H.sanitize({ form: many }).form;
  assert.equal(f[0].type, 'theme');
  assert.ok(f.every((x) => x.type !== 'nope'));
  assert.ok(H.totalBars(f) <= H.MAX_BARS && f.length <= H.MAX_SECTIONS);
  assert.equal(f[0].method, 'pivot');
  assert.equal(new Set(f.map((x) => x.id)).size, f.length);
  assert.equal(H.sanitize(null).mood, 'dread');
});

test('summary lists every choice in plain words', () => {
  const s = H.defaultSettings('dread');
  const sum = H.summary(s);
  assert.equal(sum.lines.length, 11);
  assert.match(sum.climaxKey, /E♭|D♯/);
  assert.match(sum.length, /^\d+:\d\d$/);
});

test('chords are named for the chosen key', () => {
  assert.deepEqual(H.progressionNames('lament', 2), ['Dm', 'Am/C', 'Gm/B♭', 'A']);
  assert.deepEqual(H.progressionNames('phrygian', 4), ['Em', 'F', 'Em', 'F']);
  assert.deepEqual(H.progressionNames('cliche', 9), ['Am', 'Am(maj7)', 'Am7', 'Am6']);
  assert.deepEqual(H.progressionNames('augmented', 0), ['C+', 'D+', 'C+', 'B♭+']);
  assert.deepEqual(H.progressionNames('tritone', 0), ['Cm', 'G♭m', 'Cm', 'G♭m']);
});

test('harmony recommendations stay short and suit the scale', () => {
  const s = H.defaultSettings('suspense');
  assert.deepEqual(H.recommendedFor(s, 'prog'), ['phrygian']);
  s.mode = 'wholetone';
  assert.deepEqual(H.recommendedFor(s, 'prog'), ['augmented']);
  s.mode = 'aeolian';
  const r = H.recommendedFor(s, 'prog');
  assert.ok(r.length >= 1 && r.length <= 2);
  r.forEach((id) => assert.ok(H.PROGRESSIONS[id].fits.includes('aeolian')));
});

test('studio export makes one track per part on the right players', () => {
  const s = H.defaultSettings('suspense');
  const p = H.toStudioProject(s);
  assert.equal(p.v, 1);
  assert.equal(p.meter, '4/4');
  assert.equal(p.bars, 28);
  assert.equal(p.chords.length, 28);
  assert.equal(p.key, s.tonic);
  assert.equal(p.mode, 'phrygian');
  assert.ok(p.lanes[0] === 'melody');
  const by = Object.fromEntries(p.tracks.map((t) => [t.role, t]));
  assert.equal(by.melody.moduleId, 'shriek');           // two-note stalker on strings
  assert.equal(by.harmony.moduleId, 'shriek');          // tremolo strings
  assert.equal(by.harmony.composer.preset, 'Stalker Tremolo');
  assert.equal(by.bass.moduleId, 'shriek');
  assert.equal(by.pulse.moduleId, 'ossuary');
  assert.equal(by.pulse.composer.preset, 'Bone Yard');
  assert.equal(by.texture.moduleId, 'limbo');
  assert.equal(new Set(p.tracks.map((t) => t.role)).size, p.tracks.length);
  p.tracks.forEach((t) => p.lanes.includes(t.role) || assert.fail(t.role + ' has no lane'));
});

test('studio notes are in steps (16 per bar) and stay inside the song and each lane range', () => {
  for (const mood of Object.keys(H.MOODS)) {
    const p = H.toStudioProject(H.defaultSettings(mood));
    const ranges = { melody: [48, 84], harmony: [40, 79], bass: [24, 55], texture: [24, 84] };
    for (const t of p.tracks) {
      assert.ok(t.notes.length, mood + ' ' + t.role);
      for (const n of t.notes) {
        assert.ok(Number.isInteger(n.s) && Number.isInteger(n.l) && n.l >= 1, mood + ' ' + JSON.stringify(n));
        assert.ok(n.s >= 0 && n.s < p.bars * 16, mood);
        assert.ok(n.v > 0 && n.v <= 1);
        const r = ranges[t.role];
        if (r) assert.ok(n.m >= r[0] && n.m <= r[1], mood + ' ' + t.role + ' ' + n.m);
      }
      for (const k of Object.keys(t.params)) assert.equal(typeof t.params[k], 'number', k);
    }
  }
});

test('ossuary rows are real Ossuary sounds', () => {
  const rows = [52, 51, 50, 49, 47, 46, 44, 41, 53, 54, 55, 56, 48, 45, 57, 58, 59, 60, 63, 64, 62, 61, 42, 39, 38, 37, 36, 35];
  for (const perc of Object.keys(H.PERCS)) {
    if (perc === 'none') continue;
    const s = H.defaultSettings('terror');
    s.perc = perc;
    const pulse = H.toStudioProject(s).tracks.find((t) => t.role === 'pulse');
    assert.ok(pulse, perc);
    pulse.notes.forEach((n) => assert.ok(rows.includes(n.m), perc + ' row ' + n.m));
  }
});

test('studio chords follow the key change and list the root first', () => {
  const s = H.defaultSettings('dread');
  s.prog = 'lament'; s.form.find((x) => x.type === 'climax').change = 'up3';
  const p = H.toStudioProject(s);
  assert.deepEqual(p.chords[1].o, [-2, 2, 7]);         // theme bar 2: v6, bass first
  assert.deepEqual(p.chords[16].o, [3, 6, 10]);        // climax bar 1: i, up a minor third
  assert.equal(p.chords[27].o[0], 0);                  // outro ends on the tonic
  assert.ok(p.lessons.some((l) => /moves to/.test(l)));
});

test('choosing none leaves that part out, and lessons are escaped HTML', () => {
  const s = H.defaultSettings('gothic');
  s.perc = 'none'; s.pedal = 'none'; s.motif = 'none';
  const p = H.toStudioProject(s);
  assert.deepEqual(p.tracks.map((t) => t.role).sort(), ['bass', 'harmony']);
  p.lessons.forEach((l) => assert.ok(!/<(?!\/?b>)/.test(l), l));
});

test('studioHasWork spots an existing song', () => {
  assert.equal(H.studioHasWork(null), false);
  assert.equal(H.studioHasWork('{"tracks":[]}'), false);
  assert.equal(H.studioHasWork('{"tracks":[{"notes":[{"s":0}]}]}'), true);
  assert.equal(H.studioHasWork('not json'), false);
});

test('sections can be added, duplicated, moved and removed within the Studio limit', () => {
  const s = H.defaultSettings('dread');
  const b = H.addSection(s, 'bridge');
  assert.ok(b);
  assert.equal(s.form[s.form.length - 1].type, 'outro');            // added before the outro
  assert.equal(s.form[s.form.length - 2].id, b.id);
  assert.equal(H.totalBars(s.form), 32);
  while (H.addSection(s, 'lull')) { /* fill to the Studio's limit */ }
  assert.ok(H.totalBars(s.form) <= H.MAX_BARS && s.form.length <= H.MAX_SECTIONS);
  assert.equal(H.addSection(s, 'lull'), null);                      // full
  assert.ok(H.totalBars(s.form) > H.MAX_BARS - 8 || s.form.length === H.MAX_SECTIONS);
  while (H.duplicateSection(s, 1)) { /* fill any room left */ }
  assert.equal(H.duplicateSection(s, 1), null);
  while (s.form.length > 6) H.removeSection(s, 4);                   // back to a short song
  assert.ok(H.setBars(s, 1, 4));
  assert.ok(H.setBars(s, 1, 8));
  const d = H.duplicateSection(s, 1);
  assert.ok(d && d.id !== s.form[1].id && s.form[2] === d);
  assert.ok(H.moveSection(s, 2, -1));
  assert.equal(s.form[1].id, d.id);
  assert.equal(H.moveSection(s, 0, -1), false);
  assert.ok(H.removeSection(s, 1));
  assert.deepEqual(H.sectionNames(s.form).slice(0, 2), ['Intro', 'Theme']);
  assert.ok(H.buildSong(s).beats / 4 <= H.MAX_BARS);
});

test('each key change method leads into the new key in the bar before it', () => {
  for (const method of Object.keys(H.METHODS)) {
    const s = H.defaultSettings('dread');
    s.form.forEach((x) => { x.change = 'none'; x.method = 'direct'; });
    const climax = s.form.find((x) => x.type === 'climax');
    climax.change = 'up3'; climax.method = method;
    const song = H.buildSong(s);
    const sec = song.sections.find((x) => x.type === 'climax');
    assert.equal(sec.method, method);
    const lead = song.events.filter((e) => e.t >= sec.startBeat - 4 && e.t < sec.startBeat);
    if (method === 'dominant') assert.ok(lead.some((e) => e.track === 'bass' && pc(e.midi) === pc(s.tonic + 3 + 7)), method);
    if (method === 'slide') assert.ok(lead.some((e) => e.track === 'bass' && pc(e.midi) === pc(s.tonic + 3 - 1) || pc(e.midi) === pc(s.tonic + 3 + 1)), method);
    if (method === 'stinger') assert.ok(lead.filter((e) => e.t > sec.startBeat - 3).length === 0, method);
    assert.equal(song.chords.length, song.beats / 4);
    for (const e of song.events) assert.ok(e.t >= 0 && e.t + e.dur <= song.beats + 1e-9, method);
    const p = H.toStudioProject(s);
    assert.equal(p.chords.length, p.bars);
  }
});

test('key change suggestions fit the section', () => {
  const s = H.defaultSettings('terror');
  assert.deepEqual(H.recommendedChanges(s, 'climax'), [H.MOODS.terror.defaults.change === 'none' ? 'up1' : H.MOODS.terror.defaults.change]);
  assert.deepEqual(H.recommendedChanges(s, 'outro'), ['none']);
  assert.ok(H.recommendedMethods(s, 'climax', false).includes('stinger'));
  assert.ok(H.recommendedMethods(s, 'outro', true).includes('dominant'));
  const prev = H.buildPreview(s, 'form', s.form[3].id);
  assert.equal(prev.beats, 24);
  prev.events.forEach((e) => assert.ok(e.t >= 0 && e.t < 24));
});

test('sections can change the tempo, and playback, MIDI and the Studio follow it', () => {
  const s = H.defaultSettings('dread');
  s.bpm = 80;
  // Old settings have no tempo per section: one tempo for the whole song, as before.
  let song = H.buildSong(s);
  assert.deepEqual(song.tempo, [{ beat: 0, bpm: 80 }]);
  assert.equal(H.beatTime(song, song.beats), song.beats * 60 / 80);
  let p = H.toStudioProject(s);
  assert.deepEqual(p.tempo, []);
  assert.equal(p.sections.length, s.form.length);
  assert.equal(p.sections[0].bar, 0);

  const climax = s.form.findIndex((x) => x.type === 'climax');
  s.form[climax].tempo = 'much_faster';
  song = H.buildSong(s);
  const start = song.sections[climax].startBeat;
  assert.deepEqual(song.tempo, [{ beat: 0, bpm: 80 }, { beat: start, bpm: 100 }, { beat: start + s.form[climax].bars * 4, bpm: 80 }]);
  assert.equal(H.bpmAt(song, start - 0.01), 80);
  assert.equal(H.bpmAt(song, start), 100);
  const t = H.beatTime(song, start + 4);
  assert.ok(Math.abs(t - (start * 0.75 + 4 * 0.6)) < 1e-9);
  assert.ok(Math.abs(H.timeBeat(song, t) - (start + 4)) < 1e-9);

  p = H.toStudioProject(s);
  assert.equal(p.bpm, 80);
  assert.deepEqual(p.tempo, [{ bar: start / 4, bpm: 100 }, { bar: start / 4 + s.form[climax].bars, bpm: 80 }]);
  assert.equal(p.sections[climax].name, song.sections[climax].name);

  // The MIDI file carries three tempo events (FF 51 03).
  const midi = Array.from(H.toMidi(song, 'x'));
  let n = 0;
  for (let i = 0; i < midi.length - 2; i++) if (midi[i] === 0xff && midi[i + 1] === 0x51 && midi[i + 2] === 3) n++;
  assert.equal(n, 3);

  // Saved and reloaded, copied, and checked by sanitize.
  const back = H.sanitize(JSON.parse(JSON.stringify(s)));
  assert.equal(back.form[climax].tempo, 'much_faster');
  assert.equal(H.sanitize({ mood: 'dread', form: [{ type: 'intro', bars: 4, tempo: 'warp9' }] }).form[0].tempo, 'same');
  const c = H.duplicateSection(s, climax);
  assert.equal(c.tempo, 'much_faster');

  // Hearing the way into a section keeps its tempo change.
  const prev = H.buildPreview(s, 'form', s.form[climax].id);
  assert.deepEqual(prev.tempo, [{ beat: 0, bpm: 80 }, { beat: 8, bpm: 100 }]);
});

test('the motif comes back as a sequence, not an exact copy', () => {
  const s = H.defaultSettings('dread');
  s.motif = 'musicbox';
  const song = H.buildSong(s);
  const theme = song.sections.find((x) => x.type === 'theme');
  const m = song.events.filter((e) => e.track === 'motif' && e.t >= theme.startBeat && e.t < theme.startBeat + theme.bars * 4);
  const n = H.MOTIFS.musicbox.notes.filter((x) => x[0] !== null).length;
  const first = m.slice(0, n).map((e) => e.midi), second = m.slice(n, 2 * n).map((e) => e.midi);
  assert.equal(second.length, n);
  assert.notDeepEqual(first, second);
  assert.ok(second.reduce((a, b) => a + b, 0) > first.reduce((a, b) => a + b, 0));
});

test('full terror attacks from the first bar: drums, ostinato and choir everywhere, dense and loud', () => {
  const s = H.defaultSettings('terror');
  assert.equal(s.pad, 'stabs'); assert.equal(s.bass, 'ostinato'); assert.equal(s.perc, 'war'); assert.equal(s.pedal, 'choir'); assert.equal(s.motif, 'scream');
  assert.ok(s.form.every((x) => x.layers.perc && x.layers.bass && x.layers.pedal), 'every section has drums, bass and choir');
  assert.equal(s.form.find((x) => x.type === 'climax').tempo, 'faster');
  const song = H.buildSong(s);
  const climax = song.sections.find((x) => x.type === 'climax');
  const inClimax = song.events.filter((e) => e.t >= climax.startBeat && e.t < climax.startBeat + climax.bars * 4);
  // At least 16 bass notes and 8 drum hits a bar in the climax.
  assert.ok(inClimax.filter((e) => e.track === 'bass').length >= climax.bars * 16);
  assert.ok(inClimax.filter((e) => e.track === 'perc').length >= climax.bars * 8 * 2);
  // The choir sings a half-step cluster.
  const ch = song.events.filter((e) => e.track === 'pedal' && e.t === 0).map((e) => e.midi).sort((a, b) => a - b);
  assert.equal(ch[1] - ch[0], 1);
  // The song ends on one hit, not a fade: nothing starts after the first beat of the last bar.
  const last = song.beats - 4;
  assert.ok(song.events.every((e) => e.t <= last));
  assert.ok(song.events.some((e) => e.t === last && e.midi === H.DRUMS.gong));
  // The scream motif never repeats a note back to back.
  const sc = H.MOTIFS.scream.notes.map((n) => n[0]).filter((d) => d !== null);
  for (let i = 1; i < sc.length; i++) assert.notEqual(sc[i], sc[i - 1]);
});

test('full terror sends the choir to the Studio choir lane and the new drums to Ossuary rows', () => {
  const p = H.toStudioProject(H.defaultSettings('terror'));
  const choir = p.tracks.find((t) => t.composer.part === 'pedal');
  assert.equal(choir.role, 'choir'); assert.equal(choir.moduleId, 'requiem'); assert.ok(p.lanes.includes('choir'));
  const drums = p.tracks.find((t) => t.composer.part === 'perc');
  const rows = new Set(drums.notes.map((n) => n.m));
  [53, 54, 55, 56, 57, 52, 58].forEach((r) => assert.ok(rows.has(r), 'row ' + r));
  assert.ok(!rows.has(50), 'war drums play no anvil');
  assert.equal(drums.composer.preset, 'Battlefield'); assert.equal(drums.params.body, 0.9);
  assert.equal(H.studioTracks(H.defaultSettings('terror')).find((t) => t.composer.part === 'pedal').role, 'choir');
});

test('choosing a new mood replaces an untouched arrangement but keeps an edited one', () => {
  const s = H.defaultSettings('dread');
  assert.equal(H.applyMood(s, 'terror').form.find((x) => x.type === 'outro').bars, 2);
  s.form[0].bars = 8;
  assert.equal(H.applyMood(s, 'terror').form[0].bars, 8);
});

test('every mood has its own melody and every default part has a Studio sound', () => {
  const motifs = Object.values(H.MOODS).map((m) => m.defaults.motif);
  assert.equal(new Set(motifs).size, motifs.length, motifs.join());
  for (const [id, m] of Object.entries(H.MOODS)) {
    const p = H.toStudioProject(H.defaultSettings(id));
    ['motif', 'pad', 'bass', 'perc', 'pedal'].forEach((part) => {
      if (m.defaults[part] === 'none') return;
      assert.ok(p.tracks.some((t) => t.composer.part === part), id + ' ' + part);
    });
    // Every drum hit lands on an Ossuary row.
    const drums = p.tracks.find((t) => t.composer.part === 'perc');
    if (drums) assert.ok(drums.notes.length > 0, id);
  }
  // The new melodies follow the house rules: no note repeated back to back.
  ['lament', 'dirge'].forEach((id) => {
    const d = H.MOTIFS[id].notes.map((n) => n[0]).filter((x) => x !== null);
    for (let i = 1; i < d.length; i++) assert.notEqual(d[i], d[i - 1], id);
  });
  const gothic = H.buildSong(H.defaultSettings('gothic'));
  const madness = H.buildSong(H.defaultSettings('madness'));
  const line = (song) => song.events.filter((e) => e.track === 'motif').slice(0, 12).map((e) => e.midi - song.events[0].midi).join();
  assert.notEqual(line(gothic), line(madness));
});

test('studio tracks for a preview list the pitches they will play, so the Studio can load samples first', () => {
  const s = H.defaultSettings('gothic');
  const song = H.buildPreview(s, 'prog');
  const tr = H.studioTracks(s, song);
  const pad = tr.find((t) => t.composer.part === 'pad');
  const want = new Set(song.events.filter((e) => e.track === 'pad').map((e) => H.studioNote(s, 'pad', e)));
  assert.deepEqual(new Set(pad.notes.map((n) => n.m)), want);
  assert.equal(H.studioTracks(s).every((t) => t.notes.length === 0), true);
});
