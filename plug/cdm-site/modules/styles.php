<?php
/**
 * The site's CSS. Every file in the css folder is loaded in name order (01 to 07) as a normal,
 * browser-cached stylesheet, right after Divi's own critical styles: the same place the CSS had when it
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

function cdm_site_css_links() {
	$out = '';
	foreach ( cdm_site_css_files() as $path ) {
		$name = basename( $path, '.css' );
		$url  = CDM_SITE_URL . 'css/' . basename( $path ) . '?ver=' . filemtime( $path );
		$out .= '<link rel="stylesheet" id="cdm-site-' . esc_attr( $name ) . '-css" href="' . esc_url( $url ) . '" media="all" />' . "\n";
	}
	return $out;
}

/*
 * Put the links exactly where Divi used to print its Custom CSS: straight after Divi's critical /
 * unified inline style block, so the cascade order is unchanged. If that block is missing, the
 * links go at the end of the head.
 */
add_action( 'wp_head', function () {
	if ( ! is_admin() ) {
		ob_start();
	}
}, 0 );
add_action( 'wp_head', function () {
	if ( is_admin() ) {
		return;
	}
	$head  = ob_get_clean();
	$links = cdm_site_css_links();
	if ( preg_match( '~<style[^>]+id=["\'](?:et-critical-inline-css|et-core-unified-[^"\']*)["\'][^>]*>~', $head, $m, PREG_OFFSET_CAPTURE ) ) {
		$end = strpos( $head, '</style>', $m[0][1] );
		if ( false !== $end ) {
			$end += 8;
			echo substr( $head, 0, $end ) . "\n" . $links . substr( $head, $end ); // phpcs:ignore WordPress.Security.EscapeOutput
			return;
		}
	}
	echo $head . $links; // phpcs:ignore WordPress.Security.EscapeOutput
}, PHP_INT_MAX );

/* The Visual Builder preview shows the page with the same CSS. */
add_action( 'et_fb_enqueue_assets', function () {
	echo cdm_site_css_links(); // phpcs:ignore WordPress.Security.EscapeOutput
} );
