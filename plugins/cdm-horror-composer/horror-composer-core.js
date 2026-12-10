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
      defaults: { prog: 'drone', bass: 'abyss', perc: 'toll', pedal: 'high', pad: 'hum', motif: 'dirge', change: 'up1' }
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
      defaults: { prog: 'phrygian', bass: 'heartbeat', perc: 'stalk', pedal: 'tritone', pad: 'tremolo', motif: 'stalker', change: 'up1' }
    },
    terror: {
      name: 'Full terror', short: 'Terror',
      blurb: 'The chase. Running, screaming, no way out. Every part attacks at once: war drums, stabbing strings, a screaming choir.',
      bpm: 150,
      keys: [
        { tonic: 1, mode: 'harmonic', why: 'C♯ harmonic minor: the raised 7th (B♯) shrieks against the tonic at chase speed.' },
        { tonic: 7, mode: 'phrygian', why: 'G Phrygian gives the brass and low strings a punchy, aggressive root.' },
        { tonic: 4, mode: 'locrian', why: 'E Locrian: the diminished tonic chord never lets the ear rest.' }
      ],
      defaults: { prog: 'onslaught', bass: 'ostinato', perc: 'war', pedal: 'choir', pad: 'stabs', motif: 'scream', change: 'tritone' }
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
      defaults: { prog: 'lament', bass: 'lament', perc: 'bell', pedal: 'none', pad: 'choir', motif: 'lament', change: 'downmed' }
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
      defaults: { prog: 'augmented', bass: 'creep', perc: 'clockwork', pedal: 'children', pad: 'swarm', motif: 'musicbox', change: 'up3' }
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
    onslaught: {
      name: 'The onslaught', roman: 'i(♭2) – ♭II – ♯iv° – V(♭9)',
      chords: [[0, 1, 3, 7], [1, 5, 8, 12], [6, 9, 12, 15], [7, 11, 14, 20]], bass: [0, 1, 6, 7],
      why: 'The bass climbs 1, ♭2, ♯4, 5: every bar is a step closer and nothing ever resolves. The home chord has a ♭2 jammed into it, the ♯iv° is a diminished chord a tritone away, and the last chord is a dominant with a ♭9 that screams to go home before the loop slams back to the start.',
      fits: ['harmonic', 'phrygian', 'aeolian', 'locrian'], learn: 'theory'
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
    abyss: {
      name: 'Abyss drone', why: 'A low, rumbling drone that swells up from below the floor and holds the tonic under everything. You feel it more than hear it, like something huge breathing underneath the house.',
      learn: 'theory'
    },
    ostinato: {
      name: 'Slasher ostinato', why: 'Sixteenth notes that never stop, digging at the root and the ♭2 above it with an octave slam on every beat. Low strings sawing like this are the engine of every chase scene.',
      learn: 'reading'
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
    stalk: { name: 'Clock and heartbeat', why: 'A clock ticking on every eighth note over a heartbeat kick. Two kinds of time at once: the time left, and the body counting it.' },
    bell: { name: 'Funeral bell', why: 'A deep church bell tolls every other bar and a gong closes each phrase. It is the sound of a burial, slow and ceremonial.' },
    clockwork: { name: 'Broken clockwork', why: 'Ticks, skull blocks and rattling chains that almost keep time, then stutter, skip and race ahead. The beat itself has gone mad.' },
    war: { name: 'War drums', why: 'Huge taiko and battle drums pound every beat over a deep bass drum, a snare cracks on beats 2 and 4, and a snare roll throws each phrase into a crash and a gong. It gets heavier with each section until the climax is a stampede.' },
    swell: { name: 'Timpani swell', why: 'A timpani roll that grows from nothing to a crash on the next downbeat. The classic jump-scare setup.' }
  };

  /* ---------- Upper pedal points and texture ---------- */
  var PEDALS = {
    none: { name: 'None', why: 'Leave the top open and let the chords speak.' },
    high: { name: 'High tonic pedal', why: 'A thin, high note held above everything (an inverted pedal). It sounds like a nerve stretched too tight.' },
    tritone: { name: 'Tritone whine', why: 'The note a tritone above the tonic held high and quiet. It never fits any chord, so it nags at the ear.' },
    cluster: { name: 'Half-step cluster', why: 'Two high notes a half step apart, held together. They beat against each other, which sounds like a shiver.' },
    children: { name: 'Possessed children', why: 'A children’s choir hums two high notes a whole step apart, slowly and out of tune. Children’s voices where no children should be is one of horror’s oldest tricks.' },
    choir: { name: 'Screaming choir', why: 'A choir holds the tonic and the note a half step above it, high and loud, with a tritone sung against them. Human voices in a cluster sound like people screaming, and the ear cannot shut them out.' }
  };

  var PADS = {
    strings: { name: 'Dark strings', why: 'Slow-swelling strings: the default horror bed.' },
    tremolo: { name: 'Tremolo strings', why: 'The bows shake fast on each note. It sounds nervous and keeps tension high.' },
    organ: { name: 'Church organ', why: 'Steady and huge. Organ brings churches, funerals and vampires.' },
    choir: { name: 'Cathedral choir', why: 'A full choir sings the chords on “ah”. Choirs bring churches, requiems and funerals: grief that is bigger than one person.' },
    hum: { name: 'Humming nuns', why: 'Women hum the chords with their mouths closed. It is soft, close and wrong, like prayers heard through a wall.' },
    swarm: { name: 'Swarm of souls', why: 'Every string player bends their note on their own, so the chords wobble and smear. Harmony that will not hold still sounds like a mind coming apart.' },
    stabs: { name: 'Slasher stabs', why: 'Short, distorted string chords hacked out in an uneven 3+3+2 rhythm, like a knife coming down. The off-balance accents keep the listener from ever settling into the beat.' },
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
    dirge: {
      name: 'Low dirge', why: 'A slow cello line that creeps up by half steps, reaches up a minor sixth as if for help, and sinks back to the tonic. Low, lonely and heavy.',
      chromatic: true, notes: [[0, 3], [1, 1], [3, 2], [2, 1], [1, 1], [8, 3], [7, 1], [3, 1], [1, 1], [0, 2]]
    },
    lament: {
      name: 'Soprano lament', why: 'A sung line that falls from the high tonic, sighs down through the chords and ends by climbing from ♭6 to the 7th (in harmonic minor a gap of three half steps), which aches to go home. Grief, sung in a cathedral.',
      notes: [[7, 1.5], [6, 0.5], [4, 1], [2, 1], [1, 1.5], [0, 0.5], [1, 1], [4, 1], [5, 2], [4, 0.5], [3, 1.5], [4, 1], [5, 1], [6, 2]]
    },
    scream: {
      name: 'Rising screams', why: 'A full choir shouts the line like the Dies Irae, clawing up by half steps and leaping a tritone, and each time the figure comes back it starts higher. No long rests: the scream never lets go.',
      chromatic: true, notes: [[0, 0.5], [1, 0.5], [6, 1], [7, 0.5], [6, 0.5], [1, 1], [12, 1.5], [11, 0.5], [6, 1], [7, 1],
        [1, 0.5], [2, 0.5], [7, 1], [8, 0.5], [7, 0.5], [2, 1], [13, 1], [12, 1], [13, 2]]
    },
    lullaby: {
      name: 'Sour lullaby', why: 'A gentle, falling lullaby in a minor scale. Something meant to comfort a child now sounds like a warning.',
      notes: [[4, 1.5], [3, 0.5], [2, 1], [4, 1], [3, 1.5], [1, 0.5], [0, 1], [1, 1], [2, 2], [0, 2], [null, 4]]
    }
  };

  /* ---------- Key changes ---------- */
  var CHANGES = {
    none: { name: 'Home key', shift: 0, why: 'Stay in (or come back to) the home key. Good for dread, where nothing ever gets better, and for endings that feel like a door closing.' },
    up1: { name: 'Up a half step', shift: 1, why: 'Everything moves up one half step. The screw turns one notch tighter, and the ear feels the pressure rise.' },
    up3: { name: 'Up a minor third', shift: 3, why: 'A bigger lift that changes the color of the key. It feels like stepping into a different room of the house.' },
    downmed: { name: 'Down a major third', shift: -4, why: 'A chromatic mediant shift: the floor drops away. Film composers use it for grand, doomed reveals.' },
    tritone: { name: 'Up a tritone', shift: 6, why: 'The most distant key there is. Every familiar note is gone: total disorientation.' }
  };

  /* ---------- Song form ---------- */
  var LAYERS = ['pad', 'bass', 'perc', 'pedal', 'motif']; // same order as the steps
  // Same names as the step strip, so a part is called the same thing everywhere.
  var LAYER_NAMES = { pad: 'Harmony', bass: 'Bass', perc: 'Drums', pedal: 'Pedal point', motif: 'Motif' };
  /* Section types the song can be built from. */
  var SECTION_TYPES = {
    intro: { name: 'Intro', bars: 4, layers: { pad: false, bass: true, pedal: true, motif: false, perc: false },
      why: 'Start with almost nothing. A low bass and a thin high note set the mood before anything happens.' },
    theme: { name: 'Theme', bars: 8, layers: { pad: true, bass: true, pedal: true, motif: true, perc: false },
      why: 'Bring in the chords and the motif so the listener learns the song’s “face”.' },
    build: { name: 'Build', bars: 4, layers: { pad: true, bass: true, pedal: false, motif: false, perc: true },
      why: 'Add the drums and take the melody away. Tension rises when the ear loses its anchor.' },
    climax: { name: 'Climax', bars: 8, layers: { pad: true, bass: true, pedal: true, motif: true, perc: true },
      why: 'Everything at once, usually in a new key. This is the scare.' },
    bridge: { name: 'Bridge', bars: 4, layers: { pad: true, bass: true, pedal: true, motif: false, perc: false },
      why: 'A detour that sounds different from the theme, often in another key, so the theme hits harder when it comes back.' },
    lull: { name: 'False calm', bars: 4, layers: { pad: false, bass: false, pedal: true, motif: true, perc: false },
      why: 'Strip it down to one or two parts. The audience relaxes, and that is exactly when the next scare lands.' },
    outro: { name: 'Outro', bars: 4, layers: { pad: true, bass: false, pedal: true, motif: false, perc: false },
      why: 'Back home, fading out. Leaving one note hanging makes the ending feel unfinished, in a good way.' }
  };
  var DEFAULT_FORM = ['intro', 'theme', 'build', 'climax', 'outro'];
  // The Studio holds at most 128 bars, so the whole song has to fit in that.
  var MAX_BARS = 128, MAX_SECTIONS = 32, BAR_CHOICES = [2, 4, 8];

  /* Tempo of a section, as a share of the song tempo, so it follows when the song tempo changes. */
  var TEMPOS = {
    much_slower: { name: 'Much slower', f: 0.75, why: 'A quarter slower. Time seems to drag, like a nightmare in slow motion.' },
    slower: { name: 'Slower', f: 0.88, why: 'A little slower. The ground shifts under the listener without them quite knowing why.' },
    same: { name: 'Song tempo', f: 1, why: 'Same tempo as the rest of the song.' },
    faster: { name: 'Faster', f: 1.12, why: 'A little faster. The pulse quickens, like a heartbeat when something is near.' },
    much_faster: { name: 'Much faster', f: 1.25, why: 'A quarter faster. Panic: the chase is on.' }
  };
  var TEMPO_ORDER = ['much_slower', 'slower', 'same', 'faster', 'much_faster'];
  function sectionBpm(s, sec) {
    var T = TEMPOS[sec && sec.tempo] || TEMPOS.same;
    return Math.max(40, Math.min(200, Math.round(s.bpm * T.f)));
  }
  /* Tempo changes worth suggesting for a section of this type. */
  function recommendedTempos(type) {
    return { climax: ['faster', 'much_faster'], build: ['same', 'faster'], lull: ['slower'], bridge: ['slower', 'same'], outro: ['slower', 'much_slower'] }[type] || ['same'];
  }

  /* How the music gets from one key to the next. */
  var METHODS = {
    direct: { name: 'Direct jump', short: 'Just start in the new key.',
      why: 'No warning: the new section simply starts in the new key. Pop songs call it the “truck driver” change. In horror it works like a jump cut.' },
    dominant: { name: 'Dominant setup', short: 'Play the new key’s V7 chord first.',
      why: 'The bar before the change plays the dominant seventh (V7) of the new key. That chord pulls hard toward its home, so the ear expects the new key just before it arrives.' },
    pivot: { name: 'Pivot chord', short: 'Slip through a chord both keys share.',
      why: 'The bar before the change plays a chord that belongs to both keys. The music slides into the new key without a seam, and the listener only notices once they are already there.' },
    slide: { name: 'Chromatic slide', short: 'The bass crawls up or down by half steps.',
      why: 'The bass walks by half steps into the new key’s home note. It sounds like something creeping closer, one step at a time.' },
    stinger: { name: 'Stinger and silence', short: 'A crash, a sour stab, then nothing.',
      why: 'A crash and a dissonant chord stab, then silence before the new key. The silence does the work: the ear has nothing to hold on to.' }
  };
  var MOOD_METHOD = { dread: 'slide', suspense: 'dominant', terror: 'stinger', gothic: 'pivot', madness: 'slide' };

  /* Back-compat: the old fixed five sections, as a list. */
  var SECTIONS = DEFAULT_FORM.map(function (t) {
    var T = SECTION_TYPES[t];
    return { id: t, name: T.name, bars: T.bars, layers: T.layers, why: T.why, change: t === 'climax', outro: t === 'outro' };
  });

  var DRUMS = { kick: 36, snare: 38, timp: 41, tick: 76, tom: 45, crash: 49, taiko: 53, taikoHi: 54, battle: 56, anvil: 50, gong: 52, roll: 58, block: 47, chains: 46, rattle: 44, bell: 81 };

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
    return {
      mood: mood in MOODS ? mood : 'dread', tonic: k.tonic, mode: k.mode, bpm: m.bpm,
      prog: d.prog, bass: d.bass, perc: d.perc, pedal: d.pedal, pad: d.pad, motif: d.motif,
      form: defaultForm(mood in MOODS ? mood : 'dread')
    };
  }

  /* ---------- The song's sections ---------- */
  function copyLayers(L) { var o = {}; LAYERS.forEach(function (l) { o[l] = !!L[l]; }); return o; }
  function makeSection(type, id, opts) {
    var T = SECTION_TYPES[type] || SECTION_TYPES.theme;
    opts = opts || {};
    return { id: id, type: type in SECTION_TYPES ? type : 'theme', bars: opts.bars || T.bars,
      change: opts.change || 'none', method: opts.method || 'direct', tempo: opts.tempo in TEMPOS ? opts.tempo : 'same',
      layers: copyLayers(opts.layers || T.layers) };
  }
  /* Moods that want a different arrangement of the default sections: per type, the bars, layers and tempo. */
  var MOOD_FORMS = {
    // Terror never starts quietly: drums and the ostinato from bar one, the choir already screaming,
    // the build keeps everything but the motif, the climax speeds up and stays fast to a short, hard ending.
    terror: {
      intro: { bars: 4, layers: { pad: false, bass: true, pedal: true, motif: false, perc: true } },
      theme: { bars: 8, layers: { pad: true, bass: true, pedal: true, motif: true, perc: true } },
      build: { bars: 4, layers: { pad: true, bass: true, pedal: true, motif: false, perc: true } },
      climax: { bars: 8, tempo: 'faster', layers: { pad: true, bass: true, pedal: true, motif: true, perc: true } },
      outro: { bars: 2, tempo: 'faster', layers: { pad: true, bass: true, pedal: true, motif: false, perc: true } }
    }
  };
  function defaultForm(mood) {
    var m = MOODS[mood] || MOODS.dread, F = MOOD_FORMS[mood] || {};
    return DEFAULT_FORM.map(function (t, i) {
      var o = {}, f = F[t] || {};
      for (var k in f) o[k] = f[k];
      if (t === 'climax') o.change = m.defaults.change;
      return makeSection(t, 's' + (i + 1), o);
    });
  }
  /* Is this form still exactly a mood's default arrangement (so a new mood may replace it)? */
  function isDefaultForm(form, mood) {
    var d = defaultForm(mood);
    if (!form || form.length !== d.length) return false;
    return form.every(function (x, i) {
      var y = d[i];
      return x.type === y.type && x.bars === y.bars && x.change === y.change && x.tempo === y.tempo &&
        LAYERS.every(function (l) { return !!(x.layers && x.layers[l]) === y.layers[l]; });
    });
  }
  function nextId(form) {
    var n = 0;
    form.forEach(function (x) { var k = parseInt(String(x.id).slice(1), 10); if (k > n) n = k; });
    return 's' + (n + 1);
  }
  function totalBars(form) { return form.reduce(function (a, x) { return a + x.bars; }, 0); }
  function sectionTonic(s, sec) { return s.tonic + ((CHANGES[sec.change] || CHANGES.none).shift); }

  /* Display names: a type used twice becomes "Theme 1", "Theme 2". */
  function sectionNames(form) {
    var count = {}, seen = {};
    form.forEach(function (x) { count[x.type] = (count[x.type] || 0) + 1; });
    return form.map(function (x) {
      var n = SECTION_TYPES[x.type].name;
      if (count[x.type] < 2) return n;
      seen[x.type] = (seen[x.type] || 0) + 1;
      return n + ' ' + seen[x.type];
    });
  }

  /* Key changes worth suggesting for a section of this type. */
  function recommendedChanges(s, type) {
    var m = MOODS[s.mood] || MOODS.dread;
    if (type === 'climax') return [m.defaults.change !== 'none' ? m.defaults.change : 'up1'];
    if (type === 'bridge') return ['downmed', 'up3'];
    if (type === 'build') return ['none', 'up1'];
    return ['none'];
  }
  /* Ways in worth suggesting, given the mood, the section and where the key goes. */
  function recommendedMethods(s, type, toHome) {
    var out = [MOOD_METHOD[s.mood] || 'direct'];
    if (type === 'climax' && out.indexOf('direct') < 0) out.push('direct');
    if (type === 'bridge' && out.indexOf('pivot') < 0) out.push('pivot');
    if (toHome && out.indexOf('dominant') < 0) out.push('dominant');
    return out;
  }

  /* Form edits. Each returns true if it changed the form. */
  function canAdd(form, bars) { return form.length < MAX_SECTIONS && totalBars(form) + (bars || 2) <= MAX_BARS; }
  function addSection(s, type, at) {
    var T = SECTION_TYPES[type], room = MAX_BARS - totalBars(s.form);
    if (!T || !canAdd(s.form, 2)) return null;
    var bars = BAR_CHOICES.filter(function (b) { return b <= Math.min(T.bars, room); }).pop();
    var sec = makeSection(type, nextId(s.form), { bars: bars, change: recommendedChanges(s, type)[0] });
    if (at == null) {
      // New sections go before a closing outro.
      at = s.form.length;
      if (at && s.form[at - 1].type === 'outro' && type !== 'outro') at--;
    }
    var prevTonic = at > 0 ? sectionTonic(s, s.form[at - 1]) : s.tonic;
    sec.method = recommendedMethods(s, type, sectionTonic(s, sec) === s.tonic)[0];
    if (sectionTonic(s, sec) === prevTonic) sec.method = 'direct';
    s.form.splice(at, 0, sec);
    return sec;
  }
  function duplicateSection(s, i) {
    var x = s.form[i];
    if (!x || !canAdd(s.form, x.bars)) return null;
    var c = makeSection(x.type, nextId(s.form), x);
    s.form.splice(i + 1, 0, c);
    return c;
  }
  function moveSection(s, i, dir) {
    var j = i + dir;
    if (i < 0 || j < 0 || i >= s.form.length || j >= s.form.length) return false;
    var t = s.form[i]; s.form[i] = s.form[j]; s.form[j] = t;
    return true;
  }
  function removeSection(s, i) {
    if (s.form.length < 2 || !s.form[i]) return false;
    s.form.splice(i, 1);
    return true;
  }
  function setBars(s, i, bars) {
    var x = s.form[i];
    if (!x || BAR_CHOICES.indexOf(bars) < 0 || totalBars(s.form) - x.bars + bars > MAX_BARS) return false;
    x.bars = bars;
    return true;
  }

  /* Apply a mood: sets key, tempo and every recommendation. */
  function applyMood(settings, mood) {
    var d = defaultSettings(mood);
    // Keep the user's own sections; an untouched default arrangement follows the new mood.
    if (settings && settings.form && !(settings.mood in MOODS && isDefaultForm(settings.form, settings.mood))) d.form = settings.form;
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
    var roman = prog.roman.split(' – ');
    var lead = sec.lead && sec.lead.method !== 'direct' ? sec.lead : null;
    var kind = sec.type || 'theme';

    for (var b = 0; b < bars; b++) {
      var ci = b % 4, chord = prog.chords[ci], bt = t0 + b * 4;
      var lastBar = b === bars - 1;
      var fade = sec.outro ? 1 - b / bars * 0.7 : 1;
      // In the outro the last bar always returns to the tonic chord.
      if (sec.outro && lastBar) { chord = prog.chords[0]; ci = 0; }
      var chordBass = root + (sec.outro && lastBar ? 0 : prog.bass[ci]);
      if (chordBass < 28) chordBass += 12;
      var rec = { rel: chord, bass: sec.outro && lastBar ? 0 : prog.bass[ci], tonic: tonic, roman: roman[ci] };

      // The bar that leads into a new key.
      if (lead && lastBar) {
        var x = leadBar(s, sec, lead, out, bt, chord, chordBass, fade, L);
        if (sec.chords) sec.chords.push(x || rec);
        continue;
      }
      if (sec.chords) sec.chords.push(rec);

      if (L.pad && s.pad === 'stabs') {
        // 3+3+2 eighths, the downbeat hardest; a sixteenth pickup into the next bar in the loud sections.
        // The outro's last bar is one final stab and silence.
        var sv = voiceChord(chord, tonic), hits = sec.outro && lastBar ? [[0, 1]] : [[0, 1], [1.5, 0.8], [3, 0.85]];
        if (!sec.outro && (kind === 'climax' || kind === 'build')) hits.push([3.75, 0.7]);
        hits.forEach(function (x) {
          sv.forEach(function (n) { ev(out, 'pad', bt + x[0], sec.outro && lastBar ? 1.5 : 0.35, n, x[1] * fade, { sound: s.pad }); });
          // The top note doubled an octave up, so the stab cuts through the drums.
          ev(out, 'pad', bt + x[0], 0.35, sv[sv.length - 1] + 12, 0.75 * x[1] * fade, { sound: s.pad });
        });
      } else if (L.pad && s.pad !== 'none') {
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
          case 'abyss': ev(out, 'bass', bt, 4, root, 0.85 * fade); break;
          case 'ostinato':
            if (sec.outro && lastBar) { ev(out, 'bass', bt, 1.5, chordBass, 1); ev(out, 'bass', bt, 1.5, chordBass + 12, 0.8); break; }
            // Root, root, ♭2, root on every beat, each beat doubled at the octave; the last beat climbs to the next bass note.
            for (var q16 = 0; q16 < 16; q16++) {
              var pos = q16 % 4, lastBeat = q16 >= 12;
              var bn = pos === 2 ? chordBass + 1 : chordBass;
              if (lastBeat && pos) bn = nextBass === chordBass ? chordBass + [0, 1, 3, 6][pos] : nextBass - (4 - pos) * (nextBass > chordBass ? 1 : -1);
              ev(out, 'bass', bt + q16 * 0.25, 0.22, bn, (pos === 0 ? 0.95 : 0.6 + (lastBeat ? pos * 0.08 : 0)) * fade);
              if (pos === 0) ev(out, 'bass', bt + q16 * 0.25, 0.22, chordBass - 12 >= 24 ? chordBass - 12 : chordBass + 12, 0.7 * fade);
            }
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
        if (s.pedal === 'children' && b % 2 === 0) {
          // Two high notes a whole step apart, re-sung every two bars.
          var chl = Math.min(8, (bars - b) * 4);
          ev(out, 'pedal', bt, chl, top, 0.4 * fade, { sound: 'children' }); ev(out, 'pedal', bt, chl, top + 2, 0.35 * fade, { sound: 'children' });
        }
        if (s.pedal === 'choir') {
          // Tonic and ♭2 held high, re-sung every two bars and louder as the song goes; one held scream at the end.
          var cv = { intro: 0.55, theme: 0.7, build: 0.8, climax: 0.95 }[kind] || 0.7;
          if (b % 2 === 0 || (sec.outro && lastBar)) {
            var cl = sec.outro && lastBar ? 3 : Math.min(8, (bars - b) * 4);
            ev(out, 'pedal', bt, cl, top, cv * fade, { sound: 'choir' }); ev(out, 'pedal', bt, cl, top + 1, cv * 0.9 * fade, { sound: 'choir' });
          }
        }
      }

      if (L.perc && s.perc !== 'none') percBar(out, s.perc, bt, b, bars, fade, sec.outro ? 'outro' : kind);
    }

    if (L.motif && s.motif !== 'none' && MOTIFS[s.motif]) {
      var m = MOTIFS[s.motif], t = t0, end = t0 + (lead && lead.method === 'stinger' ? bars - 1 : bars) * 4;
      var mBase = 60 + (((tonic % 12) + 12) % 12) + (s.motif === 'musicbox' || s.motif === 'lullaby' ? 12 : 0);
      if (mBase > 76) mBase -= 12;
      // The screams climb an octave and more, so they start lower to stay in the choir's range.
      if (s.motif === 'scream' && mBase > 67) mBase -= 12;
      // The dirge is a cello: an octave lower.
      if (s.motif === 'dirge') mBase -= 12;
      var mVel = s.motif === 'scream' ? (kind === 'climax' ? 0.95 : 0.8) : s.motif === 'lament' || s.motif === 'dirge' ? 0.75 : 0.6;
      var guard = 0, rep = 0;
      // The motif comes back varied, not copied (a sequence): the 1st and 3rd times as written, the 2nd a step higher and the 4th a third higher
      // (half steps for the chromatic motifs, so the stalker creeps closer). The line climbs instead of circling.
      var SHIFT = [0, 1, 0, 2];
      while (t < end && guard++ < 64) {
        var shift = SHIFT[rep++ % SHIFT.length];
        for (var i = 0; i < m.notes.length && t < end; i++) {
          var deg = m.notes[i][0], len = m.notes[i][1];
          if (deg !== null) {
            var semis = m.chromatic ? deg + shift : degreeToSemis(s.mode, deg + shift);
            ev(out, 'motif', t, Math.min(len, end - t), mBase + semis, mVel, { sound: s.motif });
          }
          t += len;
        }
      }
    }
    return out;
  }

  /* One bar that walks the music into the next key. Returns the bar's chord record, or null to keep the normal one. */
  function leadBar(s, sec, lead, out, bt, chord, chordBass, fade, L) {
    var tonic = sec.tonic, to = lead.to;
    function padChord(rel, t, dur, v) { voiceChord(rel, t).forEach(function (n) { ev(out, 'pad', bt, dur, n, v * fade, { sound: s.pad === 'none' ? 'strings' : s.pad }); }); }
    function nearBass(pc) { var n = bassRoot(pc); while (n < chordBass - 6) n += 12; while (n > chordBass + 6) n -= 12; if (n < 28) n += 12; return n; }
    switch (lead.method) {
      case 'dominant': {
        var v7 = [7, 11, 14, 17];
        padChord(v7, to, 4, 0.6);
        var vb = nearBass(to + 7);
        ev(out, 'bass', bt, 2, vb, 0.85 * fade); ev(out, 'bass', bt + 2, 2, vb, 0.75 * fade);
        if (L.pedal && s.pedal !== 'none') ev(out, 'pedal', bt, 4, 72 + (((to + 7) % 12) + 12) % 12, 0.25 * fade);
        if (L.perc && s.perc !== 'none') percBar(out, s.perc, bt, 3, 4, fade);
        return { rel: v7.map(function (n) { return n + to - tonic; }), bass: 7 + to - tonic, tonic: tonic, roman: 'V7 of the new key' };
      }
      case 'pivot': {
        var pv = pivotChord(s.mode, tonic, to);
        if (!pv) return leadBar(s, sec, { method: 'dominant', to: to }, out, bt, chord, chordBass, fade, L);
        padChord(pv, tonic, 4, 0.6);
        ev(out, 'bass', bt, 4, nearBass(tonic + pv[0]), 0.8 * fade);
        if (L.pedal && s.pedal !== 'none') ev(out, 'pedal', bt, 4, 72 + (((tonic + pv[2]) % 12) + 12) % 12, 0.25 * fade);
        if (L.perc && s.perc !== 'none') percBar(out, s.perc, bt, 3, 4, fade);
        return { rel: pv, bass: pv[0], tonic: tonic, roman: 'pivot chord' };
      }
      case 'slide': {
        if (L.pad && s.pad !== 'none') padChord(chord, tonic, 4, 0.5);
        var target = nearBass(to), d = target >= chordBass ? 1 : -1;
        if (target === chordBass) d = 1;
        ev(out, 'bass', bt, 1, chordBass, 0.8 * fade);
        for (var k = 3; k >= 1; k--) ev(out, 'bass', bt + 4 - k, 1, target - k * d, (0.6 + (3 - k) * 0.1) * fade);
        if (L.perc && s.perc !== 'none') percBar(out, s.perc, bt, 3, 4, fade);
        return null;
      }
      case 'stinger': {
        ev(out, 'perc', bt, 0.25, DRUMS.crash, 0.9, { drum: true });
        ev(out, 'perc', bt, 0.25, DRUMS.timp, 1, { drum: true });
        var stab = [0, 1, 6];
        padChord(stab, tonic, 0.5, 0.75);
        ev(out, 'bass', bt, 0.5, chordBass, 0.9);
        return { rel: stab, bass: 0, tonic: tonic, roman: 'stinger' };
      }
    }
    return null;
  }

  /* A triad from the old key whose notes also fit the new key (not the old tonic chord if avoidable). */
  function pivotChord(mode, from, to) {
    var steps = MODES[mode].steps, n = steps.length, found = null;
    for (var d = 1; d <= n && !found; d++) {
      var dd = d % n;
      var tri = [degreeToSemis(mode, dd), degreeToSemis(mode, dd + 2), degreeToSemis(mode, dd + 4)];
      var inNew = tri.map(function (x) { return x + from - to; });
      if (chordFits(inNew, mode)) found = tri;
    }
    return found;
  }

  function percBar(out, kind, bt, b, bars, fade, part) {
    var D = DRUMS;
    function hit(t, n, v) { ev(out, 'perc', t, 0.25, n, v * fade, { drum: true }); }
    switch (kind) {
      case 'toll': hit(bt, D.timp, 0.9); break;
      case 'heartbeat': for (var i = 0; i < 4; i++) { hit(bt + i, D.kick, 0.95); hit(bt + i + 0.25, D.kick, 0.6); } break;
      case 'clock': for (var c = 0; c < 8; c++) hit(bt + c * 0.5, D.tick, c % 2 ? 0.45 : 0.7); break;
      case 'stalk':
        for (var c2 = 0; c2 < 8; c2++) hit(bt + c2 * 0.5, D.tick, c2 % 2 ? 0.4 : 0.65);
        // Lub-dub on beats 1 and 3, a little louder in the climax.
        [0, 2].forEach(function (x) { hit(bt + x, D.kick, part === 'climax' ? 1 : 0.85); hit(bt + x + 0.25, D.kick, 0.55); });
        break;
      case 'bell':
        if (b % 2 === 0) hit(bt, D.bell, 0.9);
        if (b % 4 === 3 || b === bars - 1) hit(bt + 2, D.gong, 0.6);
        hit(bt, D.timp, 0.5);
        break;
      case 'clockwork': {
        // Eighth-note ticks that stutter (bar 2 of 3), race ahead (bar 3 of 3) or keep time (bar 1).
        var ticks = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], v3 = b % 3;
        if (v3 === 1) ticks = [0, 0.5, 1, 1.25, 1.5, 2, 3, 3.5];
        if (v3 === 2) ticks = [0, 0.5, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75];
        ticks.forEach(function (x, i) { hit(bt + x, D.tick, i % 2 ? 0.4 : 0.6); });
        hit(bt + 1.75, D.block, 0.6); hit(bt + 3.25, D.block, 0.45);
        if (b % 2 === 0) hit(bt, D.chains, 0.55);
        if (b % 4 === 3) hit(bt + 3.5, D.rattle, 0.6);
        break;
      }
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
      case 'war': {
        part = part || 'theme';
        // The outro ends on one huge hit.
        if (part === 'outro' && b === bars - 1) { hit(bt, D.taiko, 1); hit(bt, D.timp, 1); hit(bt, D.gong, 1); hit(bt, D.crash, 0.9); break; }
        var big = part === 'climax' || part === 'build', phraseEnd = b % 4 === 3 || b === bars - 1;
        // Taiko on every beat, a deep bass drum on the downbeat, battle drums on the off-beats, snare on 2 and 4 (no anvil: drums and snare only).
        for (var w = 0; w < 4; w++) hit(bt + w, D.taiko, w === 0 ? 1 : 0.8);
        if (part !== 'intro') {
          hit(bt, D.timp, 0.9);
          [0.5, 1.5, 2.75, 3.5].forEach(function (x) { hit(bt + x, D.battle, 0.65); });
          hit(bt + 1, D.snare, 0.95); hit(bt + 3, D.snare, 1);
          hit(bt + 1.75, D.snare, 0.35); hit(bt + 3.75, D.snare, 0.4);
        } else hit(bt + 3.5, D.taikoHi, 0.6);
        if (big) for (var k16 = 0; k16 < 16; k16++) if (k16 % 4) hit(bt + k16 * 0.25, D.taikoHi, 0.3 + (k16 % 4 === 2 ? 0.15 : 0));
        if (b % 4 === 0) { hit(bt, D.crash, part === 'intro' ? 0.6 : 0.85); if (big || b === 0) hit(bt, D.gong, 0.8); }
        // A snare roll into the next phrase, building from soft to loud.
        if (phraseEnd && part !== 'intro') for (var rr = 0; rr < 8; rr++) hit(bt + 2 + rr * 0.25, D.roll, 0.35 + rr * 0.08);
        break;
      }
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
  function buildSong(s) {
    var form = s.form && s.form.length ? s.form : defaultForm(s.mood);
    var names = sectionNames(form);
    var tonics = form.map(function (x) { return sectionTonic(s, x); });
    var events = [], sections = [], chords = [], tempo = [], beat = 0;
    form.forEach(function (sec, i) {
      var bpm = sectionBpm(s, sec);
      if (!tempo.length || tempo[tempo.length - 1].bpm !== bpm) tempo.push({ beat: beat, bpm: bpm });
      var tonic = tonics[i];
      var lead = i + 1 < form.length && tonics[i + 1] !== tonic ? { method: form[i + 1].method, to: tonics[i + 1] } : null;
      var secChords = [];
      var evs = sectionEvents(s, { tonic: tonic, bars: sec.bars, layers: sec.layers, outro: sec.type === 'outro', type: sec.type, beatOffset: beat, lead: lead, chords: secChords });
      sections.push({ id: sec.id, type: sec.type, name: names[i], startBeat: beat, bars: sec.bars, tonic: tonic, key: keyName(tonic, s.mode),
        change: sec.change, method: i > 0 && tonics[i - 1] !== tonic ? sec.method : null, bpm: bpm });
      chords = chords.concat(secChords);
      events = events.concat(evs);
      beat += sec.bars * 4;
    });
    events.sort(function (a, b) { return a.t - b.t || a.midi - b.midi; });
    return { bpm: tempo[0].bpm, tempo: tempo, beats: beat, sections: sections, events: events, chords: chords };
  }

  /* ---------- Tempo map: song.tempo = [{ beat, bpm }], starting at beat 0 ---------- */
  function tempoList(song) { return song.tempo && song.tempo.length ? song.tempo : [{ beat: 0, bpm: song.bpm }]; }
  function bpmAt(song, beat) {
    var L = tempoList(song), r = L[0].bpm;
    for (var i = 1; i < L.length && L[i].beat <= beat; i++) r = L[i].bpm;
    return r;
  }
  /* Seconds from the start of the song to a beat. */
  function beatTime(song, beat) {
    var L = tempoList(song), t = 0;
    for (var i = 0; i < L.length; i++) {
      var a = i ? L[i].beat : 0, b = i + 1 < L.length ? L[i + 1].beat : Infinity;
      if (beat <= a) break;
      t += (Math.min(beat, b) - a) * 60 / L[i].bpm;
    }
    return t;
  }
  /* The beat heard at a number of seconds into the song. */
  function timeBeat(song, sec) {
    var L = tempoList(song), t = 0;
    for (var i = 0; i < L.length; i++) {
      var a = i ? L[i].beat : 0, d = i + 1 < L.length ? (L[i + 1].beat - a) * 60 / L[i].bpm : Infinity;
      if (sec < t + d) return a + (sec - t) * L[i].bpm / 60;
      t += d;
    }
    return 0;
  }

  /* Build a short loop for previewing one step: theme section, all layers on, 4 bars. */
  function buildPreview(s, focus, sel) {
    // On the Sections step, hear the way into the chosen section: two bars before it and four bars of it.
    if (focus === 'form' && s.form) {
      var song = buildSong(s), sec = song.sections.filter(function (x) { return x.id === sel; })[0] || song.sections[song.sections.length - 1];
      var from = Math.max(0, sec.startBeat - 8), to = Math.min(song.beats, sec.startBeat + 16);
      var evs2 = song.events.filter(function (e) { return e.t >= from && e.t < to; }).map(function (e) {
        var c = {}; for (var k in e) c[k] = e[k];
        c.t = e.t - from; c.dur = Math.min(e.dur, to - e.t);
        return c;
      });
      var tm = [{ beat: 0, bpm: bpmAt(song, from) }];
      song.tempo.forEach(function (x) { if (x.beat > from && x.beat < to) tm.push({ beat: x.beat - from, bpm: x.bpm }); });
      return { bpm: tm[0].bpm, tempo: tm, beats: to - from, sections: [], events: evs2 };
    }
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
    // One tempo event at the start and one wherever a section changes the tempo.
    var tempo = [], lastTick = 0;
    tempoList(song).forEach(function (x, i) {
      var tick = i ? Math.round(x.beat * PPQ) : 0, us = Math.round(60000000 / x.bpm);
      tempo = tempo.concat(vlq(tick - lastTick), [0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255]);
      if (!i) tempo = tempo.concat([0, 0xff, 0x58, 4, 4, 2, 24, 8]);
      lastTick = tick;
    });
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
        'Melted Music Box': { kind: 0, decay: 2.8, bright: 0.45, wow: 38, wowRate: 0.06, warp: 30, rust: 0.1, slow: 0.3, twin: 20, age: 0.4, drift: 0.6 },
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
        'Haunted Quartet': { art: 6, spread: 1, speed: 0.2, swell: 0, dark: 9000, grit: 0, release: 0.4 },
        'Swarm of Souls': { art: 5, spread: 6, speed: 0.6, swell: 0.5, dark: 7000, grit: 0.15, release: 1.5 },
        // Composer-only settings for Full terror: hard, distorted attacks with almost no tail.
        'Slasher Stabs': { art: 0, spread: 3, speed: 0.3, swell: 0, dark: 12000, grit: 0.55, release: 0.12, clash: 0.3, clashIv: 0 },
        'Chase Ostinato': { art: 0, spread: 3, speed: 0.3, swell: 0, dark: 4200, grit: 0.45, release: 0.07 },
        'Spider Legs': { art: 7, spread: 1, speed: 0.5, swell: 0, dark: 12000, grit: 0.2, release: 0.2 },
        // Composer-only: a mournful solo line, a low cello, and a thudding low pulse.
        'Weeping Violin': { art: 0, spread: 3, speed: 0.3, swell: 0.18, dark: 8000, grit: 0, release: 0.9, drift: 0.25 },
        'Low Cello': { art: 0, spread: 3, speed: 0.3, swell: 0.25, dark: 2600, grit: 0.08, release: 1.2 },
        'Low Pulse': { art: 0, spread: 3, speed: 0.3, swell: 0, dark: 2400, grit: 0.25, release: 0.15 },
        'Screaming Violins': { art: 3, spread: 3, speed: 0.5, swell: 0, dark: 14000, grit: 0.35, release: 0.25, clash: 0.4, clashIv: 2 }
      }
    },
    limbo: {
      defaults: { type: 0, motion: 0.4, dark: 3500, swell: 0.6, release: 3, grit: 0.1 },
      presets: {
        'Abyss Below': { type: 3, motion: 0.3, dark: 900, swell: 0.7, release: 4, grit: 0.2 },
        'Ghosts in the Walls': { type: 1, motion: 0.5, dark: 2600, swell: 0.6, release: 4, grit: 0.05 },
        'Frozen Chapel': { type: 2, motion: 0.35, dark: 7000, swell: 0.4, release: 5, grit: 0 },
        'Bowed Graves': { type: 6, motion: 0.4, dark: 6000, swell: 0.6, release: 4, grit: 0.05 }
      }
    },
    requiem: {
      defaults: { vowel: 0, section: 0, swell: 0.35, divisi: 0, ens: 0.4, dark: 7000, breath: 0.1, release: 1.6, punch: 0 },
      presets: {
        'Requiem': { vowel: 0, section: 0, swell: 0.45, divisi: 0, ens: 0.4, dark: 6000, breath: 0.1, release: 1.8 },
        'Humming Nuns': { vowel: 2, section: 1, swell: 0.6, divisi: 0, ens: 0.3, dark: 2500, breath: 0.05, release: 2 },
        'Cathedral Ghosts': { vowel: 1, section: 1, swell: 0.8, divisi: 1, ens: 0.6, dark: 7000, breath: 0.35, release: 3.5 },
        'Possessed Children': { vowel: 1, section: 3, swell: 0.5, divisi: 1, ens: 0.7, dark: 9000, breath: 0.2, release: 2 },
        'Dies Irae': { vowel: 0, section: 0, swell: 0.05, divisi: 0, ens: 0.5, dark: 12000, breath: 0, release: 0.8 },
        'Choir of the Damned': { vowel: 0, section: 0, swell: 0.7, divisi: 3, ens: 0.8, dark: 5000, breath: 0.3, release: 3 },
        // Composer-only: a full choir on "ah" that hits hard (punch) and sings a tritone against every note.
        'Screaming Choir': { vowel: 0, section: 0, swell: 0.08, divisi: 3, ens: 0.9, dark: 12000, breath: 0.15, release: 1.2, punch: 0.6 }
      }
    },
    ossuary: {
      // Matches Ossuary in Studio 1.8.12 (Body and Punch knobs, reworked + new presets).
      defaults: { tune: 0, decay: 1, grit: 0.2, tone: 8000, body: 0.5, punch: 0.3 },
      presets: {
        'Bone Yard': { tune: 0, decay: 1, grit: 0.15, tone: 9000, body: 0.55, punch: 0.45 },
        'Deep Crypt': { tune: -6, decay: 1.6, grit: 0.25, tone: 3200, body: 0.75, punch: 0.25 },
        'Clockwork': { tune: 4, decay: 0.6, grit: 0.05, tone: 12000, body: 0.3, punch: 0.55 },
        'War Ritual': { tune: -3, decay: 1.4, grit: 0.15, tone: 7500, body: 0.8, punch: 0.6 },
        'Rust Factory': { tune: 2, decay: 0.9, grit: 0.5, tone: 11000, body: 0.45, punch: 0.65 },
        'Catacomb Echo': { tune: -5, decay: 2.2, grit: 0.1, tone: 4500, body: 0.65, punch: 0.2 },
        'Battlefield': { tune: -2, decay: 1.5, grit: 0.12, tone: 9000, body: 0.9, punch: 0.8 },
        'Thunder Pit': { tune: -5, decay: 2.3, grit: 0.2, tone: 5000, body: 1, punch: 0.55 },
        'Funeral March': { tune: -2, decay: 1.4, grit: 0.1, tone: 6500, body: 0.7, punch: 0.5 },
        'Slasher Kit': { tune: 1, decay: 0.75, grit: 0.3, tone: 13000, body: 0.6, punch: 0.9 },
        'Dry Bones': { tune: 2, decay: 0.5, grit: 0, tone: 14000, body: 0.25, punch: 0.5 }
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
    motif: { musicbox: ['lullaby', 'Melted Music Box'], lullaby: ['lullaby', 'Broken Nursery'], stalker: ['shriek', 'Spider Legs'], tritone: ['shriek', 'Psycho Stabs'], dirge: ['shriek', 'Low Cello'], lament: ['shriek', 'Weeping Violin'], scream: ['requiem', 'Dies Irae'] },
    pad: { strings: ['shriek', 'Bleeding Strings'], tremolo: ['shriek', 'Stalker Tremolo'], organ: ['lullaby', 'Hand-Me-Down Organ'], choir: ['requiem', 'Requiem'], hum: ['requiem', 'Humming Nuns'], swarm: ['shriek', 'Swarm of Souls'], stabs: ['shriek', 'Slasher Stabs'] },
    bass: { pedal: ['shriek', 'Bleeding Strings'], lament: ['shriek', 'Bleeding Strings'], heartbeat: ['shriek', 'Low Pulse'], pulse: ['shriek', 'Haunted Quartet'], octaves: ['shriek', 'Haunted Quartet'], creep: ['shriek', 'Haunted Quartet'], ostinato: ['shriek', 'Chase Ostinato'], abyss: ['limbo', 'Abyss Below'] },
    perc: { toll: ['ossuary', 'Deep Crypt'], heartbeat: ['ossuary', 'Bone Yard'], clock: ['ossuary', 'Clockwork'], march: ['ossuary', 'Funeral March'], chase: ['ossuary', 'Slasher Kit'], swell: ['ossuary', 'Catacomb Echo'], war: ['ossuary', 'Battlefield'], stalk: ['ossuary', 'Bone Yard'], bell: ['ossuary', 'Catacomb Echo'], clockwork: ['ossuary', 'Clockwork'] },
    // A third entry moves the part to another Studio lane (the choir sings on the Choir lane).
    pedal: { high: ['limbo', 'Frozen Chapel'], tritone: ['limbo', 'Ghosts in the Walls'], cluster: ['limbo', 'Bowed Graves'], choir: ['requiem', 'Screaming Choir', 'choir'], children: ['requiem', 'Possessed Children', 'choir'] }
  };
  var STUDIO_PLAYER_NAMES = { lullaby: 'Lullaby', shriek: 'Shriek', limbo: 'Limbo', requiem: 'Requiem', ossuary: 'Ossuary' };
  /* Composer drums to Ossuary rows. */
  var OSSUARY = { 36: 36, 38: 57, 41: 55, 76: 42, 45: 45, 49: 63, 53: 53, 54: 54, 56: 56, 50: 50, 52: 52, 58: 58, 47: 47, 46: 46, 44: 44, 81: 49 };
  var OSSUARY_NAMES = { 36: 'Heartbeat', 35: 'Grave kick', 42: 'Clock tick', 45: 'Tomb tom', 49: 'Funeral bell', 55: 'Deep drum', 57: 'Marching snare', 63: 'Crash',
    53: 'Taiko war drum', 54: 'Taiko high', 56: 'Battle tom', 50: 'Anvil', 52: 'Gong of the dead', 58: 'Snare roll', 47: 'Skull block', 46: 'Chains', 44: 'Teeth rattle' };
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

  /* The Studio note for one composer event, or null when the Studio has no matching sound. */
  function studioNote(s, part, e) {
    if (part === 'perc') return s.perc === 'toll' && e.midi === DRUMS.timp ? 49 : s.perc === 'chase' && e.midi === DRUMS.kick ? 35 : (OSSUARY[e.midi] == null ? null : OSSUARY[e.midi]);
    return fitRange(e.midi, STUDIO_ROLES[part].range);
  }

  /* One Studio track per part that has a sound: what the Studio needs to play the part live.
   * With a song, each track also lists the pitches it will play (one note per pitch), so the Studio can
   * load those string and choir samples before the preview starts instead of falling back to a plain synth. */
  function studioTracks(s, song) {
    var parts = { motif: s.motif, pad: s.pad, bass: s.bass, perc: s.perc, pedal: s.pedal }, out = [];
    var pitches = {};
    if (song && song.events) song.events.forEach(function (e) {
      var m = studioNote(s, e.track, e);
      if (m == null) return;
      var P = pitches[e.track] = pitches[e.track] || {};
      P[m] = true;
    });
    ['motif', 'pad', 'bass', 'perc', 'pedal'].forEach(function (part) {
      var sound = STUDIO_SOUNDS[part][parts[part]];
      if (!sound) return;
      var R = STUDIO_ROLES[part];
      out.push({ id: 'hc-' + part, role: sound[2] || R.role, moduleId: sound[0], params: studioParams(sound[0], sound[1]), patch: null,
        notes: Object.keys(pitches[part] || {}).map(function (m) { return { s: 0, l: 1, m: +m, v: 0.5 }; }),
        events: [], vol: R.vol, pan: 0, rev: R.rev, mute: false, solo: false, auto: false, player: null,
        composer: { part: part, choice: parts[part], preset: sound[1] } });
    });
    return out;
  }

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
        var m = studioNote(s, part, e);
        if (m == null) return;
        notes.push({
          s: Math.round(e.t * 4),
          l: part === 'perc' ? 1 : Math.max(1, Math.round(e.dur * 4)),
          m: m,
          v: Math.round(Math.max(0.05, Math.min(1, e.vel)) * 100) / 100
        });
      });
      if (!notes.length) return;
      var role = sound[2] || R.role;
      if (lanes.indexOf(role) < 0) lanes.push(role);
      tracks.push({
        id: studioId(), role: role, moduleId: sound[0], params: studioParams(sound[0], sound[1]), patch: null,
        notes: notes, events: [], vol: R.vol, pan: 0, rev: R.rev, mute: false, solo: false, auto: false, player: null,
        composer: { part: part, choice: choice, preset: sound[1] }
      });
    });

    // One chord per bar, so the Studio can show and reuse the harmony.
    var prog = PROGRESSIONS[s.prog], chords = [];
    song.chords.forEach(function (c) {
      var shift = ((c.tonic - s.tonic) % 12 + 12) % 12;
      var bass = c.bass;
      // Root first (the Studio reads o[0] as the chord's root), then relative to the song's home key.
      var ordered = [bass].concat(c.rel.filter(function (x) { return ((x - bass) % 12 + 12) % 12 !== 0; }));
      chords.push({
        o: ordered.map(function (x) { return x + shift; }),
        roman: c.roman + (shift ? ' (in ' + noteName(c.tonic, !!SHARP_TONICS[((c.tonic % 12) + 12) % 12]) + ')' : ''),
        deg: null, chrom: shift || !chordFits(c.rel, s.mode) ? 'composer' : null
      });
    });

    var sum = summary(s), lessons = [];
    lessons.push('<b>Built in the Horror Composer:</b> ' + esc(sum.mood) + ' in ' + esc(sum.key) + ', ' + s.bpm + ' BPM.');
    var bar = 1, studioSections = [], studioTempo = [];
    song.sections.forEach(function (sec) {
      studioSections.push({ bar: sec.startBeat / 4, name: sec.name });
      if (sec.startBeat > 0 && sec.bpm !== bpmAt(song, sec.startBeat - 1)) studioTempo.push({ bar: sec.startBeat / 4, bpm: sec.bpm });
      var line = '<b>Bars ' + bar + '–' + (bar + sec.bars - 1) + ', ' + esc(sec.name) + (sec.bpm !== s.bpm ? ' at ' + sec.bpm + ' BPM' : '') + ':</b> ' + esc(SECTION_TYPES[sec.type].why);
      if (sec.method) line += ' It moves to ' + esc(sec.key) + ' with ' + esc(METHODS[sec.method].name.toLowerCase()) + ': ' + esc(METHODS[sec.method].why);
      lessons.push(line);
      bar += sec.bars;
    });
    lessons.push('<b>Harmony, ' + esc(prog.name) + ' (' + esc(prog.roman) + '):</b> ' + esc(prog.why));
    tracks.forEach(function (t) {
      var c = t.composer, table = { motif: MOTIFS, pad: PADS, bass: BASSES, perc: PERCS, pedal: PEDALS }[c.part];
      lessons.push('<b>' + esc(LAYER_NAMES[c.part]) + ', ' + esc(table[c.choice].name) + '</b> on ' + STUDIO_PLAYER_NAMES[t.moduleId] + ' (' + esc(c.preset) + '): ' + esc(table[c.choice].why));
    });

    return {
      v: 1, lanes: lanes, name: sum.mood + ' in ' + sum.key, key: s.tonic, mode: STUDIO_MODES[s.mode] || 'aeolian',
      meter: '4/4', bpm: song.bpm, bars: bars, seed: 1, tracks: tracks, chords: chords, lessons: lessons, stale: false,
      sections: studioSections, tempo: studioTempo,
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
    var climax = song.sections.filter(function (x) { return x.type === 'climax'; })[0];
    var minutes = beatTime(song, song.beats) / 60;
    var tempoMoves = song.sections.filter(function (x, i) { return i && x.bpm !== song.sections[i - 1].bpm; }).map(function (x) { return x.name + ' ' + x.bpm; });
    var moves = song.sections.filter(function (x) { return x.method; }).map(function (x) {
      return x.name + ' in ' + x.key + ' (' + METHODS[x.method].name.toLowerCase() + ')';
    });
    return {
      key: keyName(s.tonic, s.mode),
      climaxKey: climax ? climax.key : keyName(s.tonic, s.mode),
      sections: song.sections.length, bars: song.beats / 4,
      mood: MOODS[s.mood].name,
      bpm: s.bpm,
      length: Math.floor(minutes) + ':' + ('0' + Math.round((minutes % 1) * 60)).slice(-2),
      lines: [
        ['Mood', MOODS[s.mood].name],
        ['Key', keyName(s.tonic, s.mode)],
        ['Tempo', s.bpm + ' BPM' + (song.bpm !== s.bpm ? ' (starts at ' + song.bpm + ')' : '') + (tempoMoves.length ? '; changes: ' + tempoMoves.join(', ') : '')],
        ['Harmony', PROGRESSIONS[s.prog].name + ' (' + PROGRESSIONS[s.prog].roman + ')'],
        ['Bass', BASSES[s.bass].name],
        ['Drums', PERCS[s.perc].name],
        ['Pedal point', PEDALS[s.pedal].name],
        ['Chord sound', PADS[s.pad].name],
        ['Motif', MOTIFS[s.motif].name],
        ['Sections', song.sections.map(function (x) { return x.name; }).join(' · ') + ' (' + song.beats / 4 + ' bars)'],
        ['Key changes', moves.length ? moves.join('; ') : 'None: the whole song stays in ' + keyName(s.tonic, s.mode)]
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
    pick('pedal', PEDALS); pick('pad', PADS); pick('motif', MOTIFS);
    if (typeof raw.tonic === 'number' && raw.tonic >= 0 && raw.tonic < 12) d.tonic = Math.floor(raw.tonic);
    if (typeof raw.bpm === 'number' && raw.bpm >= 40 && raw.bpm <= 180) d.bpm = Math.round(raw.bpm);
    if (Array.isArray(raw.form) && raw.form.length) {
      var form = [], used = {};
      raw.form.forEach(function (x) {
        if (!x || !(x.type in SECTION_TYPES) || form.length >= MAX_SECTIONS) return;
        var bars = BAR_CHOICES.indexOf(x.bars) >= 0 ? x.bars : SECTION_TYPES[x.type].bars;
        if (totalBars(form) + bars > MAX_BARS) return;
        var id = typeof x.id === 'string' && /^s\d+$/.test(x.id) && !used[x.id] ? x.id : nextId(form.concat(raw.form.filter(function (y) { return y && /^s\d+$/.test(y.id); })));
        used[id] = true;
        var L = {};
        LAYERS.forEach(function (l) { L[l] = x.layers && typeof x.layers[l] === 'boolean' ? x.layers[l] : SECTION_TYPES[x.type].layers[l]; });
        form.push(makeSection(x.type, id, { bars: bars, change: x.change in CHANGES ? x.change : 'none', method: x.method in METHODS ? x.method : 'direct', tempo: x.tempo, layers: L }));
      });
      if (form.length) d.form = form;
    } else if (raw.layers || raw.change) {
      // Settings saved before sections could be edited: five fixed sections, one key change at the climax.
      d.form.forEach(function (sec) {
        var r = raw.layers && raw.layers[sec.type];
        if (r) LAYERS.forEach(function (l) { if (typeof r[l] === 'boolean') sec.layers[l] = r[l]; });
        if (sec.type === 'climax') { sec.change = raw.change in CHANGES ? raw.change : sec.change; sec.method = 'direct'; }
      });
    }
    return d;
  }

  return {
    NOTE_NAMES: NOTE_NAMES, LEARN: LEARN, MODES: MODES, MOODS: MOODS, PROGRESSIONS: PROGRESSIONS,
    BASSES: BASSES, PERCS: PERCS, PEDALS: PEDALS, PADS: PADS, MOTIFS: MOTIFS, CHANGES: CHANGES,
    SECTIONS: SECTIONS, SECTION_TYPES: SECTION_TYPES, METHODS: METHODS, TEMPOS: TEMPOS, TEMPO_ORDER: TEMPO_ORDER,
    sectionBpm: sectionBpm, recommendedTempos: recommendedTempos, bpmAt: bpmAt, beatTime: beatTime, timeBeat: timeBeat, MAX_BARS: MAX_BARS, MAX_SECTIONS: MAX_SECTIONS, BAR_CHOICES: BAR_CHOICES,
    sectionNames: sectionNames, sectionTonic: sectionTonic, totalBars: totalBars, canAdd: canAdd,
    recommendedChanges: recommendedChanges, recommendedMethods: recommendedMethods,
    addSection: addSection, duplicateSection: duplicateSection, moveSection: moveSection, removeSection: removeSection, setBars: setBars,
    LAYERS: LAYERS, LAYER_NAMES: LAYER_NAMES, DRUMS: DRUMS,
    noteName: noteName, keyName: keyName, degreeToSemis: degreeToSemis, scaleNotes: scaleNotes,
    chordFits: chordFits, chordName: chordName, progressionNames: progressionNames, defaultSettings: defaultSettings, applyMood: applyMood, recommendedFor: recommendedFor,
    bassRoot: bassRoot, buildSong: buildSong, buildPreview: buildPreview, buildScale: buildScale,
    toMidi: toMidi, summary: summary, sanitize: sanitize,
    STUDIO_KEY: STUDIO_KEY, STUDIO_PLAYER_NAMES: STUDIO_PLAYER_NAMES, toStudioProject: toStudioProject, studioTracks: studioTracks, studioNote: studioNote, studioHasWork: studioHasWork
  };
});
