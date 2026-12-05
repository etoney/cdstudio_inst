/*
 * Horror Composer: music theory and arrangement core.
 * Pure functions, no DOM and no audio, so it runs the same in the browser and in Node tests.
 * Castle Danger Music Company.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CDMHorrorCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var NOTE_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  // Keys that are usually spelled with sharps.
  var SHARP_TONICS = { 1: true, 4: true, 6: true, 9: true, 11: true };

  /* Learn-more links to Castle Danger's teaching apps and courses. */
  var LEARN = {
    scales: { label: 'Scales and Modes', href: '/project/scales-and-modes/' },
    reading: { label: 'Music Reading 101', href: '/project/music-reading-101/' },
    theory: { label: 'Music Theory courses', href: '/music-theory/' },
    fretboard: { label: 'Fretboard Trainer', href: '/project/fretboard-trainer/' },
    caged: { label: 'CAGED Chords', href: '/project/caged-chords/' }
  };

  /* ---------- Modes ---------- */
  var MODES = {
    aeolian: {
      name: 'Natural minor', alt: 'Aeolian',
      steps: [0, 2, 3, 5, 7, 8, 10],
      feel: 'Sad and heavy. The safe starting point for most horror scores.',
      why: 'The flat 3rd, 6th and 7th pull everything downward. Nothing in this scale points home with any urgency, so music in it feels like it is sinking.',
      learn: 'scales'
    },
    harmonic: {
      name: 'Harmonic minor', alt: 'Minor with a raised 7th',
      steps: [0, 2, 3, 5, 7, 8, 11],
      feel: 'Gothic, old-world, cursed. Think candlelit crypts.',
      why: 'Raising the 7th leaves a gap of three half steps between the 6th and 7th notes. That gap sounds ancient and unsettling, and the raised 7th leans hard into the tonic.',
      learn: 'scales'
    },
    phrygian: {
      name: 'Phrygian', alt: 'Minor with a flat 2nd',
      steps: [0, 1, 3, 5, 7, 8, 10],
      feel: 'Menacing and claustrophobic.',
      why: 'The 2nd note sits only a half step above the tonic. That rub between notes 1 and 2 sounds like something scraping at the door.',
      learn: 'scales'
    },
    phrygdom: {
      name: 'Phrygian dominant', alt: '5th mode of harmonic minor',
      steps: [0, 1, 4, 5, 7, 8, 10],
      feel: 'Ritual, cult, desert tomb.',
      why: 'A flat 2nd next to a major 3rd. The tonic chord is major, but the notes around it are dark, so it sounds like a ceremony you should not be watching.',
      learn: 'scales'
    },
    locrian: {
      name: 'Locrian', alt: 'The unstable mode',
      steps: [0, 1, 3, 5, 6, 8, 10],
      feel: 'Broken, wrong, never at rest.',
      why: 'Its 5th is flattened, so the tonic chord is diminished. There is no solid home to land on, which is exactly the point.',
      learn: 'scales'
    },
    wholetone: {
      name: 'Whole tone', alt: 'Six equal steps',
      steps: [0, 2, 4, 6, 8, 10],
      feel: 'Dreamlike, drugged, a nightmare you cannot wake from.',
      why: 'Every step is the same size, so no note feels like home. The ear floats with nothing to grab.',
      learn: 'scales'
    }
  };

  /* ---------- Moods and their recommended keys ---------- */
  var MOODS = {
    dread: {
      name: 'Creeping dread', short: 'Dread',
      blurb: 'Slow, heavy, inevitable. Something is coming and you cannot stop it.',
      bpm: 66,
      keys: [
        { tonic: 2, mode: 'aeolian', why: 'D minor sits low on strings and organ, so the tonic rings out with real weight in the bass.' },
        { tonic: 0, mode: 'aeolian', why: 'C minor gives a cello section and church organ their lowest open C: dark and full.' },
        { tonic: 5, mode: 'phrygian', why: 'F Phrygian keeps the scraping flat 2nd low in the bass, where it sounds like a growl.' }
      ],
      defaults: { prog: 'drone', bass: 'pedal', perc: 'toll', pedal: 'high', pad: 'strings', motif: 'none', change: 'up1' }
    },
    suspense: {
      name: 'Stalking suspense', short: 'Suspense',
      blurb: 'Tension that keeps tightening. Footsteps in the hall, a clock ticking.',
      bpm: 92,
      keys: [
        { tonic: 4, mode: 'phrygian', why: 'E Phrygian puts the tonic on the lowest string of guitar and bass, and the flat 2nd (F) is right next to it.' },
        { tonic: 9, mode: 'aeolian', why: 'A minor is the plain, cold minor key: no sharps or flats, nowhere to hide.' },
        { tonic: 11, mode: 'phrygian', why: 'B Phrygian sits in the middle of the strings, so tremolo parts stay bright and nervous.' }
      ],
      defaults: { prog: 'phrygian', bass: 'heartbeat', perc: 'clock', pedal: 'high', pad: 'tremolo', motif: 'stalker', change: 'up1' }
    },
    terror: {
      name: 'Full terror', short: 'Terror',
      blurb: 'The chase. Running, screaming, no way out.',
      bpm: 138,
      keys: [
        { tonic: 1, mode: 'harmonic', why: 'C♯ harmonic minor: the raised 7th (B♯) shrieks against the tonic at chase speed.' },
        { tonic: 7, mode: 'phrygian', why: 'G Phrygian gives the brass and low strings a punchy, aggressive root.' },
        { tonic: 4, mode: 'locrian', why: 'E Locrian: the diminished tonic chord never lets the ear rest.' }
      ],
      defaults: { prog: 'tritone', bass: 'pulse', perc: 'chase', pedal: 'tritone', pad: 'tremolo', motif: 'tritone', change: 'tritone' }
    },
    gothic: {
      name: 'Gothic tragedy', short: 'Gothic',
      blurb: 'Cathedrals, candlelight, doomed love. Beautiful and sad at the same time.',
      bpm: 72,
      keys: [
        { tonic: 2, mode: 'harmonic', why: 'D harmonic minor is the classic organ and choir key for requiems and dark masses.' },
        { tonic: 7, mode: 'aeolian', why: 'G minor is warm on strings and piano; it lets the sadness sing.' },
        { tonic: 5, mode: 'harmonic', why: 'F harmonic minor sits low and velvety, with a raised 7th (E) that aches.' }
      ],
      defaults: { prog: 'lament', bass: 'lament', perc: 'none', pedal: 'none', pad: 'organ', motif: 'musicbox', change: 'downmed' }
    },
    madness: {
      name: 'Madness', short: 'Madness',
      blurb: 'A broken mind. A music box in an empty room. Something is very wrong.',
      bpm: 84,
      keys: [
        { tonic: 0, mode: 'wholetone', why: 'C whole tone: a nightmare with no floor. Every step is equal, so nothing resolves.' },
        { tonic: 11, mode: 'locrian', why: 'B Locrian uses only the white keys, yet nothing sounds settled.' },
        { tonic: 6, mode: 'phrygdom', why: 'F♯ Phrygian dominant: a twisted, ritual sound.' }
      ],
      defaults: { prog: 'augmented', bass: 'creep', perc: 'none', pedal: 'cluster', pad: 'strings', motif: 'musicbox', change: 'up3' }
    }
  };

  /* ---------- Progressions ----------
   * Each chord is a list of semitones above the tonic. bass is the bass note for that bar.
   * Four bars per pass. */
  var PROGRESSIONS = {
    drone: {
      name: 'The drone', roman: 'i – i – i – i',
      chords: [[0, 3, 7], [0, 3, 7], [0, 3, 8], [0, 3, 7]], bass: [0, 0, 0, 0],
      why: 'Barely any harmony at all. Stillness is scary: the listener waits for a change that does not come. The one moving note (5 to ♭6 and back) feels like breathing.',
      fits: ['aeolian', 'harmonic', 'phrygian', 'locrian'], learn: 'theory'
    },
    cliche: {
      name: 'The descending line', roman: 'i – i(maj7) – i7 – i6',
      chords: [[0, 3, 7, 12], [0, 3, 7, 11], [0, 3, 7, 10], [0, 3, 7, 9]], bass: [0, 0, 0, 0],
      why: 'The chord stays the same while one inner note slides down a half step each bar. It is called a line cliché, and it sounds like a slow descent into a basement.',
      fits: ['aeolian', 'harmonic'], learn: 'theory'
    },
    phrygian: {
      name: 'Phrygian shadow', roman: 'i – ♭II – i – ♭II',
      chords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [1, 5, 8]], bass: [0, 1, 0, 1],
      why: 'The whole chord lurches up a half step and falls back. That half-step shove is the sound of a predator circling.',
      fits: ['phrygian', 'phrygdom', 'locrian'], learn: 'scales'
    },
    mediant: {
      name: 'The villain’s turn', roman: 'i – ♭vi – i – iv',
      chords: [[0, 3, 7], [8, 11, 15], [0, 3, 7], [5, 8, 12]], bass: [0, 8, 0, 5],
      why: 'A chromatic mediant: two minor chords a major third apart, sharing only one note. The jump feels like a sudden shift in the shadows, and film scores use it for villains.',
      fits: ['aeolian', 'harmonic'], learn: 'theory'
    },
    tritone: {
      name: 'The devil’s interval', roman: 'i – ♯iv – i – ♯iv',
      chords: [[0, 3, 7], [6, 9, 13], [0, 3, 7], [6, 9, 13]], bass: [0, 6, 0, 6],
      why: 'Roots a tritone apart: the interval exactly halfway across the octave, once nicknamed “the devil in music”. The two chords share no notes, so every change is a jolt.',
      fits: ['phrygian', 'locrian', 'harmonic', 'aeolian'], learn: 'theory'
    },
    lament: {
      name: 'The lament', roman: 'i – v⁶ – iv⁶ – V',
      chords: [[0, 3, 7], [-2, 2, 7], [-4, 0, 5], [-5, -1, 2]], bass: [0, -2, -4, -5],
      why: 'The bass steps down from the tonic to the 5th. This lament bass has meant grief for four hundred years, from opera to gothic rock. The last chord is major (from harmonic minor) and pulls you back to the start.',
      fits: ['harmonic', 'aeolian'], learn: 'theory'
    },
    augmented: {
      name: 'The warped mirror', roman: 'I+ – II+ – I+ – ♭VII+',
      chords: [[0, 4, 8], [2, 6, 10], [0, 4, 8], [-2, 2, 6]], bass: [0, 2, 0, -2],
      why: 'Augmented chords are built from equal major thirds, so they are perfectly symmetrical and have no sense of up or down. Sliding them by whole steps is pure nightmare logic.',
      fits: ['wholetone'], learn: 'theory'
    }
  };

  /* ---------- Bass ---------- */
  var BASSES = {
    pedal: {
      name: 'Pedal point', why: 'The bass holds the tonic no matter what the chords above it do. When the chords clash with it, tension builds; when they return, it feels like relief. The name comes from organists holding a note with their feet.',
      learn: 'theory'
    },
    heartbeat: {
      name: 'Heartbeat', why: 'A short-long “lub-dub” on each chord’s bass note. Your body recognizes it as a heartbeat, and it quietly raises the listener’s pulse.',
      learn: 'reading'
    },
    pulse: {
      name: 'Driving eighths', why: 'Steady eighth notes on the bass note. A relentless motor that never stops: the sound of being chased.',
      learn: 'reading'
    },
    octaves: {
      name: 'Octave stomp', why: 'Low note, high note, low note, high note. Octaves add weight without adding new harmony, like heavy footsteps.',
      learn: 'theory'
    },
    lament: {
      name: 'Follow the chords', why: 'Long bass notes that follow each chord’s own bass. Best with the lament, so you hear its stepwise fall.',
      learn: 'theory'
    },
    creep: {
      name: 'Chromatic creep', why: 'The bass sneaks toward the next chord by half steps. Chromatic movement sounds like something slithering closer.',
      learn: 'scales'
    }
  };

  /* ---------- Percussion ---------- */
  var PERCS = {
    none: { name: 'None', why: 'Silence is a tool. Without drums, every small sound in the music feels exposed.' },
    toll: { name: 'Funeral toll', why: 'One deep timpani hit at the top of every bar, like a bell counting down. Slow, heavy and final.' },
    heartbeat: { name: 'Heartbeat drum', why: 'A bass drum “lub-dub” on every beat. It matches the listener’s pulse, then drags it along.' },
    clock: { name: 'Ticking clock', why: 'Dry clicks on every eighth note. Time is running out, and the listener can hear it.' },
    march: { name: 'Death march', why: 'A military snare pattern with a low drum on each beat. Order and doom: an army, or a procession to the gallows.' },
    chase: { name: 'Chase', why: 'Kick, snare and fast hits building to a roll. Full speed panic.' },
    swell: { name: 'Timpani swell', why: 'A timpani roll that grows from nothing to a crash on the next downbeat. The classic jump-scare setup.' }
  };

  /* ---------- Upper pedal points and texture ---------- */
  var PEDALS = {
    none: { name: 'None', why: 'Leave the top open and let the chords speak.' },
    high: { name: 'High tonic pedal', why: 'A thin, high note held above everything (an inverted pedal). It sounds like a nerve stretched too tight.' },
    tritone: { name: 'Tritone whine', why: 'The note a tritone above the tonic held high and quiet. It never fits any chord, so it nags at the ear.' },
    cluster: { name: 'Half-step cluster', why: 'Two high notes a half step apart, held together. They beat against each other, which sounds like a shiver.' }
  };

  var PADS = {
    strings: { name: 'Dark strings', why: 'Slow-swelling strings: the default horror bed.' },
    tremolo: { name: 'Tremolo strings', why: 'The bows shake fast on each note. It sounds nervous and keeps tension high.' },
    organ: { name: 'Church organ', why: 'Steady and huge. Organ brings churches, funerals and vampires.' },
    none: { name: 'No chords', why: 'Only bass, pedals and melody. Thin and exposed.' }
  };

  /* ---------- Motifs ----------
   * Notes are scale degrees (0-based, can go past the scale) with lengths in beats. */
  var MOTIFS = {
    none: { name: 'No motif', why: 'Leave space. Sometimes the scariest melody is no melody.' },
    musicbox: {
      name: 'Music box', why: 'A simple, childlike tune played high and delicate. Innocence in a horror score is unsettling because it feels out of place.',
      notes: [[4, 1], [2, 1], [3, 1], [1, 1], [2, 1.5], [0, 0.5], [1, 2], [null, 8]]
    },
    stalker: {
      name: 'Two-note stalker', why: 'Two notes a half step apart, repeated, getting closer. The smallest interval, used as a warning.',
      chromatic: true, notes: [[0, 1], [1, 1], [null, 2], [0, 1], [1, 1], [null, 2], [0, 0.5], [1, 0.5], [0, 0.5], [1, 0.5], [0, 0.5], [1, 0.5], [null, 5]]
    },
    tritone: {
      name: 'Tritone call', why: 'A leap of a tritone and a fall back. Like a scream that never resolves.',
      chromatic: true, notes: [[0, 1.5], [6, 2.5], [null, 1], [5, 1], [6, 2], [0, 2], [null, 6]]
    },
    lullaby: {
      name: 'Sour lullaby', why: 'A gentle, falling lullaby in a minor scale. Something meant to comfort a child now sounds like a warning.',
      notes: [[4, 1.5], [3, 0.5], [2, 1], [4, 1], [3, 1.5], [1, 0.5], [0, 1], [1, 1], [2, 2], [0, 2], [null, 4]]
    }
  };

  /* ---------- Key changes ---------- */
  var CHANGES = {
    none: { name: 'No key change', shift: 0, why: 'Stay put. Good for dread, where nothing ever gets better.' },
    up1: { name: 'Up a half step', shift: 1, why: 'The whole song shifts up one half step for the climax. The screw turns one notch tighter, and the ear feels the pressure rise.' },
    up3: { name: 'Up a minor third', shift: 3, why: 'A bigger lift that changes the color of the key. It feels like stepping into a different room of the house.' },
    downmed: { name: 'Down a major third', shift: -4, why: 'A chromatic mediant shift: the floor drops away. Film composers use it for grand, doomed reveals.' },
    tritone: { name: 'Up a tritone', shift: 6, why: 'The most distant key there is. Every familiar note is gone: total disorientation.' }
  };

  /* ---------- Song form ---------- */
  var LAYERS = ['pad', 'bass', 'perc', 'pedal', 'motif']; // same order as the steps
  // Same names as the step strip, so a part is called the same thing everywhere.
  var LAYER_NAMES = { pad: 'Harmony', bass: 'Bass', perc: 'Drums', pedal: 'Pedal point', motif: 'Motif' };
  var SECTIONS = [
    { id: 'intro', name: 'Intro', bars: 4, layers: { pad: false, bass: true, pedal: true, motif: false, perc: false },
      why: 'Start with almost nothing. A low bass and a thin high note set the mood before anything happens.' },
    { id: 'theme', name: 'Theme', bars: 8, layers: { pad: true, bass: true, pedal: true, motif: true, perc: false },
      why: 'Bring in the chords and the motif so the listener learns the song’s “face”.' },
    { id: 'build', name: 'Build', bars: 4, layers: { pad: true, bass: true, pedal: false, motif: false, perc: true },
      why: 'Add the drums and take the melody away. Tension rises when the ear loses its anchor.' },
    { id: 'climax', name: 'Climax', bars: 8, layers: { pad: true, bass: true, pedal: true, motif: true, perc: true }, change: true,
      why: 'Everything at once, in the new key. This is the scare.' },
    { id: 'outro', name: 'Outro', bars: 4, layers: { pad: true, bass: false, pedal: true, motif: false, perc: false }, outro: true,
      why: 'Back home, fading out. Leaving one note hanging makes the ending feel unfinished, in a good way.' }
  ];

  var DRUMS = { kick: 36, snare: 38, timp: 41, tick: 76, tom: 45, crash: 49 };

  function noteName(pc, preferSharp) {
    pc = ((pc % 12) + 12) % 12;
    return (preferSharp ? SHARP_NAMES : NOTE_NAMES)[pc];
  }
  function keyName(tonic, mode) {
    var sharp = !!SHARP_TONICS[((tonic % 12) + 12) % 12];
    return noteName(tonic, sharp) + ' ' + MODES[mode].name.toLowerCase();
  }

  /* Scale degree (may be negative or past the octave) to semitones above the tonic. */
  function degreeToSemis(mode, deg) {
    var s = MODES[mode].steps, n = s.length;
    var oct = Math.floor(deg / n), i = ((deg % n) + n) % n;
    return s[i] + 12 * oct;
  }

  function scaleNotes(tonic, mode, octave) {
    var base = 12 * ((octave == null ? 4 : octave) + 1) + tonic;
    return MODES[mode].steps.map(function (s) { return base + s; }).concat([base + 12]);
  }

  /* Is a chord made only of notes from the scale? */
  function chordFits(chord, mode) {
    var set = {};
    MODES[mode].steps.forEach(function (s) { set[s] = true; });
    return chord.every(function (n) { return set[((n % 12) + 12) % 12]; });
  }

  function defaultSettings(mood) {
    var m = MOODS[mood] || MOODS.dread;
    var d = m.defaults, k = m.keys[0];
    var layers = {};
    SECTIONS.forEach(function (s) {
      layers[s.id] = {};
      LAYERS.forEach(function (l) { layers[s.id][l] = s.layers[l]; });
    });
    return {
      mood: mood in MOODS ? mood : 'dread', tonic: k.tonic, mode: k.mode, bpm: m.bpm,
      prog: d.prog, bass: d.bass, perc: d.perc, pedal: d.pedal, pad: d.pad, motif: d.motif, change: d.change,
      layers: layers
    };
  }

  /* Apply a mood: sets key, tempo and every recommendation. */
  function applyMood(settings, mood) {
    var d = defaultSettings(mood);
    d.layers = settings && settings.layers ? settings.layers : d.layers;
    return d;
  }

  function recommendedFor(settings, kind) {
    var m = MOODS[settings.mood];
    if (kind === 'prog') {
      // The mood's own pick when it suits the current scale, otherwise the first two that do.
      if (PROGRESSIONS[m.defaults.prog].fits.indexOf(settings.mode) >= 0) return [m.defaults.prog];
      return Object.keys(PROGRESSIONS).filter(function (id) {
        return PROGRESSIONS[id].fits.indexOf(settings.mode) >= 0;
      }).slice(0, 2);
    }
    return [m.defaults[kind]];
  }

  /* Tonic MIDI note for the bass register (between E1 and D♯2). */
  function bassRoot(tonic) {
    var n = 36 + (((tonic % 12) + 12) % 12);
    if (n > 39) n -= 12;
    return n;
  }

  /* ---------- Event generation ---------- */
  function ev(list, track, t, dur, midi, vel, extra) {
    var e = { track: track, t: t, dur: dur, midi: midi, vel: vel };
    if (extra) for (var k in extra) e[k] = extra[k];
    list.push(e);
  }

  function voiceChord(chord, tonic) {
    // Keep pads between about G3 and G4 for a dark, mid-low voicing.
    var base = 48 + (((tonic % 12) + 12) % 12);
    if (base > 52) base -= 12;
    return chord.map(function (s) {
      var n = base + s;
      while (n < 50) n += 12;
      while (n > 70) n -= 12;
      return n;
    }).sort(function (a, b) { return a - b; });
  }

  /* Build one section's events.
   * opts: { tonic, startBar, bars, layers, outro, beatOffset } */
  function sectionEvents(s, sec) {
    var out = [];
    var tonic = sec.tonic, bars = sec.bars, L = sec.layers || {};
    var prog = PROGRESSIONS[s.prog] || PROGRESSIONS.drone;
    var t0 = sec.beatOffset || 0;
    var root = bassRoot(tonic);

    for (var b = 0; b < bars; b++) {
      var ci = b % 4, chord = prog.chords[ci], bt = t0 + b * 4;
      var lastBar = b === bars - 1;
      var fade = sec.outro ? 1 - b / bars * 0.7 : 1;
      // In the outro the last bar always returns to the tonic chord.
      if (sec.outro && lastBar) chord = prog.chords[0];
      var chordBass = root + (sec.outro && lastBar ? 0 : prog.bass[ci]);
      if (chordBass < 28) chordBass += 12;

      if (L.pad && s.pad !== 'none') {
        voiceChord(chord, tonic).forEach(function (n) { ev(out, 'pad', bt, 4, n, 0.55 * fade, { sound: s.pad }); });
      }

      if (L.bass) {
        var nextBass = root + prog.bass[(ci + 1) % 4];
        if (nextBass < 28) nextBass += 12;
        switch (s.bass) {
          case 'pedal': ev(out, 'bass', bt, 4, root, 0.8 * fade); break;
          case 'heartbeat':
            for (var h = 0; h < 4; h += 2) { ev(out, 'bass', bt + h, 0.4, chordBass, 0.95 * fade); ev(out, 'bass', bt + h + 0.5, 0.9, chordBass, 0.7 * fade); }
            break;
          case 'pulse':
            for (var p = 0; p < 8; p++) ev(out, 'bass', bt + p * 0.5, 0.42, chordBass, (p % 2 ? 0.6 : 0.85) * fade);
            break;
          case 'octaves':
            for (var o = 0; o < 4; o++) ev(out, 'bass', bt + o, 0.9, chordBass + (o % 2 ? 12 : 0), 0.8 * fade);
            break;
          case 'creep':
            // Hold the bass note two beats, then walk by half steps into the next bar's bass.
            ev(out, 'bass', bt, 2, chordBass, 0.85 * fade);
            var dir = nextBass >= chordBass ? 1 : -1;
            if (nextBass === chordBass) { ev(out, 'bass', bt + 2, 1, chordBass + 1, 0.6 * fade); ev(out, 'bass', bt + 3, 1, chordBass, 0.6 * fade); }
            else { ev(out, 'bass', bt + 2, 1, nextBass - 2 * dir, 0.65 * fade); ev(out, 'bass', bt + 3, 1, nextBass - dir, 0.7 * fade); }
            break;
          default: ev(out, 'bass', bt, 4, chordBass, 0.8 * fade);
        }
      }

      if (L.pedal && s.pedal !== 'none') {
        var top = 72 + (((tonic % 12) + 12) % 12);
        if (top > 79) top -= 12;
        if (s.pedal === 'high') ev(out, 'pedal', bt, 4, top + 12, 0.3 * fade);
        if (s.pedal === 'tritone') ev(out, 'pedal', bt, 4, top + 6, 0.28 * fade);
        if (s.pedal === 'cluster') { ev(out, 'pedal', bt, 4, top + 7, 0.25 * fade); ev(out, 'pedal', bt, 4, top + 8, 0.25 * fade); }
      }

      if (L.perc && s.perc !== 'none') percBar(out, s.perc, bt, b, bars, fade);
    }

    if (L.motif && s.motif !== 'none' && MOTIFS[s.motif]) {
      var m = MOTIFS[s.motif], t = t0, end = t0 + bars * 4;
      var mBase = 60 + (((tonic % 12) + 12) % 12) + (s.motif === 'musicbox' || s.motif === 'lullaby' ? 12 : 0);
      if (mBase > 76) mBase -= 12;
      var guard = 0;
      while (t < end && guard++ < 64) {
        for (var i = 0; i < m.notes.length && t < end; i++) {
          var deg = m.notes[i][0], len = m.notes[i][1];
          if (deg !== null) {
            var semis = m.chromatic ? deg : degreeToSemis(s.mode, deg);
            ev(out, 'motif', t, Math.min(len, end - t), mBase + semis, 0.6, { sound: s.motif });
          }
          t += len;
        }
      }
    }
    return out;
  }

  function percBar(out, kind, bt, b, bars, fade) {
    var D = DRUMS;
    function hit(t, n, v) { ev(out, 'perc', t, 0.25, n, v * fade, { drum: true }); }
    switch (kind) {
      case 'toll': hit(bt, D.timp, 0.9); break;
      case 'heartbeat': for (var i = 0; i < 4; i++) { hit(bt + i, D.kick, 0.95); hit(bt + i + 0.25, D.kick, 0.6); } break;
      case 'clock': for (var c = 0; c < 8; c++) hit(bt + c * 0.5, D.tick, c % 2 ? 0.45 : 0.7); break;
      case 'march':
        for (var q = 0; q < 4; q++) hit(bt + q, D.tom, 0.7);
        [0, 0.75, 1, 2, 2.5, 2.75, 3].forEach(function (x) { hit(bt + x, D.snare, x % 1 ? 0.55 : 0.8); });
        break;
      case 'chase':
        hit(bt, D.kick, 1); hit(bt + 1.5, D.kick, 0.8); hit(bt + 2, D.kick, 1);
        hit(bt + 1, D.snare, 0.9); hit(bt + 3, D.snare, 0.9);
        for (var x = 0; x < 8; x++) hit(bt + x * 0.5, D.tick, 0.35);
        if (b % 4 === 3) for (var r = 0; r < 8; r++) hit(bt + 2 + r * 0.25, D.tom, 0.4 + r * 0.07);
        if (b % 4 === 0) hit(bt, D.crash, 0.7);
        break;
      case 'swell':
        if (b % 4 === 0) hit(bt, D.crash, 0.8);
        if (b % 4 === 3 || b === bars - 1) for (var s = 0; s < 16; s++) hit(bt + s * 0.25, D.timp, 0.15 + s * 0.05);
        break;
    }
  }

  /* Name a chord (semitones above the tonic) in a key, e.g. "Gm/B♭". */
  var QUALITIES = [
    ['', [0, 4, 7]], ['m', [0, 3, 7]], ['dim', [0, 3, 6]], ['+', [0, 4, 8]],
    ['m(maj7)', [0, 3, 7, 11]], ['m7', [0, 3, 7, 10]], ['m6', [0, 3, 7, 9]]
  ];
  function chordName(chord, bass, tonic) {
    var pcs = [];
    chord.forEach(function (n) { var p = ((n % 12) + 12) % 12; if (pcs.indexOf(p) < 0) pcs.push(p); });
    var sharp = !!SHARP_TONICS[((tonic % 12) + 12) % 12];
    var order = [((bass % 12) + 12) % 12].concat(pcs);
    for (var i = 0; i < order.length; i++) {
      var r = order[i];
      var rel = pcs.map(function (p) { return (p - r + 12) % 12; }).sort(function (a, b) { return a - b; });
      for (var q = 0; q < QUALITIES.length; q++) {
        if (QUALITIES[q][1].join() === rel.join()) {
          var name = noteName(tonic + r, sharp) + QUALITIES[q][0];
          var b = ((bass % 12) + 12) % 12;
          return b === r ? name : name + '/' + noteName(tonic + b, sharp);
        }
      }
    }
    return pcs.map(function (p) { return noteName(tonic + p, sharp); }).join('-');
  }

  function progressionNames(progId, tonic) {
    var p = PROGRESSIONS[progId];
    return p.chords.map(function (c, i) { return chordName(c, p.bass[i], tonic); });
  }

  /* Build the whole song. Returns { bpm, beats, sections, events }. */
  function buildSong(s, onlySection) {
    var shift = (CHANGES[s.change] || CHANGES.none).shift;
    var events = [], sections = [], beat = 0;
    SECTIONS.forEach(function (sec) {
      if (onlySection && sec.id !== onlySection) return;
      var layers = (s.layers && s.layers[sec.id]) || sec.layers;
      var tonic = s.tonic + (sec.change ? shift : 0);
      var evs = sectionEvents(s, { tonic: tonic, bars: sec.bars, layers: layers, outro: sec.outro, beatOffset: beat });
      sections.push({ id: sec.id, name: sec.name, startBeat: beat, bars: sec.bars, tonic: tonic, key: keyName(tonic, s.mode) });
      events = events.concat(evs);
      beat += sec.bars * 4;
    });
    events.sort(function (a, b) { return a.t - b.t || a.midi - b.midi; });
    return { bpm: s.bpm, beats: beat, sections: sections, events: events };
  }

  /* Build a short loop for previewing one step: theme section, all layers on, 4 bars. */
  function buildPreview(s, focus) {
    var layers = { pad: true, bass: true, pedal: true, motif: true, perc: true };
    if (focus === 'key') layers = { pad: true, bass: true, pedal: false, motif: false, perc: false };
    var evs = sectionEvents(s, { tonic: s.tonic, bars: 4, layers: layers, beatOffset: 0 });
    evs.sort(function (a, b) { return a.t - b.t; });
    return { bpm: s.bpm, beats: 16, sections: [], events: evs };
  }

  /* Ascending then descending scale, for “hear the scale”. */
  function buildScale(s) {
    var notes = scaleNotes(s.tonic, s.mode, 3), evs = [], t = 0;
    var path = notes.concat(notes.slice(0, -1).reverse());
    path.forEach(function (n) { ev(evs, 'motif', t, 0.5, n, 0.6, { sound: 'plain' }); t += 0.5; });
    return { bpm: 100, beats: t + 1, sections: [], events: evs };
  }

  /* ---------- MIDI export (Standard MIDI File, type 1) ---------- */
  var MIDI_TRACKS = [
    { id: 'pad', name: 'Harmony', ch: 0, program: 48 },
    { id: 'bass', name: 'Bass', ch: 1, program: 43 },
    { id: 'pedal', name: 'Pedal point', ch: 2, program: 44 },
    { id: 'motif', name: 'Motif', ch: 3, program: 10 },
    { id: 'perc', name: 'Drums', ch: 9, program: 0 }
  ];
  var PPQ = 480;

  function vlq(n) {
    var bytes = [n & 0x7f];
    while ((n >>= 7)) bytes.unshift((n & 0x7f) | 0x80);
    return bytes;
  }
  function str(s) { var a = []; for (var i = 0; i < s.length; i++) a.push(s.charCodeAt(i) & 0x7f); return a; }
  function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }

  function chunk(type, data) { return str(type).concat(u32(data.length), data); }

  function toMidi(song, title) {
    var tracks = [];
    var usPerBeat = Math.round(60000000 / song.bpm);
    var tempo = [0, 0xff, 0x51, 3, (usPerBeat >> 16) & 255, (usPerBeat >> 8) & 255, usPerBeat & 255,
      0, 0xff, 0x58, 4, 4, 2, 24, 8];
    var name = str(title || 'Horror Composer');
    tempo = [0, 0xff, 0x03].concat(vlq(name.length), name, tempo, [0, 0xff, 0x2f, 0]);
    tracks.push(chunk('MTrk', tempo));

    MIDI_TRACKS.forEach(function (tr) {
      var list = [];
      song.events.forEach(function (e) {
        if (e.track !== tr.id) return;
        var on = Math.round(e.t * PPQ), off = Math.round((e.t + e.dur) * PPQ);
        var vel = Math.max(1, Math.min(127, Math.round(e.vel * 127)));
        list.push({ tick: on, kind: 1, bytes: [0x90 | tr.ch, e.midi, vel] });
        list.push({ tick: Math.max(on + 1, off), kind: 0, bytes: [0x80 | tr.ch, e.midi, 0] });
      });
      if (!list.length) return;
      list.sort(function (a, b) { return a.tick - b.tick || a.kind - b.kind; });
      var tn = str(tr.name);
      var data = [0, 0xff, 0x03].concat(vlq(tn.length), tn);
      if (tr.ch !== 9) data = data.concat([0, 0xc0 | tr.ch, tr.program]);
      var last = 0;
      list.forEach(function (m) { data = data.concat(vlq(m.tick - last), m.bytes); last = m.tick; });
      data = data.concat([0, 0xff, 0x2f, 0]);
      tracks.push(chunk('MTrk', data));
    });

    var header = chunk('MThd', [0, 1, 0, tracks.length, (PPQ >> 8) & 255, PPQ & 255]);
    var all = header;
    tracks.forEach(function (t) { all = all.concat(t); });
    return new Uint8Array(all);
  }

  /* ---------- Export to Castle Danger Studio ----------
   * Builds a Studio project (the same JSON the Studio keeps in localStorage as "cdstudio.project").
   * Each composer part becomes one Studio track, played by one of the Studio's players.
   * The player settings below mirror the Studio's own defaults and presets (studio.js 1.8.0). */
  var STUDIO_KEY = 'cdstudio.project';
  var STUDIO_PLAYERS = {
    lullaby: {
      defaults: { kind: 0, decay: 1.6, bright: 0.5, wow: 8, wowRate: 0.8, warp: 6, rust: 0.1, swell: 0, slow: 0, twin: 0, age: 0, horn: 0 },
      presets: {
        'Cursed Music Box': { kind: 0, decay: 1.6, bright: 0.5, wow: 8, wowRate: 0.5, warp: 6, rust: 0.1, drift: 0.2 },
        'Broken Nursery': { kind: 0, decay: 2.4, bright: 0.7, wow: 28, wowRate: 0.35, warp: 26, rust: 0.3, clash: 0.25, clashIv: 0, drift: 0.4 },
        'Hand-Me-Down Organ': { kind: 7, decay: 1.5, bright: 0.4, wow: 6, wowRate: 1.6, warp: 8, rust: 0.5, age: 0.55, air: 0.1, horn: 0.3 }
      }
    },
    shriek: {
      defaults: { art: 0, spread: 3, speed: 0.4, swell: 0.15, dark: 9000, grit: 0.1, release: 0.6 },
      presets: {
        'Bleeding Strings': { art: 0, spread: 3, speed: 0.3, swell: 0.45, dark: 6000, grit: 0.05, release: 1.4 },
        'Stalker Tremolo': { art: 1, spread: 3, speed: 0.4, swell: 0.1, dark: 9000, grit: 0.1, release: 0.5 },
        'Cluster Dread': { art: 2, spread: 4, speed: 0.3, swell: 0.6, dark: 7000, grit: 0.1, release: 1.6 },
        'Psycho Stabs': { art: 3, spread: 2, speed: 0.2, swell: 0, dark: 14000, grit: 0.25, release: 0.15 },
        'Haunted Quartet': { art: 6, spread: 1, speed: 0.2, swell: 0, dark: 9000, grit: 0, release: 0.4 }
      }
    },
    limbo: {
      defaults: { type: 0, motion: 0.4, dark: 3500, swell: 0.6, release: 3, grit: 0.1 },
      presets: {
        'Ghosts in the Walls': { type: 1, motion: 0.5, dark: 2600, swell: 0.6, release: 4, grit: 0.05 },
        'Frozen Chapel': { type: 2, motion: 0.35, dark: 7000, swell: 0.4, release: 5, grit: 0 },
        'Bowed Graves': { type: 6, motion: 0.4, dark: 6000, swell: 0.6, release: 4, grit: 0.05 }
      }
    },
    requiem: {
      defaults: { vowel: 0, section: 0, swell: 0.35, divisi: 0, ens: 0.4, dark: 7000, breath: 0.1, release: 1.6, punch: 0 },
      presets: {
        'Requiem': { vowel: 0, section: 0, swell: 0.45, divisi: 0, ens: 0.4, dark: 6000, breath: 0.1, release: 1.8 }
      }
    },
    ossuary: {
      defaults: { tune: 0, decay: 1, grit: 0.2, tone: 8000 },
      presets: {
        'Bone Yard': { tune: 0, decay: 1, grit: 0.2, tone: 8000 },
        'Deep Crypt': { tune: -7, decay: 1.6, grit: 0.35, tone: 3000 },
        'Clockwork': { tune: 4, decay: 0.6, grit: 0.05, tone: 12000 },
        'War Ritual': { tune: -3, decay: 1.3, grit: 0.3, tone: 6000 },
        'Rust Factory': { tune: 2, decay: 0.9, grit: 0.55, tone: 11000 },
        'Catacomb Echo': { tune: -5, decay: 2.2, grit: 0.1, tone: 4500 }
      }
    }
  };

  /* Which Studio lane and player each composer part goes to. */
  var STUDIO_ROLES = {
    motif: { role: 'melody', range: [48, 84], vol: 0.8, rev: 0.35 },
    pad: { role: 'harmony', range: [40, 79], vol: 0.5, rev: 0.5 },
    bass: { role: 'bass', range: [24, 55], vol: 0.7, rev: 0.08 },
    perc: { role: 'pulse', vol: 0.8, rev: 0.2 },
    pedal: { role: 'texture', range: [24, 84], vol: 0.45, rev: 0.6 }
  };
  var STUDIO_SOUNDS = {
    motif: { musicbox: ['lullaby', 'Cursed Music Box'], lullaby: ['lullaby', 'Broken Nursery'], stalker: ['shriek', 'Haunted Quartet'], tritone: ['shriek', 'Psycho Stabs'] },
    pad: { strings: ['shriek', 'Bleeding Strings'], tremolo: ['shriek', 'Stalker Tremolo'], organ: ['lullaby', 'Hand-Me-Down Organ'] },
    bass: { pedal: ['shriek', 'Bleeding Strings'], lament: ['shriek', 'Bleeding Strings'], heartbeat: ['shriek', 'Haunted Quartet'], pulse: ['shriek', 'Haunted Quartet'], octaves: ['shriek', 'Haunted Quartet'], creep: ['shriek', 'Haunted Quartet'] },
    perc: { toll: ['ossuary', 'Deep Crypt'], heartbeat: ['ossuary', 'Bone Yard'], clock: ['ossuary', 'Clockwork'], march: ['ossuary', 'War Ritual'], chase: ['ossuary', 'Rust Factory'], swell: ['ossuary', 'Catacomb Echo'] },
    pedal: { high: ['limbo', 'Frozen Chapel'], tritone: ['limbo', 'Ghosts in the Walls'], cluster: ['limbo', 'Bowed Graves'] }
  };
  var STUDIO_PLAYER_NAMES = { lullaby: 'Lullaby', shriek: 'Shriek', limbo: 'Limbo', requiem: 'Requiem', ossuary: 'Ossuary' };
  /* Composer drums to Ossuary rows. */
  var OSSUARY = { 36: 36, 38: 57, 41: 55, 76: 42, 45: 45, 49: 63 };
  var OSSUARY_NAMES = { 36: 'Heartbeat', 35: 'Grave kick', 42: 'Clock tick', 45: 'Tomb tom', 49: 'Funeral bell', 55: 'Deep drum', 57: 'Marching snare', 63: 'Crash' };
  var STUDIO_MODES = { aeolian: 'aeolian', harmonic: 'harmonic', phrygian: 'phrygian', phrygdom: 'phrygdom', locrian: 'locrian', wholetone: 'chromatic' };

  function studioParams(player, preset) {
    var P = STUDIO_PLAYERS[player], out = {}, k;
    for (k in P.defaults) out[k] = P.defaults[k];
    var pr = P.presets[preset] || {};
    for (k in pr) out[k] = pr[k];
    return out;
  }

  function fitRange(m, r) {
    if (!r) return m;
    while (m > r[1]) m -= 12;
    while (m < r[0]) m += 12;
    return m;
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  var trackSeq = 0;
  function studioId() { trackSeq = (trackSeq + 1) % 1e6; return 'hc' + Date.now().toString(36).slice(-4) + trackSeq.toString(36); }

  /* Returns the Studio project for these settings. */
  function toStudioProject(s) {
    var song = buildSong(s), SPB = 16;
    var bars = song.beats / 4;
    var tracks = [], lanes = ['melody'];
    var parts = { motif: s.motif, pad: s.pad, bass: s.bass, perc: s.perc, pedal: s.pedal };
    ['motif', 'pad', 'bass', 'perc', 'pedal'].forEach(function (part) {
      var choice = parts[part], sound = STUDIO_SOUNDS[part][choice];
      if (!sound) return; // "none"
      var R = STUDIO_ROLES[part];
      var notes = [];
      song.events.forEach(function (e) {
        if (e.track !== part) return;
        var m = part === 'perc' ? (s.perc === 'toll' && e.midi === DRUMS.timp ? 49 : s.perc === 'chase' && e.midi === DRUMS.kick ? 35 : OSSUARY[e.midi]) : fitRange(e.midi, R.range);
        if (m == null) return;
        notes.push({
          s: Math.round(e.t * 4),
          l: part === 'perc' ? 1 : Math.max(1, Math.round(e.dur * 4)),
          m: m,
          v: Math.round(Math.max(0.05, Math.min(1, e.vel)) * 100) / 100
        });
      });
      if (!notes.length) return;
      if (lanes.indexOf(R.role) < 0) lanes.push(R.role);
      tracks.push({
        id: studioId(), role: R.role, moduleId: sound[0], params: studioParams(sound[0], sound[1]), patch: null,
        notes: notes, events: [], vol: R.vol, pan: 0, rev: R.rev, mute: false, solo: false, auto: false, player: null,
        composer: { part: part, choice: choice, preset: sound[1] }
      });
    });

    // One chord per bar, so the Studio can show and reuse the harmony.
    var prog = PROGRESSIONS[s.prog], chords = [], roman = prog.roman.split(' – ');
    song.sections.forEach(function (sec) {
      var shift = ((sec.tonic - s.tonic) % 12 + 12) % 12;
      for (var b = 0; b < sec.bars; b++) {
        var ci = b % 4;
        if (sec.id === 'outro' && b === sec.bars - 1) ci = 0;
        var o = prog.chords[ci].slice();
        var bass = prog.bass[ci];
        // Root first (the Studio reads o[0] as the chord's root), and shifted into the climax key.
        var ordered = [bass].concat(o.filter(function (x) { return ((x - bass) % 12 + 12) % 12 !== 0; }));
        chords.push({
          o: ordered.map(function (x) { return x + shift; }),
          roman: roman[ci] + (shift ? ' (in ' + noteName(s.tonic + shift, !!SHARP_TONICS[(s.tonic + shift) % 12]) + ')' : ''),
          deg: null, chrom: shift || !chordFits(prog.chords[ci], s.mode) ? 'composer' : null
        });
      }
    });

    var sum = summary(s), lessons = [];
    lessons.push('<b>Built in the Horror Composer:</b> ' + esc(sum.mood) + ' in ' + esc(sum.key) + ', ' + s.bpm + ' BPM.');
    var bar = 1;
    SECTIONS.forEach(function (sec) {
      lessons.push('<b>Bars ' + bar + '–' + (bar + sec.bars - 1) + ', ' + esc(sec.name) + ':</b> ' + esc(sec.why));
      bar += sec.bars;
    });
    lessons.push('<b>Harmony, ' + esc(prog.name) + ' (' + esc(prog.roman) + '):</b> ' + esc(prog.why));
    if (CHANGES[s.change].shift) lessons.push('<b>Key change, ' + esc(CHANGES[s.change].name.toLowerCase()) + ':</b> the climax (bars 17–24) moves to ' + esc(sum.climaxKey) + '. ' + esc(CHANGES[s.change].why));
    tracks.forEach(function (t) {
      var c = t.composer, table = { motif: MOTIFS, pad: PADS, bass: BASSES, perc: PERCS, pedal: PEDALS }[c.part];
      lessons.push('<b>' + esc(LAYER_NAMES[c.part]) + ', ' + esc(table[c.choice].name) + '</b> on ' + STUDIO_PLAYER_NAMES[t.moduleId] + ' (' + esc(c.preset) + '): ' + esc(table[c.choice].why));
    });

    return {
      v: 1, lanes: lanes, name: sum.mood + ' in ' + sum.key, key: s.tonic, mode: STUDIO_MODES[s.mode] || 'aeolian',
      meter: '4/4', bpm: s.bpm, bars: bars, seed: 1, tracks: tracks, chords: chords, lessons: lessons, stale: false,
      composer: { version: 1, settings: JSON.parse(JSON.stringify(s)) }
    };
  }

  /* Does the Studio already hold a song with notes in it? */
  function studioHasWork(raw) {
    try {
      var p = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return !!(p && p.tracks && p.tracks.some(function (t) { return (t.notes && t.notes.length) || (t.events && t.events.length); }));
    } catch (e) { return false; }
  }

  /* ---------- Plain-language summary of the choices ---------- */
  function summary(s) {
    var song = buildSong(s);
    var climax = song.sections.filter(function (x) { return x.id === 'climax'; })[0];
    var minutes = song.beats / s.bpm;
    return {
      key: keyName(s.tonic, s.mode),
      climaxKey: climax ? climax.key : keyName(s.tonic, s.mode),
      mood: MOODS[s.mood].name,
      bpm: s.bpm,
      length: Math.floor(minutes) + ':' + ('0' + Math.round((minutes % 1) * 60)).slice(-2),
      lines: [
        ['Mood', MOODS[s.mood].name],
        ['Key', keyName(s.tonic, s.mode)],
        ['Tempo', s.bpm + ' BPM'],
        ['Harmony', PROGRESSIONS[s.prog].name + ' (' + PROGRESSIONS[s.prog].roman + ')'],
        ['Bass', BASSES[s.bass].name],
        ['Drums', PERCS[s.perc].name],
        ['Pedal point', PEDALS[s.pedal].name],
        ['Chord sound', PADS[s.pad].name],
        ['Motif', MOTIFS[s.motif].name],
        ['Key change', CHANGES[s.change].name + (CHANGES[s.change].shift ? ' (climax in ' + (climax ? climax.key : '') + ')' : '')]
      ]
    };
  }

  /* Check settings coming from storage; anything unknown falls back to the mood's default. */
  function sanitize(raw) {
    var mood = raw && MOODS[raw.mood] ? raw.mood : 'dread';
    var d = defaultSettings(mood);
    if (!raw) return d;
    function pick(key, table) { if (raw[key] in table) d[key] = raw[key]; }
    pick('mode', MODES); pick('prog', PROGRESSIONS); pick('bass', BASSES); pick('perc', PERCS);
    pick('pedal', PEDALS); pick('pad', PADS); pick('motif', MOTIFS); pick('change', CHANGES);
    if (typeof raw.tonic === 'number' && raw.tonic >= 0 && raw.tonic < 12) d.tonic = Math.floor(raw.tonic);
    if (typeof raw.bpm === 'number' && raw.bpm >= 40 && raw.bpm <= 180) d.bpm = Math.round(raw.bpm);
    if (raw.layers) SECTIONS.forEach(function (sec) {
      var r = raw.layers[sec.id];
      if (r) LAYERS.forEach(function (l) { if (typeof r[l] === 'boolean') d.layers[sec.id][l] = r[l]; });
    });
    return d;
  }

  return {
    NOTE_NAMES: NOTE_NAMES, LEARN: LEARN, MODES: MODES, MOODS: MOODS, PROGRESSIONS: PROGRESSIONS,
    BASSES: BASSES, PERCS: PERCS, PEDALS: PEDALS, PADS: PADS, MOTIFS: MOTIFS, CHANGES: CHANGES,
    SECTIONS: SECTIONS, LAYERS: LAYERS, LAYER_NAMES: LAYER_NAMES, DRUMS: DRUMS,
    noteName: noteName, keyName: keyName, degreeToSemis: degreeToSemis, scaleNotes: scaleNotes,
    chordFits: chordFits, chordName: chordName, progressionNames: progressionNames, defaultSettings: defaultSettings, applyMood: applyMood, recommendedFor: recommendedFor,
    bassRoot: bassRoot, buildSong: buildSong, buildPreview: buildPreview, buildScale: buildScale,
    toMidi: toMidi, summary: summary, sanitize: sanitize,
    STUDIO_KEY: STUDIO_KEY, STUDIO_PLAYER_NAMES: STUDIO_PLAYER_NAMES, toStudioProject: toStudioProject, studioHasWork: studioHasWork
  };
});
