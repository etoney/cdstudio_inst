<?php
/**
 * Module (formerly the plugin): CD Music Theory - Guided Lessons
 * Description: Beginner, step-by-step versions of Castle Danger Music Company's Music Theory lessons (explain, listen, your turn, quick check, recap, test, real music). Needs the CD Music Theory plugin. Shortcode: [cd_theory_guided lesson="1-1" title="no"].
 * Merged into CD Music Theory 3.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CDTG_VERSION', '0.7.0' );

/** [cd_theory_guided lesson="1-1" title="no"] */
add_shortcode(
	'cd_theory_guided',
	function ( $atts ) {
		if ( ! function_exists( 'cdtp_render_course' ) ) {
			return '';
		}
		$a    = shortcode_atts( array( 'lesson' => '1-1', 'title' => 'yes' ), $atts );
		$id   = preg_replace( '/[^0-9\-]/', '', $a['lesson'] );
		$dir  = plugin_dir_path( __FILE__ ) . 'lessons/';
		$file = $dir . $id . '.html';
		if ( ! file_exists( $file ) ) {
			return '';
		}
		$title = ( 'no' === strtolower( $a['title'] ) ) ? 'no' : 'yes';
		return cdtp_render_course( $file, array( 'guided.js' => $dir . 'guided.js' ), $id, $title );
	}
);
