<?php
/**
 * Module (formerly the plugin): Castle Danger Conjure Tidy
 * Description: Removes the retired Heresy sound import, community sound library and submit form from the Conjure app. Heresy now lives inside Castle Danger Studio.
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_filter( 'do_shortcode_tag', function ( $output, $tag ) {
	if ( 'conjure' !== $tag || ! is_string( $output ) ) { return $output; }
	$patterns = array(
		'#<div class="hs-imp">.*?</p>\s*</div>#s',
		'#<div class="hs-modal" id="hsLibModal".*?</p>\s*</div></div>#s',
		'#<div class="hs-modal" id="hsSubModal".*?id="hsSMsg"></p>\s*</div></div>#s',
	);
	foreach ( $patterns as $p ) {
		$new = preg_replace( $p, '', $output, 1 );
		if ( is_string( $new ) ) { $output = $new; }
	}
	return $output;
}, 10, 2 );
