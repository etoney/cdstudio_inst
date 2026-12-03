<?php
/**
 * Simple Download Monitor loads its stylesheets and script on every page. Only load them where
 * a download can appear: download records themselves and pages whose content uses an [sdm...]
 * shortcode.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'wp_enqueue_scripts', function () {
	if ( is_admin() ) {
		return;
	}
	if ( is_singular( 'sdm_downloads' ) ) {
		return;
	}
	$post = get_queried_object();
	if ( $post instanceof WP_Post && false !== strpos( (string) $post->post_content, '[sdm' ) ) {
		return;
	}
	foreach ( array( 'sdm-styles', 'sdm_fancy2_styles' ) as $h ) {
		wp_dequeue_style( $h );
	}
	wp_dequeue_script( 'sdm-scripts' );
}, 100 );
