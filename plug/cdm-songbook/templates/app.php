<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }
/** @var string $heading */
?>
<main class="app">
  <h1 class="app-title"><?php echo esc_html( $heading ); ?></h1>
  <p class="lead">Public-domain guitar pieces, from first songs to classical repertoire. Read the music, see the tab and hear every part with the metronome.</p>

  <details class="panel settings" id="settings">
    <summary class="ttl">Settings</summary>
    <div class="toggles">
      <button id="optTab" aria-pressed="false">Tab</button>
      <button id="optNames" aria-pressed="false">Note names</button>
      <button id="optClick" aria-pressed="true">Metronome click</button>
      <button id="optCount" aria-pressed="true">Count-in bar</button>
    </div>
    <p class="hint">Tab and Note names show every note of a chord. Turn off the click to hear just the guitar.</p>
  </details>

  <h2>Pick a song</h2>
  <div class="ctl picker">
    <label>Level<select id="selLevel"></select></label>
    <label>Style<select id="selCat"></select></label>
    <label class="wide">Song<select id="selSong"></select></label>
  </div>
  <div class="row between">
    <span class="label" id="count"></span>
    <div class="row"><button id="prevSong">Previous</button><button id="nextSong">Next</button></div>
  </div>

  <h2 id="songTitle">—</h2>
  <p class="hint meta" id="songMeta"></p>
  <p class="hint" id="songNote"></p>

  <div class="row transport">
    <button class="play" id="playBtn">Play</button>
    <button id="rewBtn">Back to start</button>
    <button id="hearBtn">Hear it</button>
  </div>

  <div class="sheet" id="staffbox"><i class="ring"></i><svg id="score" role="img" aria-label="Music notation"></svg></div>

  <div class="answer">
    <div class="status" id="status" aria-live="polite"></div>
    <div class="target" id="target"></div>
    <div class="fb" id="fb" aria-live="polite"></div>
  </div>

  <div class="panels one">
    <section class="panel">
      <h3 class="ttl">Tempo</h3>
      <div class="bigrow"><span class="big" id="bpmv">80</span><div class="beats" id="beats" aria-hidden="true"></div></div>
      <div class="ctl"><label>Beats per minute<input type="range" id="bpm" min="30" max="200" value="80"></label></div>
      <p class="hint" id="unitHint"></p>
    </section>

  </div>
  <p class="hint">Tap any note to start from there. Guitar music is written an octave above how it sounds; playback uses the real guitar pitch.</p>
</main>
