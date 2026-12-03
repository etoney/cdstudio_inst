<?php
/**
 * Module (formerly the plugin): CD Music Theory — Level 2
 * Description: Castle Danger Music Company's Music Theory course, Level 2 lessons (Intervals, Scales & Keys). Requires the CD Music Theory plugin 2.0+ (shared lesson runtime). Shortcodes: [cd_theory_course_2 course="..."] and [cd_music_theory_2].
 * Merged into CD Music Theory 3.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function cdtp2_courses() {
	return array(
		'2-1' => array( 'num' => '2.1', 'title' => 'Intervals', 'url' => '/music-theory/intervals/', 'blurb' => 'Measure the distance between two notes, name it, and hear it.' ),
		'2-2' => array( 'num' => '2.2', 'title' => 'The Major Scale', 'url' => '/music-theory/major-scale/', 'blurb' => 'The W-W-H-W-W-W-H formula, scale degrees, and building a major scale on any note.' ),
		'2-3' => array( 'num' => '2.3', 'title' => 'Minor Scales', 'url' => '/music-theory/minor-scales/', 'blurb' => 'Natural, harmonic and melodic minor, and the relative minor of every major key.' ),
		'2-4' => array( 'num' => '2.4', 'title' => 'Keys & Key Signatures', 'url' => '/music-theory/keys-key-signatures/', 'blurb' => 'Read any key signature, know the order of sharps and flats, and find a song\'s key.' ),
		'2-5' => array( 'num' => '2.5', 'title' => 'The Circle of Fifths', 'url' => '/music-theory/circle-of-fifths/', 'blurb' => 'The map of all 24 keys: fifths, fourths, relative minors and close neighbors.' ),
		'2-6' => array( 'num' => '2.6', 'title' => 'Pentatonic & Blues Scales', 'url' => '/music-theory/pentatonic-blues-scales/', 'blurb' => 'Five-note scales, the blue note, box one on guitar, and the 12-bar blues.' ),
		'2-7' => array( 'num' => '2.7', 'title' => 'Scale Technique', 'url' => '/music-theory/scale-technique/', 'blurb' => 'Fingering, position playing, sequences and a tempo-ladder practice routine.' ),
	);
}

/** [cd_theory_course_2 course="2-1" title="no"] - rendered by the CD Music Theory plugin's lesson runtime. */
add_shortcode(
	'cd_theory_course_2',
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
	'cd_music_theory_2',
	function () {
		$out = '<div class="cdtp-hub" style="display:grid;gap:16px;margin-top:16px">';
		foreach ( cdtp2_courses() as $c ) {
			$out .= '<a href="' . esc_url( home_url( $c['url'] ) ) . '" style="display:block;background:#0b0a09;border:1px solid #3a3731;border-left:8px solid #c1121f;padding:18px 20px;color:#e9e2d0;text-decoration:none">'
				. '<span style="font:12px/1.4 \'Courier Prime\',monospace;letter-spacing:1.5px;text-transform:uppercase;color:#a39c8e">Level 2 · Lesson ' . esc_html( $c['num'] ) . '</span><br>'
				. '<span style="font:28px/1.2 Anton,Impact,sans-serif;text-transform:uppercase">' . esc_html( $c['title'] ) . '</span><br>'
				. '<span style="font:15px/1.6 \'Courier Prime\',monospace">' . esc_html( $c['blurb'] ) . '</span></a>';
		}
		return $out . '</div>';
	}
);
