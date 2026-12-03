<?php
/**
 * Module (formerly the plugin): Castle Danger Studio Bridge
 * Description: Connects Castle Danger Studio to its instrument plugins (Castle Danger Studio: Abyss, Castle Danger Studio: Heresy and future ones). Instruments join with the cdstudio_instruments filter.
 * Merged into Castle Danger Studio 2.0.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDSB_VERSION', '1.2.0' );
define( 'CDSB_FONTS', 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap' );

/** URL of a file in another plugin, cache-busted by its modification time. */
function cdsb_asset( $rel ) {
	$path = WP_PLUGIN_DIR . '/' . $rel;
	return file_exists( $path ) ? add_query_arg( 'ver', filemtime( $path ), plugins_url( $rel ) ) : '';
}

/**
 * Every instrument the studio can host. Each instrument plugin adds itself with the
 * cdstudio_instruments filter: id, name, kind (synth|perc|sfx), weight (1-3), tagline,
 * description, bestFor, learn, host (CSS selector of its root element), styles (URLs),
 * scripts (list of [src]), and one of: render (a callback returning the markup, run for
 * the visitor who opens it), html_file (a template file; {{BASE}} becomes the plugin URL
 * given in base) or shortcode.
 */
function cdsb_instruments() {
	return apply_filters( 'cdstudio_instruments', array() );
}

/** The part of the list the page needs up front (no markup, no script URLs). */
function cdsb_public_list() {
	$out = array();
	foreach ( cdsb_instruments() as $i ) {
		unset( $i['shortcode'], $i['scripts'], $i['styles'], $i['html_file'], $i['base'], $i['render'] );
		$out[] = $i;
	}
	return $out;
}

function cdsb_register_assets() {
	$f = __DIR__ . '/assets/bridge.js';
	wp_register_script( 'cdstudio-bridge', plugins_url( 'assets/bridge.js', __FILE__ ), array(), CDSB_VERSION . '.' . ( file_exists( $f ) ? filemtime( $f ) : 0 ), true );
}
add_action( 'wp_enqueue_scripts', 'cdsb_register_assets', 5 );

/** Called by Castle Danger Studio's shortcode. */
function cdsb_enqueue() {
	if ( ! wp_script_is( 'cdstudio-bridge', 'registered' ) ) { cdsb_register_assets(); }
	wp_enqueue_script( 'cdstudio-bridge' );
	static $done = false;
	if ( $done ) { return; }
	$done = true;
	wp_add_inline_script(
		'cdstudio-bridge',
		'window.CDStudioInstruments=' . wp_json_encode( cdsb_public_list() ) . ';window.CDStudioREST=' . wp_json_encode( esc_url_raw( rest_url( 'cdstudio/v1/' ) ) ) . ';window.CDStudioNonce=' . wp_json_encode( wp_create_nonce( 'wp_rest' ) ) . ';',
		'before'
	);
}

add_action( 'rest_api_init', function () {
	register_rest_route(
		'cdstudio/v1',
		'/instrument/(?P<id>[a-z0-9_-]+)',
		array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
			'callback'            => function ( $req ) {
				foreach ( cdsb_instruments() as $i ) {
					if ( $i['id'] === $req['id'] ) {
						return array(
							'id'      => $i['id'],
							'html'    => ( ! empty( $i['render'] ) && is_callable( $i['render'] ) ) ? (string) call_user_func( $i['render'], $i ) : ( ! empty( $i['html_file'] ) ? str_replace( '{{BASE}}', isset( $i['base'] ) ? $i['base'] : '', (string) file_get_contents( $i['html_file'] ) ) : do_shortcode( isset( $i['shortcode'] ) ? $i['shortcode'] : '' ) ),
							'styles'  => $i['styles'],
							'scripts' => array_values( array_filter( $i['scripts'], function ( $s ) { return ! empty( $s['src'] ); } ) ),
						);
					}
				}
				return new WP_Error( 'cdsb_unknown', 'Unknown instrument.', array( 'status' => 404 ) );
			},
		)
	);
} );
