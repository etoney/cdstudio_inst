=== Chord Explorer ===
Contributors: (your WordPress.org username)
Tags: music, guitar, chords, progressions, theory
Requires at least: 5.8
Tested up to: 6.8
Requires PHP: 7.4
Stable tag: 3.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An interactive chord progression course for guitar: chord shapes, strummed playback, diatonic chords, common progressions, minor keys, borrowed chords, secondary dominants and key changes in any key, then build your own.

== Description ==
Pick a key and work through the lessons one at a time. Every chord shows its guitar shape and can be tapped to hear it strummed, every progression can be played with a choice of strum patterns, and the player docked at the bottom of the screen shows the current chord box. Finish by building and copying your own progression.

The app uses the Castle Danger app design and draws itself inside a shadow root, so your theme's styles cannot break it. Theme CSS rules that start with .cdm-app are copied into it. Fonts (Anton, Black Ops One, Courier Prime, Oswald) load from Google Fonts. Sound is generated in the browser.

== Usage ==
[chord_explorer]
Add title="no" to hide the app's heading under a page title bar.

== Changelog ==
= 3.0.0 =
* Redesigned for guitar: chord box diagrams (open chords where they exist, barre and slash-chord shapes for the rest) on every chord.
* Plucked-string guitar sound with four strum patterns: down/down-up, quarter-note strums, let ring, and picked.
* Phone-first layout: one lesson at a time with a lesson menu and Back/Next buttons; a lesson rail on wide screens.
* Key picker puts the open-chord keys (E, A, D, G, C) first; default key is G.
* The player is docked to the bottom of the screen with the current chord box.
= 2.0.0 =
* Restyled to match the other Castle Danger apps and drawn inside a shadow root.
* Chord-quality cards are paper; chord chips keep their function colours; the lesson rail is a dark panel.
* Phone layout uses container queries.
* New title="no" attribute. The fullwidth attribute is no longer used.
= 1.0.0 =
* First release.
