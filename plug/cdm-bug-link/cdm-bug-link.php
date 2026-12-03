<?php
/**
 * Plugin Name: CDM Report a Bug (Castle Danger Music)
 * Description: Adds a "Report a bug" link to the top of every app and plugin page. It opens the feedback page with that app already selected.
 * Version: 1.0.3
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'CDM_BUG_LINK_PAGE', '/feedback/' );

/*
 * Which feedback product a page belongs to, or '' for none.
 * Project pages use their own slug. Apps that open full screen on their project URL
 * get the link on their own landing page instead (page slug => product).
 */
function cdm_bug_link_product() {
	$fullscreen = apply_filters( 'cdm_bug_link_pages', array( 'castle-danger-studio' => 'castle-danger-studio' ) );
	if ( is_singular( 'project' ) ) {
		$slug = get_post_field( 'post_name', get_queried_object_id() );
		return in_array( $slug, $fullscreen, true ) ? '' : $slug;
	}
	if ( is_page() ) {
		$slug = get_post_field( 'post_name', get_queried_object_id() );
		return isset( $fullscreen[ $slug ] ) ? $fullscreen[ $slug ] : '';
	}
	return '';
}

/* Prepend the link to project pages, once, in the main content only. */
add_filter( 'the_content', function ( $content ) {
	if ( is_admin() || ! in_the_loop() || ! is_main_query() ) { return $content; }
	$product = cdm_bug_link_product();
	if ( '' === $product ) { return $content; }
	static $done = false;
	if ( $done ) { return $content; }
	$done = true;
	$post = get_post();
	$url  = add_query_arg( 'product', rawurlencode( $product ), home_url( CDM_BUG_LINK_PAGE ) );
	$bar  = '<div class="cdm-bugbar"><a href="' . esc_url( $url ) . '" target="_blank" rel="noopener" aria-label="' . esc_attr( 'Report a bug in ' . get_the_title( $post ) . ' (opens in a new tab)' ) . '">'
		. '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2l1.9 1.9M16 2l-1.9 1.9M9 7.1V6a3 3 0 0 1 6 0v1.1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6z"/><path d="M12 20v-9M6.5 9C4.6 8.8 3 7.2 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>'
		. '<span>Report a bug</span></a></div>';
	return $bar . $content;
}, 99 );

add_action( 'wp_head', function () {
	if ( '' === cdm_bug_link_product() ) { return; }
	?>
<style id="cdm-bugbar-css">
.cdm-bugbar{position:relative;z-index:20;height:0;max-width:1280px;margin:0 auto}
.cdm-bugbar a{position:absolute;top:14px;right:18px;display:inline-flex;align-items:center;gap:7px;padding:7px 14px;font-family:Oswald,"Arial Narrow",sans-serif;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;line-height:1;color:#fff;background:#C8202A;border:1px solid rgba(0,0,0,.35);border-radius:3px;text-decoration:none;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:background .15s}
.cdm-bugbar a:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media (hover:hover){.cdm-bugbar a:hover{background:#a3161e;color:#fff}}
@media (max-width:600px){.cdm-bugbar a{top:10px;right:10px;padding:6px 10px;font-size:12px}}
</style>
	<?php
} );

/*
 * The Liner Notes end row (from the CDM Liner Notes plugin) has a "Report a bug or idea" button.
 * The bug tracker is for bugs only now, so point that button at the Contact page instead.
 */
function cdm_bug_link_fix_endrow( $html ) {
	return str_replace(
		'<a class="cdr-btn cdr-line" href="/feedback/">Report a bug or idea</a>',
		'<a class="cdr-btn cdr-line" href="/contact/">Contact us</a>',
		$html
	);
}
add_filter( 'the_content', 'cdm_bug_link_fix_endrow', 999 );
add_action( 'template_redirect', function () {
	if ( is_singular( 'post' ) ) { ob_start( 'cdm_bug_link_fix_endrow' ); }
} );
