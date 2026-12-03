<?php
/**
 * Module (formerly the plugin): Castle Danger Studio: Heresy
 * Description: Heresy, built for Castle Danger Studio. Opens inside the studio's editor, plays and records into the piano roll, and renders its parts with its own engine and effects. Includes community presets: members submit sounds from the studio, you review them under Heresy Presets in WP admin, and approved ones appear for everyone. Needs Castle Danger Studio Bridge.
 * Merged into Castle Danger Studio 2.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDS_HERESY_VERSION', '2.5.3' );

function cds_heresy_url( $rel ) {
	$p = __DIR__ . '/' . $rel;
	return add_query_arg( 'ver', CDS_HERESY_VERSION . '.' . ( file_exists( $p ) ? filemtime( $p ) : 0 ), plugins_url( $rel, __FILE__ ) );
}

require_once __DIR__ . '/community-rest.php';

/* Community presets (submit, review, approve). The old Heresy plugin had the same code;
   while it is still active it keeps handling them, so the two never clash. */
add_action( 'plugins_loaded', function () {
	if ( ! function_exists( 'cdm_heresy_param_spec' ) ) { require __DIR__ . '/community.php'; }
} );

/** The instrument's markup for the visitor opening it (their login decides whether they can submit or review). */
function cds_heresy_markup() {
	$html = (string) file_get_contents( __DIR__ . '/assets/template.html' );
	return strtr( $html, array(
		'{{BASE}}'   => esc_url( plugin_dir_url( __FILE__ ) ),
		'{{REST}}'   => esc_url( rest_url( 'heresy/v1/' ) ),
		'{{REVIEW}}' => current_user_can( 'edit_posts' ) ? wp_create_nonce( 'wp_rest' ) : '',
		'{{NONCE}}'  => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
		'{{USER}}'   => is_user_logged_in() ? esc_attr( wp_get_current_user()->display_name ) : '',
	) );
}

add_filter( 'cdstudio_instruments', function ( $list ) {
	foreach ( $list as $k => $i ) { if ( isset( $i['id'] ) && 'heresy' === $i['id'] ) { unset( $list[ $k ] ); } }
	$list   = array_values( $list );
	$list[] = array(
		'id'          => 'heresy',
		'name'        => 'Heresy',
		'kind'        => 'synth',
		'weight'      => 3,
		'tagline'     => 'Create and Share',
		'description' => 'Create sounds for every player: a horror synth with three clashing oscillators, breath, drift and damage, plus strings, cellos, harp, piano, organ, glockenspiel, musical saw, glass harmonica, waterphone and bugle to wreck with its filter, drive and space. Share a sound and pick its category; approved sounds join that player\'s library for everyone (strings and brass go to Shriek, choirs to Requiem, bass, leads, pads and drones to Limbo, percussion to Ossuary, FX to Graveyard).',
		'bestFor'     => array( 'Strings and cellos', 'Piano and organ', 'Eerie solo instruments', 'Haunted melodies' ),
		'learn'       => 'Start from a factory sound, bend it until it haunts, then press Share. Pick a category and your sound appears in that player under My sounds.',
		'render'      => 'cds_heresy_markup',
		'host'        => '.cdm-heresy',
		'styles'      => array( 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap' ),
		'scripts'     => array(
			array( 'src' => cds_heresy_url( 'assets/heresy.js' ) ),
			array( 'src' => cds_heresy_url( 'assets/heresy-theme.js' ) ),
		),
	);
	return $list;
} );
