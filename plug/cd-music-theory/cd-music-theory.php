<?php
/**
 * Plugin Name: CD Music Theory
 * Description: The whole Castle Danger Music Theory course: Levels 1 to 3, the guided step-by-step lessons with their "Start the next lesson" buttons, the shared lesson runtime, and lesson-link upkeep. Levels and extras live in the modules folder.
 * Version: 3.0.0
 * Update URI: false
 * Author: Castle Danger Music Company
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CDTP_VERSION', '2.1.0' );

function cdtp_courses() {
	return array(
		'1-1' => array( 'num' => '1.1', 'title' => 'Pitch, Notes & Octaves', 'url' => '/music-theory/pitch-notes-octaves/', 'blurb' => 'What pitch is, the seven-letter musical alphabet, half and whole steps, and octaves.' ),
		'1-2' => array( 'num' => '1.2', 'title' => 'Reading the Staff', 'url' => '/music-theory/reading-the-staff/', 'blurb' => 'Lines and spaces, treble and bass clef, ledger lines and middle C.' ),
		'1-3' => array( 'num' => '1.3', 'title' => 'The Keyboard & Fretboard Map', 'url' => '/music-theory/keyboard-fretboard-map/', 'blurb' => 'Find every note on piano and guitar: landmarks, open strings, and the same note in many places.' ),
		'1-4' => array( 'num' => '1.4', 'title' => 'Sharps, Flats & Enharmonics', 'url' => '/music-theory/sharps-flats-enharmonics/', 'blurb' => 'Name the black keys, read accidentals on the staff, and spell one note two ways.' ),
		'1-5' => array( 'num' => '1.5', 'title' => 'Rhythm Basics', 'url' => '/music-theory/rhythm-basics/', 'blurb' => 'Beat and tempo, note and rest values, measures in 4/4, and counting eighth notes.' ),
	);
}

/** Cache-busting version: changes whenever the asset file changes. */
function cdtp_asset_ver( $file ) {
	$path = plugin_dir_path( __FILE__ ) . $file;
	return file_exists( $path ) ? CDTP_VERSION . '.' . filemtime( $path ) : CDTP_VERSION;
}

function cdtp_register_assets() {
	wp_register_style( 'cdtp-fonts', 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap', array(), null );
	wp_register_script( 'cdtp-runtime', plugins_url( 'assets/cdc-runtime.js', __FILE__ ), array(), cdtp_asset_ver( 'assets/cdc-runtime.js' ), true );
	wp_register_script( 'cdtp-theme', plugins_url( 'assets/cdc-theme.js', __FILE__ ), array( 'cdtp-runtime' ), cdtp_asset_ver( 'assets/cdc-theme.js' ), true );
}
add_action( 'wp_enqueue_scripts', 'cdtp_register_assets' );

/** Lesson number => page URL, for every lesson on the site (Level 2 adds its own). */
function cdtp_all_links() {
	$links = array();
	foreach ( cdtp_courses() as $c ) {
		$links[ $c['num'] ] = home_url( $c['url'] );
	}
	if ( function_exists( 'cdtp2_courses' ) ) {
		foreach ( cdtp2_courses() as $c ) {
			$links[ $c['num'] ] = home_url( $c['url'] );
		}
	}
	return $links;
}

/**
 * Render a lesson file as a component. The page gets the lesson markup in a <template> and its
 * scripts (shared libraries first, in the order the lesson file lists them) in a non-running
 * script block. assets/cdc-runtime.js puts the markup in a shadow root and runs the code there.
 * The look comes from assets/cdc-theme.js plus any theme CSS rules that start with ".cdm-app".
 *
 * @param string $file  Lesson HTML file.
 * @param array  $libs  Script file name => path, for the lesson's external scripts.
 * @param string $id    Lesson id, e.g. "1-1".
 * @param string $show_title "yes" or "no".
 */
function cdtp_render_course( $file, $libs, $id, $show_title ) {
	static $count = 0;
	if ( $count++ ) {
		return ''; // One lesson per page.
	}
	$html = file_get_contents( $file );
	if ( ! $html || ! preg_match( '#<body[^>]*>(.*)</body>#is', $html, $m ) ) {
		return '';
	}
	$code = array();
	$body = preg_replace_callback(
		'#<script\b([^>]*)>(.*?)</script>#is',
		function ( $s ) use ( &$code, $libs ) {
			if ( preg_match( '#\bsrc=["\']([^"\']+)["\']#i', $s[1], $src ) ) {
				$name = basename( strtok( $src[1], '?' ) );
				if ( isset( $libs[ $name ] ) && file_exists( $libs[ $name ] ) ) {
					$code[] = file_get_contents( $libs[ $name ] );
				}
			} else {
				$code[] = $s[2];
			}
			return '';
		},
		$m[1]
	);
	$body = str_replace( '<div class="stripe"></div>', '', $body );
	$js   = str_replace( '</script', '<\/script', implode( "\n;\n", $code ) );

	wp_enqueue_style( 'cdtp-fonts' );
	wp_enqueue_script( 'cdtp-runtime' );
	wp_enqueue_script( 'cdtp-theme' );

	return '<!-- CD Music Theory v' . esc_attr( CDTP_VERSION ) . ' lesson ' . esc_attr( $id ) . ' -->'
		. '<div class="cdm-course" data-cdm-app="theory-course" data-course="' . esc_attr( $id ) . '" data-title="' . esc_attr( $show_title ) . '" data-links="' . esc_attr( wp_json_encode( cdtp_all_links() ) ) . '">'
		. '<template>' . $body . '</template>'
		. '<script type="text/x-cd-course">' . $js . '</script>'
		. '<noscript>This lesson needs JavaScript to run.</noscript></div>';
}

/** [cd_theory_course course="1-1" title="no"] */
add_shortcode(
	'cd_theory_course',
	function ( $atts ) {
		$a  = shortcode_atts( array( 'course' => '1-1', 'title' => 'yes' ), $atts );
		$id = preg_replace( '/[^0-9\-]/', '', $a['course'] );
		$dir  = plugin_dir_path( __FILE__ ) . 'courses/';
		$file = $dir . $id . '.html';
		if ( ! file_exists( $file ) ) {
			return '';
		}
		$title = ( 'no' === strtolower( $a['title'] ) ) ? 'no' : 'yes';
		return cdtp_render_course( $file, array( 'cd-course.js' => $dir . 'cd-course.js' ), $id, $title );
	}
);

add_shortcode(
	'cd_music_theory',
	function () {
		$out = '<div class="cdtp-hub" style="display:grid;gap:16px">';
		foreach ( cdtp_courses() as $c ) {
			$out .= '<a href="' . esc_url( home_url( $c['url'] ) ) . '" style="display:block;background:#0b0a09;border:1px solid #3a3731;border-left:8px solid #c1121f;padding:18px 20px;color:#e9e2d0;text-decoration:none">'
				. '<span style="font:12px/1.4 \'Courier Prime\',monospace;letter-spacing:1.5px;text-transform:uppercase;color:#a39c8e">Level 1 · Lesson ' . esc_html( $c['num'] ) . '</span><br>'
				. '<span style="font:28px/1.2 Anton,Impact,sans-serif;text-transform:uppercase">' . esc_html( $c['title'] ) . '</span><br>'
				. '<span style="font:15px/1.6 \'Courier Prime\',monospace">' . esc_html( $c['blurb'] ) . '</span></a>';
		}
		return $out . '</div>';
	}
);

/* Formerly separate plugins: Guided Lessons, Next Lesson Links, Level 2, Level 3 and CDM Theory Links. */
require_once plugin_dir_path( __FILE__ ) . 'modules/guided/guided.php';
require_once plugin_dir_path( __FILE__ ) . 'modules/guided-next.php';
require_once plugin_dir_path( __FILE__ ) . 'modules/level-2/level-2.php';
require_once plugin_dir_path( __FILE__ ) . 'modules/level-3/level-3.php';
require_once plugin_dir_path( __FILE__ ) . 'modules/theory-links.php';
