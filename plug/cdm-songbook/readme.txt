=== Songbook (Castle Danger Music) ===
Contributors: castledanger
Requires at least: 5.8
Requires PHP: 7.2
Stable tag: 1.3.2
License: GPLv2 or later

Public-domain guitar pieces on the staff with chords, two-voice notation, optional tab and metronome playback.

== Description ==

Add the app to a page with [cdm_songbook]. Options:

* title="no" hides the app's own title and intro (use on project pages).
* level="1|2|3" presets the Level filter. style="classical|folk|holiday|kids" presets the Style filter.
* song="ode-to-joy" picks the first song shown (use the song's slug).

Songs are stored in the database table {prefix}cdm_songbook_songs. Manage them from Songbook in the admin menu:

* Library: edit, hide or delete songs, with a live preview.
* Add from sources: browse the Mutopia Project's classical guitar catalog (filter by composer, period, license) or The Session's folk tunes (popular, by type or by name), and import a piece. Pieces already in the library are marked.
* Paste ABC: convert any single-line ABC tune.
* Add song by hand: write note codes directly.

Note codes: Pitch/Length, e.g. E4/q. Pitch is the written guitar pitch (an octave above the sound). Lengths w h q e s, "." dotted, "3" triplet (E4/e3), "~" tied to the next note, r for a rest, x for a hidden rest, "|" between bars. Chords join pitches with "+" (E3+B3+G4/q). A lone "&" starts a second voice (the bass, stems down) with the same bar lines.

Deleting the plugin leaves the songs table in place.

== Changelog ==

= 1.3.2 =
* Fixed the staff jumping back and forth between two layouts on some songs (the sheet's width was measured including its slight tilt).

= 1.3.1 =
* The How to use panel moved to the project page.

= 1.3.0 =
* Triplet notation (e3, q3, s3, h3) with the 3 and brackets on the staff.
* MIDI and ABC imports write triplets as triplets.

= 1.2.0 =
* Chords and two-voice notation (melody stems up, bass stems down), with chord tab, fingering and playback.
* Mutopia, ABC and MIDI imports keep every voice.
* The microphone listening mode was removed.

= 1.1.0 =
* Mutopia Project classical guitar catalog with MIDI import.
* Browsable, filterable source lists; Library filters for level, style, source and shown.
* How to use panel in the app.

= 1.0.0 =
* First release: 14 starter songs, database storage, admin search and import.
