<?php
/**
 * Castle Danger's own plugins are not on wordpress.org, and several share a folder name with
 * someone else's plugin there, so WordPress could offer a stranger's plugin as an "update".
 * Every plugin whose author is Castle Danger (or whose Author URI is castledangermusic.com) is
 * left out of the wordpress.org update check, so new plugins are covered without a list.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function cdm_site_own_plugins() {
	static $own = null;
	if ( null !== $own ) {
		return $own;
	}
	if ( ! function_exists( 'get_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}
	/* Older plugins that may not name Castle Danger as their author. */
	$own = array( 'abyss/abyss.php', 'guitar-backed/guitar-backed.php', 'caged-chords/caged-chords.php', 'cdm-conjure-tidy/cdm-conjure-tidy.php', 'cdm-devlog/cdm-devlog.php', 'cdm-feedback/cdm-feedback.php', 'cdm-mail-sender/cdm-mail-sender.php', 'cdm-members/cdm-members.php', 'cdm-search-tidy/cdm-search-tidy.php', 'cdm-site-essentials/cdm-site-essentials.php', 'castle-danger-studio/castle-danger-studio.php', 'castle-danger-studio-abyss/castle-danger-studio-abyss.php', 'castle-danger-studio-exhume/castle-danger-studio-exhume.php', 'castle-danger-studio-glitch/castle-danger-studio-glitch.php', 'castle-danger-studio-heresy/castle-danger-studio-heresy.php', 'castle-danger-studio-bridge/castle-danger-studio-bridge.php', 'cdm-dev-apps/cdm-dev-apps.php', 'cd-music-theory/cd-music-theory.php', 'cd-music-theory-guided/cd-music-theory-guided.php', 'cd-guided-next/cd-guided-next.php', 'cd-music-theory-level-2/cd-music-theory-level-2.php', 'cd-music-theory-level-3/cd-music-theory-level-3.php', 'chord-dictionary/chord-dictionary.php', 'chord-explorer/chord-explorer.php', 'circle-of-fifths-guide/circle-of-fifths-guide.php', 'circle-of-thirds/circle-of-thirds.php', 'conjure/conjure.php', 'ear-trainer/ear-trainer.php', 'music-fretboard-explorer/music-fretboard-explorer.php', 'fretboard-trainer/fretboard-trainer.php', 'guitar-tuner/guitar-tuner.php', 'heresy/heresy.php', 'melody-sandbox/melody-sandbox.php', 'changeling/changeling.php', 'modal-interchange-explorer/modal-interchange-explorer.php', 'modes-explorer/modes-explorer.php', 'musical-devices/musical-devices.php', 'music-reading-101/music-reading-101.php', 'nutty-park/nutty-park.php', 'rhythmic-value-trainer/rhythmic-value-trainer.php', 'scales-and-modes/scales-and-modes.php', 'cdm-songbook/cdm-songbook.php', 'staff-to-fretboard/staff-to-fretboard.php', 'the-analyzer-link/the-analyzer-link.php' );
	foreach ( get_plugins() as $file => $data ) {
		$who = strtolower( $data['Author'] . ' ' . $data['AuthorURI'] . ' ' . $data['PluginURI'] );
		if ( false !== strpos( $who, 'castle danger' ) || false !== strpos( $who, 'castledangermusic.com' ) || false !== strpos( $who, 'castle-danger' ) ) {
			$own[] = $file;
		}
	}
	$own = array_values( array_unique( $own ) );
	return $own;
}

/* Leave them out of the request WordPress sends to wordpress.org. */
add_filter( 'http_request_args', function ( $args, $url ) {
	if ( false === strpos( (string) $url, 'api.wordpress.org/plugins/update-check' ) || empty( $args['body']['plugins'] ) || ! is_string( $args['body']['plugins'] ) ) {
		return $args;
	}
	$data = json_decode( $args['body']['plugins'], true );
	if ( ! is_array( $data ) ) {
		return $args;
	}
	foreach ( cdm_site_own_plugins() as $file ) {
		unset( $data['plugins'][ $file ] );
		if ( isset( $data['active'] ) && is_array( $data['active'] ) ) {
			$data['active'] = array_values( array_diff( $data['active'], array( $file ) ) );
		}
	}
	$args['body']['plugins'] = wp_json_encode( $data );
	return $args;
}, 10, 2 );

/* Drop any update already stored for them. */
add_filter( 'site_transient_update_plugins', function ( $transient ) {
	if ( ! is_object( $transient ) ) {
		return $transient;
	}
	foreach ( cdm_site_own_plugins() as $file ) {
		if ( isset( $transient->response ) && is_array( $transient->response ) ) {
			unset( $transient->response[ $file ] );
		}
		if ( isset( $transient->no_update ) && is_array( $transient->no_update ) ) {
			unset( $transient->no_update[ $file ] );
		}
	}
	return $transient;
} );
