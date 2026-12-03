<?php
/**
 * Module (formerly the plugin): Castle Danger Search Tidy
 * Description: Keeps utility pages and download-manager records out of the sitemap and search results, and prints each page's summary (excerpt) as its meta description.
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function cdst_private_slugs() {
	return array( 'login', 'register', 'account', 'feedback', 'reports', 'forum' );
}

/* Download-manager records only redirect to files: no sitemap for them. */
add_filter( 'wp_sitemaps_post_types', function ( $types ) {
	unset( $types['sdm_downloads'] );
	return $types;
} );

/* Utility pages out of the page sitemap. */
add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'page' !== $post_type ) { return $args; }
	$ids = array();
	foreach ( cdst_private_slugs() as $slug ) {
		$p = get_page_by_path( $slug );
		if ( $p ) { $ids[] = (int) $p->ID; }
	}
	if ( $ids ) {
		$args['post__not_in'] = array_merge( isset( $args['post__not_in'] ) ? (array) $args['post__not_in'] : array(), $ids );
	}
	return $args;
}, 10, 2 );

/* And noindex on them, so search engines drop them. */
add_filter( 'wp_robots', function ( $robots ) {
	if ( is_page( cdst_private_slugs() ) ) {
		$robots['noindex'] = true;
		$robots['follow']  = true;
	}
	return $robots;
} );

/* Meta description: the page's own summary (excerpt), when it has one. */
add_action( 'wp_head', function () {
	if ( ! is_singular() ) { return; }
	$post = get_queried_object();
	if ( ! $post || ! has_excerpt( $post ) ) { return; }
	$d = wp_strip_all_tags( get_the_excerpt( $post ), true );
	$d = trim( preg_replace( '/\s+/', ' ', $d ) );
	if ( '' === $d ) { return; }
	if ( function_exists( 'mb_strlen' ) && mb_strlen( $d ) > 160 ) { $d = rtrim( mb_substr( $d, 0, 157 ) ) . '...'; }
	echo '<meta name="description" content="' . esc_attr( $d ) . '">' . "\n";
}, 2 );
