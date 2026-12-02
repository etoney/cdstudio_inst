<?php
/**
 * Plugin Name: CDM Discord (Castle Danger Music)
 * Description: Posts new Liner Notes (and, if you choose, newly published apps and plugins) to a Discord channel through a webhook. Settings → Discord.
 * Version: 1.0.1
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'CDM_DISCORD_OPT', 'cdm_discord' );

function cdm_discord_settings() {
	$s = get_option( CDM_DISCORD_OPT, array() );
	return array_merge( array( 'webhook' => '', 'posts' => 1, 'projects' => 0, 'last' => '' ), is_array( $s ) ? $s : array() );
}

function cdm_discord_valid_hook( $url ) {
	return (bool) preg_match( '#^https://(discord\.com|discordapp\.com|ptb\.discord\.com|canary\.discord\.com)/api/webhooks/\d+/[A-Za-z0-9_\-]+$#', $url );
}

/* ---------- Sending ---------- */

function cdm_discord_send( $payload ) {
	$s = cdm_discord_settings();
	if ( ! cdm_discord_valid_hook( $s['webhook'] ) ) { return new WP_Error( 'no_hook', 'No webhook URL is saved.' ); }
	$payload = array_merge( array(
		'username'         => 'Castle Danger',
		'allowed_mentions' => array( 'parse' => array() ), // never ping @everyone or anyone else
	), $payload );
	$res = wp_remote_post( $s['webhook'], array(
		'timeout' => 8,
		'headers' => array( 'Content-Type' => 'application/json' ),
		'body'    => wp_json_encode( $payload ),
	) );
	$code = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
	$ok   = $code >= 200 && $code < 300;
	$s['last'] = gmdate( 'Y-m-d H:i' ) . ' UTC: ' . ( $ok ? 'sent' : 'failed (' . ( is_wp_error( $res ) ? $res->get_error_message() : 'HTTP ' . $code ) . ')' );
	update_option( CDM_DISCORD_OPT, $s, false );
	return $ok ? true : new WP_Error( 'send_failed', $s['last'] );
}

function cdm_discord_embed_for( $post ) {
	$excerpt = has_excerpt( $post ) ? $post->post_excerpt : $post->post_content;
	$excerpt = wp_trim_words( wp_strip_all_tags( strip_shortcodes( $excerpt ) ), 40, '…' );
	$embed = array(
		'title'       => html_entity_decode( wp_strip_all_tags( get_the_title( $post ) ), ENT_QUOTES, 'UTF-8' ),
		'url'         => get_permalink( $post ),
		'description' => html_entity_decode( $excerpt, ENT_QUOTES, 'UTF-8' ),
		'color'       => 0xC8202A,
		'footer'      => array( 'text' => 'castledangermusic.com' ),
		'timestamp'   => get_post_time( 'c', true, $post ),
	);
	$img = get_the_post_thumbnail_url( $post, 'large' );
	if ( $img ) { $embed['image'] = array( 'url' => $img ); }
	return $embed;
}

/* Announce each post once, the first time it is published. */
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'publish' !== $new || 'publish' === $old ) { return; }
	if ( ! empty( $post->post_password ) || get_post_meta( $post->ID, '_cdm_discord_sent', true ) ) { return; }
	$s = cdm_discord_settings();
	if ( ! cdm_discord_valid_hook( $s['webhook'] ) ) { return; }
	$label = '';
	if ( 'post' === $post->post_type && $s['posts'] ) {
		$label = 'New Liner Notes';
	} elseif ( 'project' === $post->post_type && $s['projects'] ) {
		$label = 'New on the site';
	}
	if ( ! $label ) { return; }
	update_post_meta( $post->ID, '_cdm_discord_sent', time() );
	// Send after the save finishes, so the permalink and featured image are in place.
	wp_schedule_single_event( time(), 'cdm_discord_announce', array( $post->ID, $label ) );
	if ( function_exists( 'spawn_cron' ) ) { spawn_cron(); }
}, 10, 3 );

add_action( 'cdm_discord_announce', function ( $post_id, $label ) {
	$post = get_post( $post_id );
	if ( ! $post || 'publish' !== $post->post_status ) { return; }
	// Projects still in development or pre-release stay quiet. Checked here, after the save, once categories are set.
	if ( 'project' === $post->post_type && function_exists( 'cdmm_stage_of' ) && 'public' !== cdmm_stage_of( $post ) ) { return; }
	// Cron can run the same event twice at once. add_option() is an atomic insert, so only one run gets the lock.
	$lock = 'cdm_discord_lock_' . (int) $post_id;
	if ( ! add_option( $lock, time(), '', 'no' ) ) { return; }
	$r = cdm_discord_send( array( 'content' => '**' . $label . '**', 'embeds' => array( cdm_discord_embed_for( $post ) ) ) );
	if ( is_wp_error( $r ) ) { delete_post_meta( $post_id, '_cdm_discord_sent' ); delete_option( $lock ); }
}, 10, 2 );

/* ---------- Settings page ---------- */

add_action( 'admin_menu', function () {
	add_options_page( 'Discord', 'Discord', 'manage_options', 'cdm-discord', 'cdm_discord_page' );
} );

add_action( 'admin_post_cdm_discord_save', function () {
	if ( ! current_user_can( 'manage_options' ) ) { wp_die( 'Not allowed.' ); }
	check_admin_referer( 'cdm_discord' );
	$s = cdm_discord_settings();
	$hook = isset( $_POST['webhook'] ) ? trim( sanitize_text_field( wp_unslash( $_POST['webhook'] ) ) ) : '';
	$msg = 'saved';
	if ( ! empty( $_POST['clear'] ) ) {
		$s['webhook'] = '';
	} elseif ( '' !== $hook ) {
		if ( cdm_discord_valid_hook( $hook ) ) { $s['webhook'] = $hook; } else { $msg = 'badhook'; }
	}
	$s['posts']    = empty( $_POST['posts'] ) ? 0 : 1;
	$s['projects'] = empty( $_POST['projects'] ) ? 0 : 1;
	update_option( CDM_DISCORD_OPT, $s, false );
	if ( ! empty( $_POST['test'] ) && 'saved' === $msg ) {
		$r = cdm_discord_send( array( 'content' => 'The castledangermusic.com webhook is connected. New Liner Notes will show up here.' ) );
		$msg = is_wp_error( $r ) ? 'testfail' : 'testok';
	}
	wp_safe_redirect( add_query_arg( array( 'page' => 'cdm-discord', 'msg' => $msg ), admin_url( 'options-general.php' ) ) );
	exit;
} );

function cdm_discord_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$s = cdm_discord_settings();
	$msgs = array(
		'saved'    => array( 'success', 'Settings saved.' ),
		'badhook'  => array( 'error', 'That doesn’t look like a Discord webhook URL. It should start with https://discord.com/api/webhooks/. Nothing was changed.' ),
		'testok'   => array( 'success', 'Test message sent. Check your Discord channel.' ),
		'testfail' => array( 'error', 'The test message could not be sent. ' . $s['last'] ),
	);
	$m = isset( $_GET['msg'] ) ? sanitize_key( $_GET['msg'] ) : '';
	echo '<div class="wrap"><h1>Discord</h1>';
	if ( isset( $msgs[ $m ] ) ) { echo '<div class="notice notice-' . esc_attr( $msgs[ $m ][0] ) . '"><p>' . esc_html( $msgs[ $m ][1] ) . '</p></div>'; }
	echo '<p>Paste the webhook URL from your Discord announcements channel (Edit Channel → Integrations → Webhooks → Copy Webhook URL). It is stored here and never shown on the site.</p>';
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">';
	wp_nonce_field( 'cdm_discord' );
	echo '<input type="hidden" name="action" value="cdm_discord_save">';
	echo '<table class="form-table"><tr><th><label for="cdm-hook">Webhook URL</label></th><td>';
	echo '<input type="password" id="cdm-hook" name="webhook" class="large-text" autocomplete="off" placeholder="' . esc_attr( $s['webhook'] ? 'Saved (…' . substr( $s['webhook'], -6 ) . '). Paste a new one to replace it.' : 'https://discord.com/api/webhooks/…' ) . '">';
	if ( $s['webhook'] ) { echo '<p><label><input type="checkbox" name="clear" value="1"> Remove the saved webhook</label></p>'; }
	echo '</td></tr><tr><th>Announce</th><td>';
	echo '<label><input type="checkbox" name="posts" value="1" ' . checked( $s['posts'], 1, false ) . '> New Liner Notes posts</label><br>';
	echo '<label><input type="checkbox" name="projects" value="1" ' . checked( $s['projects'], 1, false ) . '> New apps and plugins (released ones only; nothing in development or pre-release)</label>';
	echo '<p class="description">Each item is announced once, the first time it is published. Updating it later doesn’t post again.</p>';
	echo '</td></tr><tr><th>Last message</th><td>' . esc_html( $s['last'] ? $s['last'] : 'None yet' ) . '</td></tr></table>';
	echo '<p><button class="button button-primary" type="submit">Save</button> <button class="button" type="submit" name="test" value="1">Save and send a test message</button></p>';
	echo '</form></div>';
}
