<?php
/**
 * Module (formerly the plugin): Castle Danger Studio: Abyss
 * Description: Abyss, built for Castle Danger Studio. Opens inside the studio's editor, plays and records into the piano roll, and renders its parts with its own engine and effects. Needs Castle Danger Studio Bridge.
 * Merged into Castle Danger Studio 2.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDS_ABYSS_VERSION', '2.5.1' );
require_once __DIR__ . '/community.php';

function cds_abyss_url( $rel ) {
	$p = __DIR__ . '/' . $rel;
	return add_query_arg( 'ver', CDS_ABYSS_VERSION . '.' . ( file_exists( $p ) ? filemtime( $p ) : 0 ), plugins_url( $rel, __FILE__ ) );
}

add_filter( 'cdstudio_instruments', function ( $list ) {
	foreach ( $list as $k => $i ) { if ( isset( $i['id'] ) && 'abyss' === $i['id'] ) { unset( $list[ $k ] ); } }
	$list   = array_values( $list );
	$list[] = array(
		'id'          => 'abyss',
		'name'        => 'Abyss',
		'kind'        => 'synth',
		'weight'      => 2,
		'tagline'     => 'Create and Share',
		'description' => 'Create sounds for every player: a full wavetable synth with two morphing oscillators, a multimode filter, envelopes, LFOs, the mod matrix and the effects rack. Share a patch and pick its category; approved patches join that player\'s library for everyone (bass, leads, pads and drones go to Limbo, strings and brass to Shriek, choirs to Requiem, percussion to Ossuary, FX to Graveyard).',
		'bestFor'     => array( 'Bass lines', 'Leads', 'Plucks', 'Evolving pads' ),
		'learn'       => 'Start from a factory patch, reshape it, then press Share. Pick a category and your patch appears in that player under My sounds.',
		'html_file'   => __DIR__ . '/assets/template.html',
		'base'        => plugin_dir_url( __FILE__ ),
		'host'        => '.cdm-abyss',
		'styles'      => array( 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap' ),
		/* The design layer is shared with Heresy and Exhume when Heresy is active (one download for all three); otherwise Abyss's own full copy. */
		'scripts'     => function_exists( 'cds_heresy_url' ) ? array(
			array( 'src' => cds_abyss_url( 'assets/abyss.js' ) ),
			array( 'src' => cds_heresy_url( 'assets/heresy-theme.js' ) ),
			array( 'src' => cds_abyss_url( 'assets/abyss-theme.js' ) ),
		) : array(
			array( 'src' => cds_abyss_url( 'assets/abyss.js' ) ),
			array( 'src' => cds_abyss_url( 'assets/abyss-theme-full.js' ) ),
		),
	);
	return $list;
} );
