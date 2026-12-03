<?php
/**
 * The "Castle Danger" admin menu: one place for everything Castle Danger in wp-admin.
 *
 *   Dashboard    What needs attention (bug reports, members waiting, preset submissions) and this week's activity.
 *   Bug reports  The bug tracker (Feedback).
 *   Members      Users, with members waiting for approval.
 *   Submissions  Abyss, Exhume and Heresy presets and Conjure sounds, in one place.
 *   Songbook     The Songbook library.
 *   Settings     Every Castle Danger settings page.
 *   Status       Every Castle Danger plugin and version, plus site checks.
 *
 * The old menus (Feedback, Abyss / Exhume / Heresy Presets, Conjure Sounds, Songbook, and the
 * Community, Supporters, Discord and The Analyzer items under Settings) are hidden from the
 * sidebar; their pages still work at the same addresses.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CDM_HUB', 'cdm-hub' );

/* ---------- numbers ---------- */
function cdm_hub_count_posts( $type, $status ) {
	if ( ! post_type_exists( $type ) ) {
		return null;
	}
	$c = wp_count_posts( $type );
	return isset( $c->$status ) ? (int) $c->$status : 0;
}
function cdm_hub_new_reports() {
	if ( ! post_type_exists( 'cdm_report' ) ) {
		return null;
	}
	$q = new WP_Query( array( 'post_type' => 'cdm_report', 'post_status' => 'any', 'fields' => 'ids', 'posts_per_page' => 1, 'no_found_rows' => false, 'meta_query' => array( array( 'key' => '_cdfb_status', 'value' => 'new' ) ) ) );
	return (int) $q->found_posts;
}
function cdm_hub_open_reports() {
	if ( ! post_type_exists( 'cdm_report' ) ) {
		return null;
	}
	$q = new WP_Query( array( 'post_type' => 'cdm_report', 'post_status' => 'any', 'fields' => 'ids', 'posts_per_page' => 1, 'no_found_rows' => false, 'meta_query' => array( array( 'key' => '_cdfb_status', 'value' => array( 'new', 'confirmed', 'in_progress' ), 'compare' => 'IN' ) ) ) );
	return (int) $q->found_posts;
}
function cdm_hub_pending_members() {
	return function_exists( 'cdmm_pending_ids' ) ? count( cdmm_pending_ids() ) : null;
}
function cdm_hub_submission_types() {
	return array(
		'abyss_preset'  => array( 'Abyss presets', 'cdm-abyss-settings' ),
		'exhume_preset' => array( 'Exhume presets', 'cdm-exhume-settings' ),
		'heresy_preset' => array( 'Heresy presets', 'cdm-heresy-settings' ),
		'conjure_sound' => array( 'Conjure sounds', 'cdm-conjure-settings' ),
	);
}
function cdm_hub_pending_submissions() {
	$n = 0;
	foreach ( array_keys( cdm_hub_submission_types() ) as $t ) {
		$n += (int) cdm_hub_count_posts( $t, 'pending' );
	}
	return $n;
}
function cdm_hub_week() {
	global $wpdb;
	$out = array( 'votes' => null, 'suggestions' => null );
	if ( function_exists( 'cdmcom_t' ) ) {
		$out['votes']       = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . cdmcom_t( 'votes' ) . ' WHERE created >= UTC_TIMESTAMP() - INTERVAL 7 DAY' ); // phpcs:ignore
		$out['suggestions'] = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . cdmcom_t( 'sugg' ) . ' WHERE created >= UTC_TIMESTAMP() - INTERVAL 7 DAY' ); // phpcs:ignore
	}
	$out['members'] = count( get_users( array( 'fields' => 'ID', 'number' => 500, 'date_query' => array( array( 'after' => '7 days ago', 'inclusive' => true ) ) ) ) );
	$out['reports'] = null;
	if ( post_type_exists( 'cdm_report' ) ) {
		$q              = new WP_Query( array( 'post_type' => 'cdm_report', 'post_status' => 'any', 'fields' => 'ids', 'posts_per_page' => 1, 'date_query' => array( array( 'after' => '7 days ago' ) ) ) );
		$out['reports'] = (int) $q->found_posts;
	}
	return $out;
}
function cdm_hub_bubble( $n ) {
	return $n ? ' <span class="awaiting-mod count-' . (int) $n . '"><span class="pending-count">' . (int) $n . '</span></span>' : '';
}

/* ---------- the menu ---------- */
add_action( 'admin_menu', function () {
	$cap   = 'manage_options';
	$icon  = 'data:image/svg+xml;base64,' . base64_encode( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path fill="black" d="M4 3l2 2 2-3 2 3 2-3 2 3 2-2v4H4zM5 8h10c.6 0 1 .4 1 1v3.5c0 1.5-1 2.7-2.4 3.1V17c0 .6-.4 1-1 1H7.4c-.6 0-1-.4-1-1v-1.4C5 15.2 4 14 4 12.5V9c0-.6.4-1 1-1zm2.3 2.3a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6zm5.4 0a1.3 1.3 0 100 2.6 1.3 1.3 0 000-2.6zM10 13.2l-.9 1.5h1.8z"/></svg>' );
	$attn  = (int) cdm_hub_new_reports() + (int) cdm_hub_pending_members() + cdm_hub_pending_submissions();
	add_menu_page( 'Castle Danger', 'Castle Danger' . cdm_hub_bubble( $attn ), $cap, CDM_HUB, 'cdm_hub_dashboard', $icon, 2.5 );
	add_submenu_page( CDM_HUB, 'Castle Danger', 'Dashboard', $cap, CDM_HUB, 'cdm_hub_dashboard' );
	if ( post_type_exists( 'cdm_report' ) ) {
		add_submenu_page( CDM_HUB, 'Bug reports', 'Bug reports' . cdm_hub_bubble( cdm_hub_new_reports() ), 'edit_posts', 'edit.php?post_type=cdm_report' );
	}
	add_submenu_page( CDM_HUB, 'Members', 'Members' . cdm_hub_bubble( cdm_hub_pending_members() ), 'list_users', cdm_hub_pending_members() ? 'users.php?cdmm_status=pending' : 'users.php' );
	add_submenu_page( CDM_HUB, 'Submissions', 'Submissions' . cdm_hub_bubble( cdm_hub_pending_submissions() ), $cap, 'cdm-hub-submissions', 'cdm_hub_submissions' );
	if ( function_exists( 'cdm_sb_save_song' ) || post_type_exists( 'cdm_song' ) ) {
		add_submenu_page( CDM_HUB, 'Songbook', 'Songbook', $cap, 'admin.php?page=cdm-songbook' );
	}
	add_submenu_page( CDM_HUB, 'Castle Danger settings', 'Settings', $cap, 'cdm-hub-settings', 'cdm_hub_settings' );
	add_submenu_page( CDM_HUB, 'Castle Danger status', 'Status', $cap, 'cdm-hub-status', 'cdm_hub_status' );
}, 9 );

/* Hide the old scattered menus once everything has registered (their pages still work). */
add_action( 'admin_menu', function () {
	foreach ( array( 'edit.php?post_type=cdm_report', 'edit.php?post_type=abyss_preset', 'edit.php?post_type=exhume_preset', 'edit.php?post_type=heresy_preset', 'edit.php?post_type=conjure_sound', 'cdm-songbook' ) as $slug ) {
		remove_menu_page( $slug );
	}
	foreach ( array( 'cdm-community', 'cdm-supporters', 'cdm-discord', 'the-analyzer' ) as $slug ) {
		remove_submenu_page( 'options-general.php', $slug );
	}
	/* Hidden entries so WordPress files the submission lists under Castle Danger (keeps the menu open there). */
	global $submenu;
	/* WordPress files a list screen under the first menu that holds it; drop the old menus' own copies so Castle Danger is found. */
	foreach ( array_merge( array( 'cdm_report' ), array_keys( cdm_hub_submission_types() ) ) as $type ) {
		$key = 'edit.php?post_type=' . $type;
		if ( empty( $submenu[ $key ] ) ) {
			continue;
		}
		foreach ( $submenu[ $key ] as $i => $item ) {
			if ( isset( $item[2] ) && in_array( $item[2], array( $key, 'post-new.php?post_type=' . $type ), true ) ) {
				unset( $submenu[ $key ][ $i ] ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride
			}
		}
	}
	foreach ( array_keys( cdm_hub_submission_types() ) as $type ) {
		if ( post_type_exists( $type ) ) {
			$submenu[ CDM_HUB ][] = array( 'Submissions', 'edit_posts', 'edit.php?post_type=' . $type, '', 'cdm-hub-hidden' ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride
		}
	}
}, 9999 );
add_action( 'admin_head', function () {
	echo '<style>#toplevel_page_cdm-hub .wp-submenu li.cdm-hub-hidden{display:none}</style>';
} );

/* Keep "Castle Danger" open and highlighted on the pages it links to. */
function cdm_hub_current() {
	global $pagenow, $typenow;
	$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
	if ( 'cdm_report' === $typenow ) {
		return 'edit.php?post_type=cdm_report';
	}
	if ( isset( cdm_hub_submission_types()[ $typenow ] ) ) {
		return 'cdm-hub-submissions';
	}
	if ( 'cdm-songbook' === $page ) {
		return 'admin.php?page=cdm-songbook';
	}
	if ( in_array( $page, array( 'cdm-community', 'cdm-supporters', 'cdm-discord', 'the-analyzer', 'cdfb-settings' ), true ) ) {
		return 'cdm-hub-settings';
	}
	if ( 'users.php' === $pagenow && isset( $_GET['cdmm_status'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
		return cdm_hub_pending_members() ? 'users.php?cdmm_status=pending' : 'users.php';
	}
	return '';
}
add_filter( 'parent_file', function ( $parent ) {
	return cdm_hub_current() ? CDM_HUB : $parent;
}, 9999 );
add_filter( 'submenu_file', function ( $file ) {
	$cur = cdm_hub_current();
	return $cur ? $cur : $file;
}, 9999 );

/* ---------- shared bits ---------- */
function cdm_hub_head( $title, $sub = '' ) {
	echo '<div class="wrap cdm-hub"><h1>' . esc_html( $title ) . '</h1>';
	if ( $sub ) {
		echo '<p class="cdm-hub-sub">' . esc_html( $sub ) . '</p>';
	}
}
function cdm_hub_card( $label, $value, $url, $note = '', $alert = false ) {
	$v = null === $value ? '–' : number_format_i18n( (int) $value );
	echo '<a class="cdm-hub-card' . ( $alert && $value ? ' is-alert' : '' ) . '" href="' . esc_url( $url ) . '"><b>' . esc_html( $v ) . '</b><span>' . esc_html( $label ) . '</span>' . ( $note ? '<small>' . esc_html( $note ) . '</small>' : '' ) . '</a>';
}
add_action( 'admin_head', function () {
	$screen = get_current_screen();
	if ( ! $screen || false === strpos( (string) $screen->id, 'cdm-hub' ) ) {
		return;
	}
	echo '<style>
.cdm-hub-sub{color:#646970;font-size:14px;margin:4px 0 18px}
.cdm-hub h2{margin:28px 0 10px}
.cdm-hub-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;max-width:1100px}
.cdm-hub-card{display:flex;flex-direction:column;gap:2px;padding:14px 16px;background:#fff;border:1px solid #c3c4c7;border-left:4px solid #8c8f94;border-radius:2px;text-decoration:none;color:#1d2327}
.cdm-hub-card:hover,.cdm-hub-card:focus{border-color:#2271b1;color:#1d2327}
.cdm-hub-card b{font-size:30px;line-height:1.1;font-weight:600}
.cdm-hub-card span{font-size:13px;font-weight:600}
.cdm-hub-card small{color:#646970}
.cdm-hub-card.is-alert{border-left-color:#c8202a}
.cdm-hub-card.is-alert b{color:#c8202a}
.cdm-hub-links{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px}
.cdm-hub .widefat{max-width:1100px}
.cdm-hub .widefat td,.cdm-hub .widefat th{vertical-align:middle}
.cdm-hub-ok{color:#008a20;font-weight:600}.cdm-hub-warn{color:#c8202a;font-weight:600}
.cdm-hub-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;max-width:1100px}
.cdm-hub-set{background:#fff;border:1px solid #c3c4c7;padding:14px 16px}
.cdm-hub-set h3{margin:0 0 4px;font-size:14px}.cdm-hub-set p{margin:0 0 8px;color:#646970}
</style>';
} );

/* ---------- Dashboard ---------- */
function cdm_hub_dashboard() {
	$week = cdm_hub_week();
	cdm_hub_head( 'Castle Danger', 'Everything that needs you, and how the site is doing this week.' );
	echo '<div class="cdm-hub-links">'
		. '<a class="button" href="' . esc_url( home_url( '/' ) ) . '">View site</a>'
		. '<a class="button" href="' . esc_url( home_url( '/reports/' ) ) . '">Reports page</a>'
		. '<a class="button" href="' . esc_url( admin_url( 'post-new.php' ) ) . '">New Liner Note</a>'
		. '<a class="button" href="' . esc_url( admin_url( 'options-general.php?page=updraftplus' ) ) . '">Backups</a>'
		. '</div>';

	echo '<h2>Needs attention</h2><div class="cdm-hub-cards">';
	cdm_hub_card( 'New bug reports', cdm_hub_new_reports(), admin_url( 'edit.php?post_type=cdm_report' ), cdm_hub_open_reports() . ' open in total', true );
	cdm_hub_card( 'Members waiting for approval', cdm_hub_pending_members(), admin_url( 'users.php?cdmm_status=pending' ), '', true );
	cdm_hub_card( 'Preset and sound submissions', cdm_hub_pending_submissions(), admin_url( 'admin.php?page=cdm-hub-submissions' ), 'waiting for review', true );
	echo '</div>';

	echo '<h2>Last 7 days</h2><div class="cdm-hub-cards">';
	cdm_hub_card( 'Votes on apps', $week['votes'], home_url( '/reports/#community' ) );
	cdm_hub_card( 'Suggestions', $week['suggestions'], home_url( '/reports/#community' ) );
	cdm_hub_card( 'New accounts', $week['members'], admin_url( 'users.php' ) );
	cdm_hub_card( 'Bug reports', $week['reports'], admin_url( 'edit.php?post_type=cdm_report' ) );
	echo '</div>';

	echo '<h2>Liner Notes</h2>';
	$next = get_posts( array( 'post_status' => 'future', 'numberposts' => 3, 'orderby' => 'date', 'order' => 'ASC' ) );
	$last = get_posts( array( 'post_status' => 'publish', 'numberposts' => 3 ) );
	$drafts = get_posts( array( 'post_status' => 'draft', 'numberposts' => 5 ) );
	echo '<table class="widefat striped"><tbody>';
	foreach ( $next as $p ) {
		echo '<tr><td><strong>Scheduled</strong></td><td><a href="' . esc_url( get_edit_post_link( $p ) ) . '">' . esc_html( get_the_title( $p ) ) . '</a></td><td>' . esc_html( get_date_from_gmt( $p->post_date_gmt, 'M j, g:i a' ) ) . '</td></tr>';
	}
	foreach ( $drafts as $p ) {
		echo '<tr><td>Draft</td><td><a href="' . esc_url( get_edit_post_link( $p ) ) . '">' . esc_html( get_the_title( $p ) ? get_the_title( $p ) : '(no title)' ) . '</a></td><td>Last edited ' . esc_html( get_the_modified_date( 'M j', $p ) ) . '</td></tr>';
	}
	foreach ( $last as $p ) {
		echo '<tr><td>Published</td><td><a href="' . esc_url( get_permalink( $p ) ) . '">' . esc_html( get_the_title( $p ) ) . '</a></td><td>' . esc_html( get_the_date( 'M j', $p ) ) . '</td></tr>';
	}
	echo '</tbody></table>';

	$issues = cdm_hub_status_issues();
	echo '<h2>Site status</h2><p>' . ( $issues ? '<span class="cdm-hub-warn">' . esc_html( count( $issues ) . ' thing' . ( 1 === count( $issues ) ? '' : 's' ) . ' to look at.' ) . '</span> ' : '<span class="cdm-hub-ok">All good.</span> ' ) . '<a href="' . esc_url( admin_url( 'admin.php?page=cdm-hub-status' ) ) . '">See Status</a></p>';
	echo '</div>';
}

/* ---------- Submissions ---------- */
function cdm_hub_submissions() {
	cdm_hub_head( 'Submissions', 'Presets and sounds members have shared from Castle Danger Studio and Conjure. Approve one and it appears for everyone.' );
	echo '<table class="widefat striped"><thead><tr><th>Instrument</th><th>Waiting for review</th><th>Approved</th><th></th></tr></thead><tbody>';
	foreach ( cdm_hub_submission_types() as $type => $info ) {
		if ( ! post_type_exists( $type ) ) {
			continue;
		}
		$pending = cdm_hub_count_posts( $type, 'pending' );
		echo '<tr><td><strong>' . esc_html( $info[0] ) . '</strong></td>'
			. '<td>' . ( $pending ? '<span class="cdm-hub-warn">' . (int) $pending . '</span>' : '0' ) . '</td>'
			. '<td>' . (int) cdm_hub_count_posts( $type, 'publish' ) . '</td>'
			. '<td><a class="button button-primary" href="' . esc_url( admin_url( 'edit.php?post_status=pending&post_type=' . $type ) ) . '">Review</a> '
			. '<a class="button" href="' . esc_url( admin_url( 'edit.php?post_type=' . $type ) ) . '">All</a> '
			. '<a class="button" href="' . esc_url( admin_url( 'edit.php?post_type=' . $type . '&page=' . $info[1] ) ) . '">Settings</a></td></tr>';
	}
	echo '</tbody></table></div>';
}

/* ---------- Settings ---------- */
function cdm_hub_settings() {
	cdm_hub_head( 'Settings', 'Every Castle Danger settings page in one place.' );
	$items = array(
		array( 'Bug tracker', 'Products in the report form, notification email and spam protection.', 'edit.php?post_type=cdm_report&page=cdfb-settings', post_type_exists( 'cdm_report' ) ),
		array( 'Community', 'Member votes and suggestions on each app: blocked words, hide or delete suggestions.', 'options-general.php?page=cdm-community', function_exists( 'cdmcom_t' ) ),
		array( 'Supporters', 'Buy Me a Coffee thanks in the scrolling tapes: webhook secret and the names shown.', 'options-general.php?page=cdm-supporters', defined( 'CDMS_OPT' ) ),
		array( 'Discord', 'Which posts are announced in your Discord channel.', 'options-general.php?page=cdm-discord', defined( 'CDM_DISCORD_OPT' ) ),
		array( 'The Analyzer', 'The song-analysis app\'s settings.', 'options-general.php?page=the-analyzer', true ),
		array( 'Abyss presets', 'How shared Abyss presets are reviewed.', 'edit.php?post_type=abyss_preset&page=cdm-abyss-settings', post_type_exists( 'abyss_preset' ) ),
		array( 'Exhume presets', 'How shared Exhume presets are reviewed.', 'edit.php?post_type=exhume_preset&page=cdm-exhume-settings', post_type_exists( 'exhume_preset' ) ),
		array( 'Heresy presets', 'How shared Heresy presets are reviewed.', 'edit.php?post_type=heresy_preset&page=cdm-heresy-settings', post_type_exists( 'heresy_preset' ) ),
		array( 'Conjure sound library', 'The shared Conjure sound library.', 'edit.php?post_type=conjure_sound&page=cdm-conjure-settings', post_type_exists( 'conjure_sound' ) ),
		array( 'RelicWary', 'The guitar collection app (its own menu).', 'admin.php?page=cdmc-vault', true ),
		array( 'Site look', 'The site\'s CSS lives in files in the Castle Danger Site plugin (css folder), one per area. Divi > Theme Options > Custom CSS stays empty.', '', true ),
	);
	echo '<div class="cdm-hub-grid">';
	foreach ( $items as $i ) {
		if ( ! $i[3] ) {
			continue;
		}
		echo '<div class="cdm-hub-set"><h3>' . esc_html( $i[0] ) . '</h3><p>' . esc_html( $i[1] ) . '</p>' . ( $i[2] ? '<a class="button" href="' . esc_url( admin_url( $i[2] ) ) . '">Open</a>' : '' ) . '</div>';
	}
	echo '</div></div>';
}

/* ---------- Status ---------- */
function cdm_hub_status_issues() {
	$issues = array();
	if ( ! function_exists( 'get_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}
	$all = get_plugins();
	foreach ( cdm_site_own_plugins() as $file ) {
		if ( isset( $all[ $file ] ) && ! is_plugin_active( $file ) ) {
			$issues[] = $all[ $file ]['Name'] . ' is installed but switched off.';
		}
	}
	$css = function_exists( 'wp_get_custom_css' ) ? trim( preg_replace( '~/\*.*?\*/~s', '', (string) wp_get_custom_css() ) ) : '';
	if ( '' !== $css ) {
		$issues[] = 'Divi > Theme Options > Custom CSS has rules in it again (' . size_format( strlen( $css ) ) . '). Move them into the Castle Danger Site css files.';
	}
	$last = get_option( 'updraft_last_backup' );
	$when = is_array( $last ) && ! empty( $last['backup_time'] ) ? (int) $last['backup_time'] : 0;
	if ( ! $when || time() - $when > 8 * DAY_IN_SECONDS ) {
		$issues[] = 'No backup in the last 8 days.';
	}
	return $issues;
}
function cdm_hub_status() {
	if ( ! function_exists( 'get_plugins' ) ) {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';
	}
	cdm_hub_head( 'Status', 'Every Castle Danger plugin on the site, and a few checks that keep things tidy.' );
	$issues = cdm_hub_status_issues();
	echo '<h2>Checks</h2>';
	if ( $issues ) {
		echo '<ul>';
		foreach ( $issues as $i ) {
			echo '<li class="cdm-hub-warn">' . esc_html( $i ) . '</li>';
		}
		echo '</ul>';
	} else {
		echo '<p class="cdm-hub-ok">All good: every Castle Danger plugin is on, the Divi Custom CSS box is empty and there is a recent backup.</p>';
	}
	$last = get_option( 'updraft_last_backup' );
	if ( is_array( $last ) && ! empty( $last['backup_time'] ) ) {
		echo '<p>Last backup: ' . esc_html( wp_date( 'M j, Y g:i a', (int) $last['backup_time'] ) ) . ' (' . esc_html( human_time_diff( (int) $last['backup_time'] ) ) . ' ago).</p>';
	}
	$files = function_exists( 'cdm_site_css_files' ) ? cdm_site_css_files() : array();
	$size  = 0;
	foreach ( $files as $f ) {
		$size += filesize( $f );
	}
	echo '<p>Site CSS: ' . count( $files ) . ' files, ' . esc_html( size_format( $size ) ) . ', in wp-content/plugins/cdm-site/css.</p>';

	echo '<h2>Castle Danger plugins</h2><table class="widefat striped"><thead><tr><th>Plugin</th><th>Version</th><th>Folder</th><th>State</th></tr></thead><tbody>';
	$all = get_plugins();
	$own = cdm_site_own_plugins();
	uasort( $all, function ( $a, $b ) {
		return strcasecmp( $a['Name'], $b['Name'] );
	} );
	foreach ( $all as $file => $p ) {
		if ( ! in_array( $file, $own, true ) ) {
			continue;
		}
		$on = is_plugin_active( $file );
		echo '<tr><td><strong>' . esc_html( $p['Name'] ) . '</strong></td><td>' . esc_html( $p['Version'] ) . '</td><td><code>' . esc_html( dirname( $file ) ) . '</code></td><td>' . ( $on ? '<span class="cdm-hub-ok">On</span>' : '<span class="cdm-hub-warn">Off</span>' ) . '</td></tr>';
	}
	echo '</tbody></table>';
	$other = array_diff( array_keys( $all ), $own );
	echo '<h2>Other plugins</h2><p>';
	$names = array();
	foreach ( $other as $file ) {
		$names[] = $all[ $file ]['Name'] . ' ' . $all[ $file ]['Version'] . ( is_plugin_active( $file ) ? '' : ' (off)' );
	}
	echo esc_html( implode( ' · ', $names ) ) . '</p></div>';
}
