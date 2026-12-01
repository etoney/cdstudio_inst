<?php
/**
 * Castle Danger Members: pre-release downloads for approved members.
 *
 * Put [cdm_prerelease mac="ATTACHMENT_ID" win="ATTACHMENT_ID"] on a published project page.
 * Approved, logged-in members get download buttons; everyone else is asked to log in or join.
 * Files named in a published shortcode are blocked from direct download (uploads/.htaccess)
 * and served only through the site after a membership check.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* Attachment IDs used by [cdm_prerelease] on published pages, cached in an option. */
function cdmm_pr_scan() {
	global $wpdb;
	$rows = $wpdb->get_col( "SELECT post_content FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_content LIKE '%[cdm_prerelease%'" );
	$ids  = array();
	foreach ( (array) $rows as $content ) {
		// Divi stores block content JSON-escaped, so quotes may be escaped.
		$content = str_replace( array( '\\u0022', '&quot;', '&#8221;', '&#8243;' ), '"', $content );
		if ( preg_match_all( '/\[cdm_prerelease\b([^\]]*)\]/', $content, $m ) ) {
			foreach ( $m[1] as $attr_text ) {
				$a = shortcode_parse_atts( $attr_text );
				foreach ( array( 'mac', 'win' ) as $k ) {
					if ( ! empty( $a[ $k ] ) && 'attachment' === get_post_type( (int) $a[ $k ] ) ) { $ids[] = (int) $a[ $k ]; }
				}
			}
		}
	}
	$ids = array_values( array_unique( $ids ) );
	update_option( 'cdmm_pr_files', $ids, false );
	cdmm_pr_write_htaccess( $ids );
	return $ids;
}
function cdmm_pr_files() {
	$ids = get_option( 'cdmm_pr_files', null );
	return is_array( $ids ) ? array_map( 'intval', $ids ) : cdmm_pr_scan();
}
function cdmm_pr_write_htaccess( $ids ) {
	if ( ! function_exists( 'insert_with_markers' ) ) { require_once ABSPATH . 'wp-admin/includes/misc.php'; }
	$up    = wp_upload_dir( null, false );
	$names = array();
	foreach ( $ids as $id ) {
		$f = get_attached_file( $id );
		if ( $f ) { $names[] = preg_quote( wp_basename( $f ), '/' ); }
	}
	$lines = array();
	if ( $names ) {
		$lines[] = '# Pre-release builds: members download them through the site.';
		$lines[] = '<FilesMatch "^(' . implode( '|', $names ) . ')$">';
		$lines[] = '<IfModule mod_authz_core.c>';
		$lines[] = 'Require all denied';
		$lines[] = '</IfModule>';
		$lines[] = '<IfModule !mod_authz_core.c>';
		$lines[] = 'Order allow,deny';
		$lines[] = 'Deny from all';
		$lines[] = '</IfModule>';
		$lines[] = '</FilesMatch>';
	}
	insert_with_markers( trailingslashit( $up['basedir'] ) . '.htaccess', 'CDM Pre-release', $lines );
}
add_action( 'save_post', function ( $id, $post ) {
	if ( wp_is_post_revision( $id ) || 'auto-draft' === $post->post_status ) { return; }
	$had = in_array( (int) $id, (array) get_option( 'cdmm_pr_pages', array() ), true );
	$has = false !== strpos( (string) $post->post_content, '[cdm_prerelease' );
	if ( $had || $has ) {
		$pages = array_diff( (array) get_option( 'cdmm_pr_pages', array() ), array( (int) $id ) );
		if ( $has && 'publish' === $post->post_status ) { $pages[] = (int) $id; }
		update_option( 'cdmm_pr_pages', array_values( array_unique( array_map( 'intval', $pages ) ) ), false );
		cdmm_pr_scan();
	}
}, 20, 2 );
add_action( 'init', function () {
	if ( get_option( 'cdmm_pr_ver' ) !== CDMM_VERSION ) {
		update_option( 'cdmm_pr_ver', CDMM_VERSION, false );
		cdmm_pr_scan();
	}
} );

/* Can the current visitor download? '' = yes, otherwise why not. */
function cdmm_pr_block() {
	if ( ! is_user_logged_in() ) { return 'login'; }
	if ( function_exists( 'cdmm_is_pending' ) && cdmm_is_pending( get_current_user_id() ) ) { return 'pending'; }
	return '';
}
/* Is this file offered on a project page that is still in development? Those builds are for admins and the Inner Sanctum only. */
function cdmm_pr_file_is_dev( $id ) {
	foreach ( (array) get_option( 'cdmm_pr_pages', array() ) as $pid ) {
		$post = get_post( (int) $pid );
		if ( ! $post || ! function_exists( 'cdmm_stage_of' ) || 'dev' !== cdmm_stage_of( $post ) ) { continue; }
		$content = str_replace( array( '\\u0022', '&quot;', '&#8221;', '&#8243;' ), '"', (string) $post->post_content );
		if ( preg_match_all( '/\[cdm_prerelease\b([^\]]*)\]/', $content, $m ) ) {
			foreach ( $m[1] as $attr_text ) {
				$a = shortcode_parse_atts( $attr_text );
				foreach ( array( 'mac', 'win' ) as $k ) {
					if ( ! empty( $a[ $k ] ) && (int) $a[ $k ] === (int) $id ) { return true; }
				}
			}
		}
	}
	return false;
}
function cdmm_pr_url( $id ) {
	return wp_nonce_url( add_query_arg( 'cdm_pr', (int) $id, home_url( '/' ) ), 'cdm_pr_' . (int) $id );
}

add_shortcode( 'cdm_prerelease', function ( $atts ) {
	$a = shortcode_atts( array( 'mac' => 0, 'win' => 0 ), $atts, 'cdm_prerelease' );
	if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
	$why  = cdmm_pr_block();
	$here = get_permalink() ? get_permalink() . '#download' : home_url( '/' );
	$o    = '';
	if ( '' === $why ) {
		foreach ( array( 'mac' => 'macOS', 'win' => 'Windows' ) as $k => $label ) {
			$id = (int) $a[ $k ];
			if ( ! $id || ! get_attached_file( $id ) ) { continue; }
			$o .= '<a class="cdr-btn" href="' . esc_url( cdmm_pr_url( $id ) ) . '" rel="nofollow">' . esc_html( $label ) . ' &darr;</a>';
		}
	} elseif ( 'pending' === $why ) {
		$o .= '<span class="cdr-btn cdr-line" aria-disabled="true" style="opacity:.6;cursor:default;pointer-events:none">Members only &middot; waiting for approval</span>';
	} else {
		$o .= '<a class="cdr-btn" href="' . esc_url( wp_login_url( $here ) ) . '">Members: log in to download &rarr;</a>';
		$o .= '<a class="cdr-btn cdr-line" href="' . esc_url( wp_registration_url() ) . '">Get a backstage pass</a>';
	}
	return $o;
} );

/* Members-only download. */
add_action( 'init', function () {
	if ( empty( $_GET['cdm_pr'] ) ) { return; }
	$id   = absint( $_GET['cdm_pr'] );
	$back = wp_get_referer() ? wp_get_referer() : home_url( '/vst/' );
	if ( 'login' === cdmm_pr_block() ) { wp_safe_redirect( wp_login_url( $back ) ); exit; }
	if ( cdmm_pr_block() ) { wp_die( 'Your account is waiting for approval. You can download pre-release builds as soon as it is approved.', 'Members only', array( 'response' => 403, 'back_link' => true ) ); }
	if ( ! isset( $_GET['_wpnonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['_wpnonce'] ) ), 'cdm_pr_' . $id ) ) {
		wp_safe_redirect( $back );
		exit;
	}
	if ( ! in_array( $id, cdmm_pr_files(), true ) ) { status_header( 404 ); exit; }
	if ( cdmm_pr_file_is_dev( $id ) && ! ( function_exists( 'cdmm_stage_dev_ok' ) && cdmm_stage_dev_ok() ) ) { status_header( 404 ); exit; }
	$file = get_attached_file( $id );
	if ( ! $file || ! is_file( $file ) ) { status_header( 404 ); exit; }
	update_post_meta( $id, '_cdm_pr_downloads', (int) get_post_meta( $id, '_cdm_pr_downloads', true ) + 1 );
	$name = preg_replace( '/[^A-Za-z0-9._-]/', '_', wp_basename( $file ) );
	nocache_headers();
	header( 'Content-Type: application/zip' );
	header( 'Content-Disposition: attachment; filename="' . $name . '"' );
	header( 'Content-Length: ' . filesize( $file ) );
	header( 'X-Content-Type-Options: nosniff' );
	while ( ob_get_level() ) { ob_end_clean(); }
	readfile( $file );
	exit;
}, 2 );
