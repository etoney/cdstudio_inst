<?php
/**
 * Markup for the [chord_explorer] shortcode. The app draws itself inside a shadow root.
 *
 * @var string $title "yes" or "no".
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- Chord Explorer v<?php echo esc_attr( CHORD_EXPLORER_VERSION ); ?> -->
<div class="cdm-ce" data-cdm-app="chord-explorer" data-version="<?php echo esc_attr( CHORD_EXPLORER_VERSION ); ?>" data-title="<?php echo esc_attr( $title ); ?>"><template>
<main class="ce app" id="chord-explorer">
<header class="top">
  <h1>Chord <em>Explorer</em></h1>
  <p class="lead">How chords move on guitar, from the seven chords of a key to borrowed chords and key changes. Tap any chord to hear it and see its shape.</p>
</header>

<div class="keybar" role="group" aria-labelledby="ce-keylabel">
  <div class="keyhead"><span class="label" id="ce-keylabel">Key</span><b id="ce-keyname">G major</b></div>
  <div class="keygrp"><span class="label">Open-chord keys</span><div class="keys k5" id="ce-keysOpen"></div></div>
  <div class="keygrp"><span class="label">Barre-chord keys</span><div class="keys k7" id="ce-keysBarre"></div></div>
</div>

<div class="layout">
  <nav class="rail" aria-label="Lessons"><ol id="ce-rail"></ol></nav>
  <div class="lesson">
    <div class="lessonbar">
      <button type="button" class="menubtn" id="ce-menuBtn" aria-expanded="false" aria-controls="ce-menu"><span id="ce-menuNow">Lesson 1 of 8</span><i aria-hidden="true"></i></button>
    </div>
    <ol class="menu" id="ce-menu" hidden></ol>
    <div id="ce-main" class="ce-main"></div>
    <div class="pager">
      <button type="button" class="pg prev" id="ce-prev"><small>Back</small><span></span></button>
      <button type="button" class="pg next" id="ce-next"><small>Next</small><span></span></button>
    </div>
  </div>
</div>

<div class="player" id="ce-player">
  <div class="pl-main">
    <div class="pl-box" id="ce-box" aria-hidden="true"></div>
    <div class="np">
      <div class="np-row"><span class="np-num" id="ce-npNum">I</span><span class="np-name" id="ce-npName">G</span></div>
      <div class="np-key" id="ce-npKey">Tap a chord to hear it</div>
    </div>
    <div class="pl-btns">
      <button class="stopall" id="ce-stopAll" type="button" aria-label="Stop playback"><i></i></button>
      <button class="feelbtn" id="ce-feelBtn" type="button" aria-expanded="false" aria-controls="ce-ctrl">Strum</button>
    </div>
  </div>
  <div class="ctrl" id="ce-ctrl">
    <label for="ce-pattern">Strum
      <select id="ce-pattern">
        <option value="folk">Down, down-up, up-down-up</option>
        <option value="down">Quarter-note down strums</option>
        <option value="ring">One strum, let it ring</option>
        <option value="pick">Picked (arpeggio)</option>
      </select></label>
    <label for="ce-tempo">Tempo <span class="tempo-val" id="ce-tempoVal">88 bpm</span>
      <input id="ce-tempo" type="range" min="56" max="150" step="2" value="88"></label>
  </div>
</div>
</main>
</template><noscript><p>Chord Explorer needs JavaScript to run.</p></noscript></div>
