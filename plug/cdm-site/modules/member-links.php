<?php
/**
 * Quick links for members: added to the welcome email (sent by cdm-members when an account is
 * approved) and to the top of the [cdm_account] page. (Moved here from the WPCode snippet
 * "Members: point new members to Pre-release, bug tracker and forum"; the forum is retired.)
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function cdm_site_member_links() {
	return array(
		array( '/vst/#pre-release', 'Pre-release builds', 'download the test builds and try them in your DAW.' ),
		array( '/interactive-applications/', 'Apps', 'vote on each app and suggest what we should build next.' ),
		array( '/feedback/', 'Bug tracker', 'tell us what breaks.' ),
	);
}

add_filter( 'wp_mail', function ( $args ) {
	if ( empty( $args['subject'] ) || empty( $args['message'] ) || ! is_string( $args['message'] ) ) {
		return $args;
	}
	if ( false === strpos( $args['subject'], 'your account is approved' ) || false !== strpos( $args['message'], '/vst/#pre-release' ) ) {
		return $args;
	}
	$links = "Where to start:\n";
	foreach ( cdm_site_member_links() as $l ) {
		$links .= $l[1] . ': ' . home_url( $l[0] ) . "\n";
	}
	$links .= "\n";
	$marker = "Castle Danger Music Company\nWe make music.";
	if ( false !== strpos( $args['message'], $marker ) ) {
		$args['message'] = str_replace( $marker, $links . $marker, $args['message'] );
	} else {
		$args['message'] = rtrim( $args['message'] ) . "\n\n" . $links;
	}
	return $args;
}, 20 );

add_filter( 'do_shortcode_tag', function ( $output, $tag ) {
	if ( 'cdm_account' !== $tag || ! is_user_logged_in() || false !== strpos( $output, 'cdmm-quicklinks' ) ) {
		return $output;
	}
	$items = '';
	foreach ( cdm_site_member_links() as $l ) {
		$items .= '<li><a href="' . esc_url( home_url( $l[0] ) ) . '">' . esc_html( $l[1] ) . '</a>: ' . esc_html( $l[2] ) . '</li>';
	}
	$box = '<div class="cdmm-quicklinks" style="margin:0 0 28px;padding:18px 20px;border:1px solid #8a3a18;border-top-width:3px">'
		. '<h3 style="margin:0 0 10px">Backstage</h3><ul style="margin:0;padding-left:18px">' . $items . '</ul></div>';
	return $box . $output;
}, 10, 2 );
