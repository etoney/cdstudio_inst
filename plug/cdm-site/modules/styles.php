<?php
/**
 * The site's CSS. Every file in the css folder is loaded in name order (01 to 07) as a normal,
 * browser-cached stylesheet, right after Divi's own styles: the same place the CSS had when it
 * lived in Divi > Theme Options > Custom CSS (keep that box empty).
 *
 * To change the site's look, edit the file for that area. App rules that start with ".cdm-app"
 * are still copied into every app by the apps' theme bridge.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function cdm_site_css_files() {
	$files = glob( CDM_SITE_DIR . 'css/*.css' );
	if ( ! $files ) {
		return array();
	}
	sort( $files, SORT_STRING );
	return $files;
}

function cdm_site_print_css() {
	if ( is_admin() ) {
		return;
	}
	foreach ( cdm_site_css_files() as $path ) {
		$name = basename( $path, '.css' );
		$url  = CDM_SITE_URL . 'css/' . basename( $path ) . '?ver=' . filemtime( $path );
		echo '<link rel="stylesheet" id="cdm-site-' . esc_attr( $name ) . '-css" href="' . esc_url( $url ) . '" media="all" />' . "\n";
	}
}
/* Priority 11: after Divi's own head styles (printed at 10), where its Custom CSS used to sit. */
add_action( 'wp_head', 'cdm_site_print_css', (int) apply_filters( 'cdm_site_css_priority', 11 ) );

/* The Visual Builder preview shows the page with the same CSS. */
add_action( 'et_fb_enqueue_assets', 'cdm_site_print_css' );
