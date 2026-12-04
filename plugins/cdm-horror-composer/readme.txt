=== Castle Danger Horror Composer ===
Stable tag: 0.1.0
Stage: Development

A guided horror song composer for Castle Danger Studio.

== How it works ==

Eleven steps, each with a short lesson, recommended choices and a "Why it works" panel:

1. Mood (creeping dread, stalking suspense, full terror, gothic tragedy, madness)
2. Key: three recommended keys per mood, or any home note and scale, with a keyboard diagram
3. Tempo
4. Harmony: seven horror progressions, shown as chord names in your key
5. Bass: pedal point, heartbeat, driving eighths, octave stomp, follow the chords, chromatic creep
6. Percussion
7. Pedal points (high tonic, tritone, half-step cluster) and the chord sound
8. Motif
9. Key change at the climax
10. Arrange: switch each part on or off in Intro, Theme, Build, Climax and Outro
11. Your song: summary, play from the top, download MIDI, links to the teaching apps

"Hear this step" loops four bars of the song as it stands. "Play song" plays all five sections.
Sound is synthesized in the browser with the Web Audio API, so nothing has to load.

== Shortcode ==

[cdm_horror_composer] or [horror_composer]
Options: title="no" hides the app's own title (use it on project pages).

== Files ==

- cdm-horror-composer.php: shortcode, scripts, template
- horror-composer-core.js: music theory, song building and MIDI export (no DOM; tested in Node)
- horror-composer.js: the app and its audio engine, mounted in a shadow root
- horror-composer-theme.js: the design layer and the bridge that copies the site's .cdm-app skin
- preview.html: a standalone preview for development. Leave it out of the uploaded zip.

== Learn-more links ==

The links to Scales and Modes, Music Reading 101, Fretboard Trainer, CAGED Chords and the Music Theory courses
live in LEARN at the top of horror-composer-core.js. Check the project slugs before release.
