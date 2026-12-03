<?php
/**
 * Plugin Name: Castle Danger Studio
 * Description: Horror composition studio: a web DAW with its built-in instruments (Abyss, Heresy, Exhume and the Glitch track, in the instruments folder, plus their community presets), builds an arrangement from your melody, explains every choice, and exports WAV, MP3 and video. Add it with the [castle_danger_studio] shortcode. Desktop only.
 * Version: 2.0.0
 * Update URI: false
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 * Text Domain: castle-danger-studio
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDM_STUDIO_VERSION', '1.8.0' );

function cdm_studio_register_assets() {
	$f    = __DIR__ . '/assets/studio.js';
	$deps = wp_script_is( 'cdstudio-bridge', 'registered' ) ? array( 'cdstudio-bridge' ) : array();
	wp_register_script( 'cdm-studio', plugins_url( 'assets/studio.js', __FILE__ ), $deps, CDM_STUDIO_VERSION . '.' . ( file_exists( $f ) ? filemtime( $f ) : 0 ), true );
}
add_action( 'wp_enqueue_scripts', 'cdm_studio_register_assets', 20 );

/** [castle_danger_studio] */
function cdm_studio_shortcode() {
	if ( function_exists( 'cdsb_enqueue' ) ) { cdsb_enqueue(); }
	if ( ! wp_script_is( 'cdm-studio', 'registered' ) ) { cdm_studio_register_assets(); }
	wp_enqueue_script( 'cdm-studio' );
	wp_add_inline_script( 'cdm-studio', 'window.CDS_ACCOUNT=' . wp_json_encode( array( 'rest' => esc_url_raw( rest_url( 'cdstudio/v1/' ) ), 'ajax' => admin_url( 'admin-ajax.php' ), 'login' => wp_login_url( get_permalink() ), 'limit' => 5 ) ) . ';', 'before' );
	return '<div class="cdm-studio" data-version="' . esc_attr( CDM_STUDIO_VERSION ) . '"><noscript>Castle Danger Studio needs JavaScript.</noscript></div>';
}
add_shortcode( 'castle_danger_studio', 'cdm_studio_shortcode' );

/* ---------- Account saves: one row per saved project, linked to the WordPress user ---------- */
define( 'CDM_STUDIO_DB', 1 );
function cdm_studio_table() { global $wpdb; return $wpdb->prefix . 'cds_projects'; }
function cdm_studio_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$t = cdm_studio_table();
	$c = $wpdb->get_charset_collate();
	dbDelta( "CREATE TABLE $t (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  user_id bigint(20) unsigned NOT NULL,
  name varchar(190) NOT NULL DEFAULT '',
  data longtext NOT NULL,
  bytes int(10) unsigned NOT NULL DEFAULT 0,
  created datetime NOT NULL,
  updated datetime NOT NULL,
  PRIMARY KEY  (id),
  KEY user_id (user_id)
) $c;" );
	update_option( 'cdm_studio_db', CDM_STUDIO_DB, false );
}
register_activation_hook( __FILE__, 'cdm_studio_install' );
add_action( 'plugins_loaded', function () {
	if ( (int) get_option( 'cdm_studio_db' ) < CDM_STUDIO_DB ) { cdm_studio_install(); }
} );
/** Saves allowed for a user: 0 means unlimited (administrators). */
function cdm_studio_limit( $uid ) {
	if ( user_can( $uid, 'manage_options' ) ) { return 0; }
	return max( 0, (int) apply_filters( 'cdm_studio_save_limit', 5, $uid ) );
}
function cdm_studio_err( $code, $msg, $status ) { return new WP_Error( $code, $msg, array( 'status' => $status ) ); }
add_action( 'rest_api_init', function () {
	$auth = function () { return is_user_logged_in(); };
	register_rest_route( 'cdstudio/v1', '/projects', array(
		array( 'methods' => 'GET', 'callback' => 'cdm_studio_rest_list', 'permission_callback' => $auth ),
		array( 'methods' => 'POST', 'callback' => 'cdm_studio_rest_save', 'permission_callback' => $auth ),
	) );
	register_rest_route( 'cdstudio/v1', '/projects/(?P<id>\d+)', array(
		array( 'methods' => 'GET', 'callback' => 'cdm_studio_rest_get', 'permission_callback' => $auth ),
		array( 'methods' => 'DELETE', 'callback' => 'cdm_studio_rest_delete', 'permission_callback' => $auth ),
	) );
} );
function cdm_studio_rest_list() {
	global $wpdb;
	$uid  = get_current_user_id();
	$t    = cdm_studio_table();
	$rows = $wpdb->get_results( $wpdb->prepare( "SELECT id, name, bytes, created, updated FROM $t WHERE user_id = %d ORDER BY updated DESC", $uid ), ARRAY_A );
	$out  = array();
	foreach ( (array) $rows as $r ) {
		$out[] = array( 'id' => (int) $r['id'], 'name' => $r['name'], 'bytes' => (int) $r['bytes'], 'created' => mysql_to_rfc3339( $r['created'] ), 'updated' => mysql_to_rfc3339( $r['updated'] ) );
	}
	return array( 'items' => $out, 'used' => count( $out ), 'limit' => cdm_studio_limit( $uid ), 'admin' => current_user_can( 'manage_options' ) );
}
function cdm_studio_rest_get( $req ) {
	global $wpdb;
	$t   = cdm_studio_table();
	$row = $wpdb->get_row( $wpdb->prepare( "SELECT id, name, data, updated FROM $t WHERE id = %d AND user_id = %d", (int) $req['id'], get_current_user_id() ), ARRAY_A );
	if ( ! $row ) { return cdm_studio_err( 'cds_not_found', 'That save could not be found.', 404 ); }
	return array( 'id' => (int) $row['id'], 'name' => $row['name'], 'updated' => mysql_to_rfc3339( $row['updated'] ), 'data' => $row['data'] );
}
function cdm_studio_rest_save( $req ) {
	global $wpdb;
	$t    = cdm_studio_table();
	$uid  = get_current_user_id();
	$data = (string) $req->get_param( 'data' );
	$max  = (int) apply_filters( 'cdm_studio_max_bytes', 4 * MB_IN_BYTES );
	if ( strlen( $data ) > $max ) { return cdm_studio_err( 'cds_too_big', 'This project is too large to save to your account. Download it as a file instead.', 413 ); }
	$p = json_decode( $data, true );
	if ( ! is_array( $p ) || ! isset( $p['v'] ) || 1 !== (int) $p['v'] ) { return cdm_studio_err( 'cds_bad', 'That is not a Castle Danger Studio project.', 400 ); }
	$name = sanitize_text_field( (string) $req->get_param( 'name' ) );
	if ( '' === $name ) { $name = isset( $p['name'] ) ? sanitize_text_field( (string) $p['name'] ) : ''; }
	if ( '' === $name ) { $name = 'Untitled ritual'; }
	$name = function_exists( 'mb_substr' ) ? mb_substr( $name, 0, 120 ) : substr( $name, 0, 120 );
	$now  = current_time( 'mysql', true );
	$id   = (int) $req->get_param( 'id' );
	if ( $id ) {
		$own = (int) $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $t WHERE id = %d AND user_id = %d", $id, $uid ) );
		if ( ! $own ) { return cdm_studio_err( 'cds_not_found', 'That save could not be found.', 404 ); }
		$ok = $wpdb->update( $t, array( 'name' => $name, 'data' => $data, 'bytes' => strlen( $data ), 'updated' => $now ), array( 'id' => $id ), array( '%s', '%s', '%d', '%s' ), array( '%d' ) );
		if ( false === $ok ) { return cdm_studio_err( 'cds_db', 'The save failed. Please try again.', 500 ); }
	} else {
		$limit = cdm_studio_limit( $uid );
		$used  = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $t WHERE user_id = %d", $uid ) );
		if ( $limit && $used >= $limit ) { return cdm_studio_err( 'cds_limit', sprintf( 'You have used all %d of your saves. Overwrite or delete one to make room.', $limit ), 403 ); }
		$ok = $wpdb->insert( $t, array( 'user_id' => $uid, 'name' => $name, 'data' => $data, 'bytes' => strlen( $data ), 'created' => $now, 'updated' => $now ), array( '%d', '%s', '%s', '%d', '%s', '%s' ) );
		if ( ! $ok ) { return cdm_studio_err( 'cds_db', 'The save failed. Please try again.', 500 ); }
		$id = (int) $wpdb->insert_id;
	}
	return array( 'id' => $id, 'name' => $name, 'updated' => mysql_to_rfc3339( $now ) );
}
function cdm_studio_rest_delete( $req ) {
	global $wpdb;
	$n = $wpdb->delete( cdm_studio_table(), array( 'id' => (int) $req['id'], 'user_id' => get_current_user_id() ), array( '%d', '%d' ) );
	if ( ! $n ) { return cdm_studio_err( 'cds_not_found', 'That save could not be found.', 404 ); }
	return array( 'deleted' => true );
}
/* Remove a user's saves when the account is deleted. */
add_action( 'deleted_user', function ( $uid ) {
	global $wpdb;
	$wpdb->delete( cdm_studio_table(), array( 'user_id' => (int) $uid ), array( '%d' ) );
} );

/* Formerly separate plugins: Studio Bridge and the Studio editions of Abyss, Heresy, Exhume and Glitch. */
/* Same load order as when they were separate plugins (alphabetical), so the instrument list keeps its order. */
require_once __DIR__ . '/instruments/abyss/abyss.php';
require_once __DIR__ . '/instruments/bridge/bridge.php';
require_once __DIR__ . '/instruments/exhume/exhume.php';
require_once __DIR__ . '/instruments/glitch/glitch.php';
require_once __DIR__ . '/instruments/heresy/heresy.php';
