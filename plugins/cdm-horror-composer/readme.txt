=== Castle Danger Horror Composer ===
Stable tag: 0.3.21
Stage: Pre-release

A guided horror song composer for Castle Danger Studio.

== How it works ==

Eleven steps, each with a short lesson, recommended choices and a "Why it works" panel:

1. Mood (creeping dread, stalking suspense, full terror, gothic tragedy, madness)
2. Key: three recommended keys per mood, or any home note and scale, with a keyboard diagram
3. Tempo
4. Harmony: seven horror progressions, shown as chord names in your key
5. Bass: pedal point, heartbeat, driving eighths, octave stomp, follow the chords, chromatic creep
6. Drums
7. Pedal points (high tonic, tritone, half-step cluster) and the chord sound
8. Motif
9. Sections: add Intro, Theme, Build, Climax, Bridge, False calm or Outro sections (2, 4 or 8 bars), copy, move
   and remove them. Adding or picking a section asks whether to change key (recommended changes per section type)
   and how to get there: direct jump, dominant setup (V7 of the new key), pivot chord, chromatic slide, or stinger
   and silence. The song is capped at 128 bars, the most the Studio holds.
10. Arrange: switch each part on or off per section; move, copy and remove sections here too
11. Your song: summary, play from the top, download MIDI, links to the teaching apps

"Hear this step" loops four bars of the song as it stands. "Play song" plays the whole song. On the Sections step, "Hear this step" plays the two bars before the
picked section and four bars of it, so you hear the key change.
"Play my choices" (on by default, remembered) starts that loop as soon as a choice is picked.
Sound is synthesized in the browser with the Web Audio API, so nothing has to load.
On the Studio page (studio.js 1.8.3+, CDStudio.voices) previews play on the Studio's own players instead,
with the same players and presets that Send to Studio uses. The hook is in studio-hook/voices-hook.js.

== Castle Danger Studio ==

On the Studio's page (the project post with the slug castle-danger-studio) the composer floats over the Studio:
it opens by itself whenever the Studio opens (there's a checkbox to turn that off), except on the reload after Send to Studio, and a "☠ Composer" button in the Studio's header (beside Full screen) reopens it. "Back to Studio" sits top left, away from the Studio's Exit button, next to "All apps".
On its own page, "Send to Studio" opens the Studio with the song.

"Send to Studio" turns each part into a Studio track played by the Studio's players:
- Motif -> Melody lane (Lullaby: Cursed Music Box or Broken Nursery; Shriek for the stalker and tritone motifs)
- Harmony -> Harmony lane (Shriek: Bleeding Strings or Stalker Tremolo; Lullaby: Hand-Me-Down Organ)
- Bass -> Bass lane (Shriek: Bleeding Strings for held bass, Haunted Quartet pizzicato for rhythmic bass)
- Drums -> Pulse lane (Ossuary, its real rows: Heartbeat, Clock tick, Deep drum, Funeral bell, Marching snare...)
- Pedal point -> Texture lane (Limbo: Frozen Chapel, Ghosts in the Walls or Bowed Graves)
The chords, key, tempo and 28 bars go with it, and the lessons appear under the Studio's theory notes.

It writes the Studio's own saved song (localStorage "cdstudio.project") and reloads the Studio. If the Studio already
holds a song, the composer asks first and keeps a copy in "cdstudio.project.before-composer".
The player settings are copied from studio.js 1.8.0 (STUDIO_PLAYERS in the core file): update them if those presets change.

Stage: CDM_HORROR_COMPOSER_STAGE in the PHP file. development = admins only (the overlay and the shortcode stay hidden from everyone else), prerelease = logged-in members, released = everyone. Filter: cdm_horror_composer_stage.

With the Studio's openProject hook (studio.js 1.8.1 and later) the song opens without a reload; without it the composer falls back to the reload.

Filters: cdm_horror_composer_overlay (bool, show the overlay on this page), cdm_horror_composer_studio_url, cdm_horror_composer_apps_url (default /interactive-applications/).

== Shortcode ==

[cdm_horror_composer] or [horror_composer]
Options: title="no" hides the app's own title (use it on project pages).

== Files ==

- cdm-horror-composer.php: shortcode, scripts, template
- horror-composer-core.js: music theory, song building and MIDI export (no DOM; tested in Node)
- horror-composer.js: the app and its audio engine, mounted in a shadow root
- horror-composer-theme.js: the design layer and the bridge that copies the site's .cdm-app skin
- preview.html, preview-overlay.html: standalone previews for development (the second fakes the Studio page). Leave them out of the uploaded zip.

== Learn-more links ==

The links to Scales and Modes, Music Reading 101, Fretboard Trainer, CAGED Chords and the Music Theory courses
live in LEARN at the top of horror-composer-core.js. Check the project slugs before release.
