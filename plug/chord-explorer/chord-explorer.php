<?php
/**
 * Plugin Name:       Chord Explorer
 * Description:       An interactive chord progression course for guitar from Castle Danger Music: chord shapes, strummed playback, diatonic chords, common progressions, minor keys, borrowed chords, secondary dominants and key changes in any key, then build your own. Add it to any page with the [chord_explorer] shortcode.
 * Version:           3.0.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Castle Danger Music
 * Author URI:        https://castledangermusic.com
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       chord-explorer
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CHORD_EXPLORER_VERSION', '3.0.0' );
define( 'CHORD_EXPLORER_URL', plugin_dir_url( __FILE__ ) );
define( 'CHORD_EXPLORER_DIR', plugin_dir_path( __FILE__ ) );

/** Cache-busting version: changes whenever the asset file changes. */
function chord_explorer_asset_ver( $file ) {
	$path = CHORD_EXPLORER_DIR . $file;
	return file_exists( $path ) ? CHORD_EXPLORER_VERSION . '.' . filemtime( $path ) : CHORD_EXPLORER_VERSION;
}

/**
 * Register the fonts and scripts. They load only on pages that use the shortcode.
 */
function chord_explorer_register_assets() {
	wp_register_style( 'chord-explorer-fonts', 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap', array(), null );
	wp_register_script( 'chord-explorer', CHORD_EXPLORER_URL . 'assets/chord-explorer.js', array(), chord_explorer_asset_ver( 'assets/chord-explorer.js' ), true );
	wp_register_script( 'chord-explorer-theme', CHORD_EXPLORER_URL . 'assets/chord-explorer-theme.js', array( 'chord-explorer' ), chord_explorer_asset_ver( 'assets/chord-explorer-theme.js' ), true );
}
add_action( 'wp_enqueue_scripts', 'chord_explorer_register_assets', 5 );

/**
 * [chord_explorer title="no"]
 *
 * title : "no" hides the app's own heading (use it under a page title bar).
 * The old fullwidth attribute is ignored: the app sits in the page column like the other apps.
 * The app draws itself inside a shadow root. Its look comes from chord-explorer-theme.js, and any
 * theme CSS rules that start with ".cdm-app" are copied into the app on top of it.
 *
 * @param array $atts Shortcode attributes.
 * @return string
 */
function chord_explorer_shortcode( $atts ) {
	static $rendered = false;
	if ( $rendered ) {
		return ''; // One copy per page.
	}
	$rendered = true;

	$atts  = shortcode_atts( array( 'title' => 'yes', 'fullwidth' => '' ), $atts, 'chord_explorer' );
	$title = ( 'no' === strtolower( trim( (string) $atts['title'] ) ) ) ? 'no' : 'yes';

	wp_enqueue_style( 'chord-explorer-fonts' );
	wp_enqueue_script( 'chord-explorer' );
	wp_enqueue_script( 'chord-explorer-theme' );

	ob_start();
	include CHORD_EXPLORER_DIR . 'templates/app.php';
	return ob_get_clean();
}
add_shortcode( 'chord_explorer', 'chord_explorer_shortcode' );
