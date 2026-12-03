<?php
/**
 * Plugin Name: CDM Theory Links (Castle Danger Music)
 * Description: Keeps the Music Theory course's lesson links pointing at the right pages (built from the "Lesson X.Y" label on each lesson page), and sends old lesson addresses to their new pages.
 * Version: 1.0.0
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* Lesson number => URL, from the published child pages of /music-theory/. */
function cdmtl_map() {
	$map = get_transient( 'cdmtl_map' );
	if ( is_array( $map ) ) { return $map; }
	$map = array();
	$hub = get_page_by_path( 'music-theory' );
	if ( $hub ) {
		$kids = get_pages( array( 'parent' => $hub->ID, 'post_status' => 'publish', 'number' => 300 ) );
		foreach ( $kids as $k ) {
			if ( preg_match( '/Lesson (\d+)\.(\d+)/', $k->post_content, $m ) ) {
				$map[ $m[1] . '.' . $m[2] ] = get_permalink( $k );
			}
		}
		uksort( $map, function ( $a, $b ) { return version_compare( $a, $b ); } );
	}
	set_transient( 'cdmtl_map', $map, 12 * HOUR_IN_SECONDS );
	return $map;
}
add_action( 'save_post_page', function () { delete_transient( 'cdmtl_map' ); } );

/* Replace the course's built-in link list with the current one. */
add_filter( 'the_content', function ( $content ) {
	if ( false === strpos( $content, 'data-cdm-app="theory-course"' ) ) { return $content; }
	$map = cdmtl_map();
	if ( ! $map ) { return $content; }
	$attr = 'data-links="' . esc_attr( wp_json_encode( $map ) ) . '"';
	return preg_replace( '/(data-cdm-app="theory-course"[^>]*?)data-links="[^"]*"/', '$1' . $attr, $content );
}, 99 );

/* Old lesson addresses from the first version of the course. */
add_action( 'template_redirect', function () {
	if ( ! is_404() ) { return; }
	$old = array(
		'music-theory/pitch-notes-octaves'   => 'music-theory/sound-and-pitch',
		'music-theory/keyboard-fretboard-map' => 'music-theory/piano-keyboard',
		'music-theory/rhythm-basics'         => 'music-theory/beat-and-tempo',
		'music-theory/scale-technique'       => 'music-theory/scales-on-the-guitar',
	);
	$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
	if ( isset( $old[ $path ] ) ) {
		wp_safe_redirect( home_url( '/' . $old[ $path ] . '/' ), 301 );
		exit;
	}
} );
