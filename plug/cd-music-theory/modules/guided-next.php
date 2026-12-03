<?php
/**
 * Module (formerly the plugin): CD Music Theory - Next Lesson Links
 * Description: Adds a "Start the next lesson" button to the last screen of each guided Music Theory lesson.
 * Merged into CD Music Theory 3.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
add_action(
	'wp_footer',
	function () {
		$next = array(
			'1-1' => array( '1.2', 'The Musical Alphabet', '/music-theory/musical-alphabet/' ),
			'1-2' => array( '1.3', 'The Piano Keyboard', '/music-theory/piano-keyboard/' ),
			'1-3' => array( '1.4', 'Half Steps & Whole Steps', '/music-theory/half-steps-whole-steps/' ),
			'1-4' => array( '1.5', 'Octaves & Note Names', '/music-theory/octaves-note-names/' ),
			'1-5' => array( '1.6', 'Notes on the Guitar', '/music-theory/notes-on-the-guitar/' ),
			'1-6' => array( '1.7', 'Sharps, Flats & Enharmonics', '/music-theory/sharps-flats-enharmonics/' ),
			'1-7' => array( '1.8', 'Reading the Staff', '/music-theory/reading-the-staff/' ),
			'1-8' => array( '1.9', 'Beat & Tempo', '/music-theory/beat-and-tempo/' ),
			'1-9' => array( '1.10', 'Note Values & Measures', '/music-theory/note-values-measures/' ),
			'1-10' => array( '2.1', 'Intervals: Counting the Distance', '/music-theory/intervals/' ),
			'2-1' => array( '2.2', 'Interval Quality', '/music-theory/interval-quality/' ),
			'2-2' => array( '2.3', 'The Major Scale', '/music-theory/major-scale/' ),
			'2-3' => array( '2.4', 'Major Keys & Key Signatures', '/music-theory/keys-key-signatures/' ),
			'2-4' => array( '2.5', 'The Circle of Fifths', '/music-theory/circle-of-fifths/' ),
			'2-5' => array( '2.6', 'Minor Scales', '/music-theory/minor-scales/' ),
			'2-6' => array( '2.7', 'Relative & Parallel Keys', '/music-theory/relative-parallel-keys/' ),
			'2-7' => array( '2.8', 'Pentatonic & Blues Scales', '/music-theory/pentatonic-blues-scales/' ),
			'2-8' => array( '2.9', 'Scales on the Guitar & Practice', '/music-theory/scales-on-the-guitar/' ),
			'2-9' => array( '3.1', 'Triads: Building Chords', '/music-theory/triads/' ),
			'3-1' => array( '3.2', 'Diminished & Augmented', '/music-theory/diminished-augmented/' ),
			'3-2' => array( '3.3', 'Inversions & Voice Leading', '/music-theory/inversions-voice-leading/' ),
			'3-3' => array( '3.4', 'Chord Shapes on the Guitar', '/music-theory/guitar-chord-shapes/' ),
			'3-4' => array( '3.5', 'Seventh Chords', '/music-theory/seventh-chords/' ),
			'3-5' => array( '3.6', 'Diatonic Harmony', '/music-theory/diatonic-harmony/' ),
			'3-6' => array( '3.7', 'Progressions & Cadences', '/music-theory/progressions-cadences/' ),
			'3-7' => array( '3.8', 'Color Chords & Extensions', '/music-theory/color-chords-extensions/' ),
			'3-8' => array( '3.9', 'Harmony in Practice', '/music-theory/harmony-in-practice/' ),
			'3-9' => array( '4.1', 'Secondary Dominants', '/music-theory/secondary-dominants/' ),
			'4-1' => array( '4.2', 'Harmony in Minor Keys', '/music-theory/minor-key-harmony/' ),
			'4-2' => array( '4.3', 'Borrowed Chords', '/music-theory/borrowed-chords/' ),
			'4-3' => array( '4.4', 'The Modes', '/music-theory/the-modes/' ),
			'4-4' => array( '4.5', 'Modes in Practice', '/music-theory/modes-in-practice/' ),
			'4-5' => array( '4.6', 'Modulation: Changing Key', '/music-theory/modulation/' ),
			'4-6' => array( '4.7', 'Chord Substitutions', '/music-theory/chord-substitutions/' ),
			'4-7' => array( '4.8', 'Advanced Harmony in Practice', '/music-theory/advanced-harmony-in-practice/' ),
			'4-8' => array( '5.1', 'Time Signatures & Meter', '/music-theory/time-signatures-meter/' ),
			'5-1' => array( '5.2', 'Dots, Ties & Sixteenths', '/music-theory/dots-ties-sixteenths/' ),
			'5-2' => array( '5.3', 'Syncopation', '/music-theory/syncopation/' ),
			'5-3' => array( '5.4', 'Triplets & Swing', '/music-theory/triplets-swing/' ),
			'5-4' => array( '5.5', 'Melody: Shape & Motion', '/music-theory/melody-shape-motion/' ),
			'5-5' => array( '5.6', 'Motifs & Phrases', '/music-theory/motifs-phrases/' ),
			'5-6' => array( '5.7', 'Song Form', '/music-theory/song-form/' ),
			'5-7' => array( '5.8', 'Rhythm, Melody & Form in Practice', '/music-theory/rhythm-melody-form-in-practice/' ),
			'5-8' => array( '6.1', 'Mapping the Fretboard', '/music-theory/mapping-the-fretboard/' ),
			'6-1' => array( '6.2', 'Intervals as Shapes', '/music-theory/intervals-as-shapes/' ),
			'6-2' => array( '6.3', 'Triads on String Sets', '/music-theory/triads-on-string-sets/' ),
			'6-3' => array( '6.4', 'The CAGED System', '/music-theory/caged-system/' ),
			'6-4' => array( '6.5', 'The Five Pentatonic Positions', '/music-theory/pentatonic-positions/' ),
			'6-5' => array( '6.6', 'The Major Scale Across the Neck', '/music-theory/major-scale-across-the-neck/' ),
			'6-6' => array( '6.7', 'Arpeggios', '/music-theory/arpeggios/' ),
			'6-7' => array( '6.8', 'Fretboard Mastery in Practice', '/music-theory/fretboard-mastery-in-practice/' ),
		);
		foreach ( $next as $k => $v ) {
			$next[ $k ][2] = home_url( $v[2] );
		}
		?>
<script>
(function(){
var NEXT=<?php echo wp_json_encode( $next ); ?>;
function wire(H){var id=H.getAttribute("data-course"),n=NEXT[id];if(!n)return;var R=H.shadowRoot;if(!R)return false;
 function add(){var back=R.querySelector('.g-w a.cd-button.big[href="/music-theory/"]');if(!back||R.querySelector(".g-nextlesson"))return;
  var a=document.createElement("a");a.className="cd-button big g-nextlesson";a.href=n[2];a.textContent="Start Lesson "+n[0]+": "+n[1]+" →";
  back.parentNode.insertBefore(a,back);back.className="cd-button";back.textContent="← Back to Music Theory"}
 new MutationObserver(add).observe(R,{childList:true,subtree:true});add();return true}
var tries=0;(function poll(){var hs=document.querySelectorAll(".cdm-course"),left=0;[].forEach.call(hs,function(H){if(H._cdNext)return;if(wire(H)===false)left++;else H._cdNext=1});if(left&&tries++<40)setTimeout(poll,250)})();
})();
</script>
		<?php
	},
	99
);
