<?php
/**
 * Module (formerly the plugin): Castle Danger Studio: Glitch
 * Description: Adds a Glitch track to Castle Danger Studio: tape stops, tape starts, stutters, reverse, chopper, crush bursts, scramble, dropouts and warped tape, cut into the whole mix at the bars you choose. Works in playback and in WAV, MP3 and video exports.
 * Merged into Castle Danger Studio 2.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDS_GLITCH_VERSION', '1.0.1' );

/* Tell Castle Danger Studio about the Glitch Rig. Its code loads only when a project uses a Glitch track. */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! wp_script_is( 'cdm-studio', 'registered' ) ) { return; }
	$f   = __DIR__ . '/assets/glitch.js';
	$src = add_query_arg( 'ver', CDS_GLITCH_VERSION . '.' . ( file_exists( $f ) ? filemtime( $f ) : 0 ), plugins_url( 'assets/glitch.js', __FILE__ ) );
	$m   = array(
		'id'          => 'glitch',
		'name'        => 'Glitch Rig',
		'kind'        => 'glitch',
		'weight'      => 1,
		'tagline'     => 'Tape stops, stutters & mangling',
		'description' => 'Breaks into the whole mix at the moments you choose: tape stops and starts, stutters, reverse, chopper, crush bursts, scramble, dropouts and warped tape.',
		'bestFor'     => array( 'Jump scares', 'Endings', 'Transitions', 'Broken-machine moments' ),
		'learn'       => 'A glitch works best as a surprise: put one where the listener expects the music to keep going, like the last beat before a new section.',
		'src'         => $src,
	);
	wp_add_inline_script( 'cdm-studio', 'window.CDStudioModules=(window.CDStudioModules||[]).concat(' . wp_json_encode( array( $m ) ) . ');', 'before' );
}, 30 );
