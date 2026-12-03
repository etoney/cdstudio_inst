<?php
/**
 * Module (formerly the plugin): Castle Danger Studio: Exhume
 * Description: Exhume, a granular synthesizer built for Castle Danger Studio. Slices built-in recordings into grains and rebuilds them as clouds, drones, stutters and textures. Opens inside the studio's editor, plays and records into the piano roll, and renders its parts with its own engine and effects. Needs Castle Danger Studio Bridge.
 * Merged into Castle Danger Studio 2.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDS_EXHUME_VERSION', '1.3.0' );
require_once __DIR__ . '/community.php';

function cds_exhume_url( $rel ) {
	$p = __DIR__ . '/' . $rel;
	return add_query_arg( 'ver', CDS_EXHUME_VERSION . '.' . ( file_exists( $p ) ? filemtime( $p ) : 0 ), plugins_url( $rel, __FILE__ ) );
}

add_filter( 'cdstudio_instruments', function ( $list ) {
	foreach ( $list as $k => $i ) { if ( isset( $i['id'] ) && 'exhume' === $i['id'] ) { unset( $list[ $k ] ); } }
	$list   = array_values( $list );
	$list[] = array(
		'id'          => 'exhume',
		'name'        => 'Exhume',
		'kind'        => 'synth',
		'weight'      => 2,
		'tagline'     => 'Create and Share',
		'description' => 'Create sounds for every player: a granular synth that digs up fragments of choirs, strings, bells, breath, noise and percussion and rebuilds them as clouds, frozen drones, stutters and swarms. Position, scan and freeze, grain size, density and spray, reverse grains, pitch scatter, filter, two LFOs and an effects rack. Share a sound and pick its category; approved sounds join that player\'s library for everyone.',
		'bestFor'     => array( 'Frozen drones', 'Ghostly textures', 'Glitch and stutter', 'Choir clouds' ),
		'learn'       => 'Granular synthesis chops a recording into tiny grains and plays thousands of them at once. Drag the playhead across the waveform, freeze it, then widen the spray: the sound turns from an instrument into a haunting. Press Share, pick a category, and your sound appears in that player under My sounds.',
		'html_file'   => __DIR__ . '/assets/template.html',
		'base'        => plugin_dir_url( __FILE__ ),
		'host'        => '.cdm-exhume',
		'styles'      => array( 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap' ),
		/* The design layer is shared with Heresy when it is active (one download for both); otherwise Exhume's own copy. */
		'scripts'     => function_exists( 'cds_heresy_url' ) ? array(
			array( 'src' => cds_exhume_url( 'assets/exhume.js' ) ),
			array( 'src' => cds_heresy_url( 'assets/heresy-theme.js' ) ),
			array( 'src' => cds_exhume_url( 'assets/exhume-theme.js' ) ),
		) : array(
			array( 'src' => cds_exhume_url( 'assets/exhume.js' ) ),
			array( 'src' => cds_exhume_url( 'assets/exhume-theme-full.js' ) ),
		),
	);
	return $list;
} );
