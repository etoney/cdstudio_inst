<?php
/**
 * Module (formerly the plugin): Castle Danger Mail Sender
 * Description: Sends site email (sign-ups, approvals, password resets) from the site's name instead of "WordPress".
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_filter( 'wp_mail_from_name', function ( $name ) {
	if ( '' === trim( (string) $name ) || 'WordPress' === $name ) {
		return wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	}
	return $name;
}, 20 );
