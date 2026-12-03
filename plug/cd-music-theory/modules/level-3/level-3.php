<?php
/**
 * Module (formerly the plugin): CD Music Theory — Level 3
 * Description: Castle Danger Music Company music-theory courses, Level 3 (Chords & Harmony). Requires the CD Music Theory plugin 2.0+ (shared course runtime). Shortcodes: [cd_theory_course_3 course="..."] and [cd_music_theory_3].
 * Merged into CD Music Theory 3.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function cdtp3_courses() {
	return array(
		'3-1' => array( 'num' => '3.1', 'title' => 'Triads', 'url' => '/music-theory/triads/', 'blurb' => 'Stack thirds to build major, minor, diminished and augmented chords on any root, and hear the difference.' ),
		'3-2' => array( 'num' => '3.2', 'title' => 'Inversions & Voice Leading', 'url' => '/music-theory/inversions-voice-leading/', 'blurb' => 'Root position and inversions, slash chords, triads up the neck, and moving chords smoothly.' ),
		'3-3' => array( 'num' => '3.3', 'title' => 'Seventh Chords', 'url' => '/music-theory/seventh-chords/', 'blurb' => 'The five main seventh chords, the dominant 7th and its tritone, and how sevenths resolve.' ),
		'3-4' => array( 'num' => '3.4', 'title' => 'Diatonic Harmony', 'url' => '/music-theory/diatonic-harmony/', 'blurb' => 'The chords that live in a key, Roman numerals, and tonic, predominant and dominant.' ),
		'3-5' => array( 'num' => '3.5', 'title' => 'Progressions & Cadences', 'url' => '/music-theory/progressions-cadences/', 'blurb' => 'How chords move: classic progressions, the four cadences, and reading a song in numerals.' ),
		'3-6' => array( 'num' => '3.6', 'title' => 'Color Chords & Extensions', 'url' => '/music-theory/color-chords-extensions/', 'blurb' => 'Sus, add, sixth and ninth chords up to 13ths and altered dominants, and how to read any chord symbol.' ),
		'3-7' => array( 'num' => '3.7', 'title' => 'Harmony in Practice', 'url' => '/music-theory/harmony-in-practice/', 'blurb' => 'Hear chords and progressions, harmonize a melody, and reharmonize a tune: the Level 3 capstone.' )
	);
}

/** [cd_theory_course_3 course="3-1" title="no"] - rendered by the CD Music Theory plugin's course runtime. */
add_shortcode(
	'cd_theory_course_3',
	function ( $atts ) {
		$a  = shortcode_atts( array( 'course' => '', 'title' => 'yes' ), $atts );
		$id = preg_replace( '/[^0-9\-]/', '', $a['course'] );
		$file = plugin_dir_path( __FILE__ ) . 'courses/' . $id . '.html';
		if ( ! $id || ! file_exists( $file ) || ! function_exists( 'cdtp_render_course' ) ) {
			return '';
		}
		$l1 = WP_PLUGIN_DIR . '/cd-music-theory/courses/';
		$libs = array(
			'cd-course.js' => $l1 . 'cd-course.js',
			'cd-level.js'  => plugin_dir_path( __FILE__ ) . 'courses/cd-level.js',
		);
		$title = ( 'no' === strtolower( $a['title'] ) ) ? 'no' : 'yes';
		return cdtp_render_course( $file, $libs, $id, $title );
	}
);

add_shortcode(
	'cd_music_theory_3',
	function () {
		$out = '<div class="cdtp-hub" style="display:grid;gap:16px;margin-top:16px">';
		foreach ( cdtp3_courses() as $c ) {
			$out .= '<a href="' . esc_url( home_url( $c['url'] ) ) . '" style="display:block;background:#0b0a09;border:1px solid #3a3731;border-left:8px solid #c1121f;padding:18px 20px;color:#e9e2d0;text-decoration:none">'
				. '<span style="font:12px/1.4 \'Courier Prime\',monospace;letter-spacing:1.5px;text-transform:uppercase;color:#a39c8e">Level 3 · Course ' . esc_html( $c['num'] ) . '</span><br>'
				. '<span style="font:28px/1.2 Anton,Impact,sans-serif;text-transform:uppercase">' . esc_html( $c['title'] ) . '</span><br>'
				. '<span style="font:15px/1.6 \'Courier Prime\',monospace">' . esc_html( $c['blurb'] ) . '</span></a>';
		}
		return $out . '</div>';
	}
);

/**
 * Link earlier courses' "Lesson 3.1 · coming soon" buttons to this level's pages
 * (the shared runtime only links the levels it knows about).
 */
add_action(
	'wp_footer',
	function () {
		$map = array();
		foreach ( cdtp3_courses() as $c ) {
			$map[ $c['num'] ] = home_url( $c['url'] );
		}
		echo '<script>(function(){var M=' . wp_json_encode( $map ) . ',n=0;function go(){var done=true;[].forEach.call(document.querySelectorAll(".cdm-course"),function(H){var R=H.shadowRoot;if(!R){done=false;return}[].forEach.call(R.querySelectorAll("button[disabled]"),function(b){var m=/(?:Course|Lesson) (\d+\.\d+)/.exec(b.textContent);if(!m||!M[m[1]])return;var a=document.createElement("a");a.className="cd-button big is-on";a.href=M[m[1]];a.textContent="Start Lesson "+m[1]+" →";b.parentNode.replaceChild(a,b)})});if(!done&&++n<40)setTimeout(go,250)}if(document.querySelector(".cdm-course"))go()})();</script>';
	}
);
