<?php
/**
 * Plugin Name:       Songbook (Castle Danger Music)
 * Description:       A library of public-domain guitar pieces shown on the staff with chords, two-voice notation, optional tab and metronome playback. Songs live in the site database; add more from Songbook in the admin menu. Shortcode: [cdm_songbook].
 * Version: 2.0.0
 * Update URI: false
 * Requires at least: 5.8
 * Requires PHP:      7.2
 * Author:            Castle Danger Music Company
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       cdm-songbook
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CDM_SB_VERSION', '1.3.2' );
define( 'CDM_SB_DB_VERSION', '1' );
define( 'CDM_SB_PATH', plugin_dir_path( __FILE__ ) );

/** Cache-busting version: plugin version plus the file's modification time. */
function cdm_sb_asset_ver( $file ) {
	$path = CDM_SB_PATH . $file;
	return file_exists( $path ) ? CDM_SB_VERSION . '.' . filemtime( $path ) : CDM_SB_VERSION;
}

function cdm_sb_table() {
	global $wpdb;
	return $wpdb->prefix . 'cdm_songbook_songs';
}

function cdm_sb_levels() {
	return array( 1 => 'Beginner', 2 => 'Intermediate', 3 => 'Advanced' );
}

function cdm_sb_styles() {
	return array(
		'classical' => 'Classical',
		'folk'      => 'Folk & Traditional',
		'holiday'   => 'Hymns & Holiday',
		'kids'      => 'Children’s Songs',
	);
}

/* ------------------------------------------------------------------ */
/* Database                                                            */
/* ------------------------------------------------------------------ */

function cdm_sb_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$table   = cdm_sb_table();
	$charset = $wpdb->get_charset_collate();
	$sql     = "CREATE TABLE $table (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		slug varchar(120) NOT NULL,
		title varchar(200) NOT NULL,
		composer varchar(200) NOT NULL DEFAULT '',
		year varchar(80) NOT NULL DEFAULT '',
		level tinyint(1) NOT NULL DEFAULT 1,
		style varchar(30) NOT NULL DEFAULT 'folk',
		key_fifths tinyint(2) NOT NULL DEFAULT 0,
		ts varchar(10) NOT NULL DEFAULT '4/4',
		bpm smallint(4) NOT NULL DEFAULT 80,
		about text NOT NULL,
		notes longtext NOT NULL,
		source varchar(40) NOT NULL DEFAULT 'manual',
		source_ref varchar(255) NOT NULL DEFAULT '',
		status varchar(12) NOT NULL DEFAULT 'publish',
		sort int(11) NOT NULL DEFAULT 0,
		created datetime NULL DEFAULT NULL,
		updated datetime NULL DEFAULT NULL,
		PRIMARY KEY  (id),
		UNIQUE KEY slug (slug),
		KEY status (status)
	) $charset;";
	dbDelta( $sql );

	// Seed the starter library once.
	if ( ! get_option( 'cdm_sb_seeded' ) ) {
		$file = CDM_SB_PATH . 'data/seed.json';
		$rows = file_exists( $file ) ? json_decode( file_get_contents( $file ), true ) : array(); // phpcs:ignore WordPress.WP.AlternativeFunctions
		if ( is_array( $rows ) ) {
			foreach ( $rows as $row ) {
				$row['source'] = 'castle-danger';
				cdm_sb_save_song( $row );
			}
		}
		update_option( 'cdm_sb_seeded', 1, false );
	}
	update_option( 'cdm_sb_db_version', CDM_SB_DB_VERSION, false );
}
register_activation_hook( __FILE__, 'cdm_sb_install' );

/** Upgrades by zip upload don't run the activation hook, so check on load. */
function cdm_sb_maybe_install() {
	if ( get_option( 'cdm_sb_db_version' ) !== CDM_SB_DB_VERSION ) {
		cdm_sb_install();
	}
}
add_action( 'plugins_loaded', 'cdm_sb_maybe_install' );

/** Valid note codes: bar lines, rests and pitches with a duration (see readme). */
function cdm_sb_valid_notes( $notes ) {
	$tokens = preg_split( '/\s+/', trim( $notes ) );
	if ( ! $tokens || '' === $tokens[0] ) {
		return new WP_Error( 'empty', 'The song has no notes.' );
	}
	$voices = 0;
	foreach ( $tokens as $i => $t ) {
		if ( '|' === $t ) {
			continue;
		}
		if ( '&' === $t ) {
			if ( ++$voices > 1 ) {
				return new WP_Error( 'voices', 'Only two voices are supported (one "&").' );
			}
			continue;
		}
		if ( ! preg_match( '/^(r|x|[A-G](#|b|n)?[0-9](\+[A-G](#|b|n)?[0-9]){0,5})\/[whqes](\.|3)?~?$/', $t ) ) {
			return new WP_Error( 'bad_token', sprintf( 'Note %d ("%s") isn’t a valid note code.', $i + 1, $t ) );
		}
	}
	return true;
}

/** Clean a song record from user input. Returns array or WP_Error. */
function cdm_sb_clean_song( $in ) {
	$levels = cdm_sb_levels();
	$styles = cdm_sb_styles();
	$s      = array();
	$s['title'] = isset( $in['title'] ) ? sanitize_text_field( wp_unslash( $in['title'] ) ) : '';
	if ( '' === $s['title'] ) {
		return new WP_Error( 'title', 'A title is required.' );
	}
	$s['composer']   = isset( $in['composer'] ) ? sanitize_text_field( wp_unslash( $in['composer'] ) ) : '';
	$s['year']       = isset( $in['year'] ) ? sanitize_text_field( wp_unslash( $in['year'] ) ) : '';
	$s['level']      = isset( $in['level'], $levels[ (int) $in['level'] ] ) ? (int) $in['level'] : 1;
	$s['style']      = isset( $in['style'], $styles[ $in['style'] ] ) ? $in['style'] : 'folk';
	$s['key_fifths'] = isset( $in['key_fifths'] ) ? max( -7, min( 7, (int) $in['key_fifths'] ) ) : 0;
	$ts              = isset( $in['ts'] ) ? sanitize_text_field( wp_unslash( $in['ts'] ) ) : '4/4';
	$s['ts']         = preg_match( '/^(1[0-2]|[1-9])\/(2|4|8|16)$/', $ts ) ? $ts : '4/4';
	$s['bpm']        = isset( $in['bpm'] ) ? max( 30, min( 220, (int) $in['bpm'] ) ) : 80;
	$s['about']      = isset( $in['about'] ) ? sanitize_textarea_field( wp_unslash( $in['about'] ) ) : '';
	$notes           = isset( $in['notes'] ) ? preg_replace( '/\s+/', ' ', trim( wp_unslash( $in['notes'] ) ) ) : '';
	$ok              = cdm_sb_valid_notes( $notes );
	if ( is_wp_error( $ok ) ) {
		return $ok;
	}
	$s['notes']      = $notes;
	$s['source']     = isset( $in['source'] ) ? sanitize_key( $in['source'] ) : 'manual';
	$s['source_ref'] = isset( $in['source_ref'] ) ? esc_url_raw( wp_unslash( $in['source_ref'] ) ) : '';
	$s['status']     = ( isset( $in['status'] ) && 'hidden' === $in['status'] ) ? 'hidden' : 'publish';
	if ( isset( $in['sort'] ) ) {
		$s['sort'] = (int) $in['sort'];
	}
	if ( isset( $in['slug'] ) && '' !== $in['slug'] ) {
		$s['slug'] = sanitize_title( wp_unslash( $in['slug'] ) );
	}
	return $s;
}

/** Insert or update a song. $id = 0 inserts. Returns the row id or WP_Error. */
function cdm_sb_save_song( $in, $id = 0 ) {
	global $wpdb;
	$s = cdm_sb_clean_song( $in );
	if ( is_wp_error( $s ) ) {
		return $s;
	}
	$table = cdm_sb_table();
	$now   = current_time( 'mysql' );
	if ( $id ) {
		unset( $s['slug'] );
		$s['updated'] = $now;
		$wpdb->update( $table, $s, array( 'id' => (int) $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return (int) $id;
	}
	$base = ! empty( $s['slug'] ) ? $s['slug'] : sanitize_title( remove_accents( $s['title'] ) );
	$slug = $base;
	$n    = 2;
	while ( $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $table WHERE slug = %s", $slug ) ) ) { // phpcs:ignore
		$slug = $base . '-' . $n++;
	}
	$s['slug']    = $slug;
	$s['created'] = $now;
	$s['updated'] = $now;
	if ( ! isset( $s['sort'] ) ) {
		$s['sort'] = (int) $wpdb->get_var( "SELECT COALESCE(MAX(sort),0)+1 FROM $table" ); // phpcs:ignore
	}
	$ok = $wpdb->insert( $table, $s ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	return $ok ? (int) $wpdb->insert_id : new WP_Error( 'db', 'The song couldn’t be saved.' );
}

function cdm_sb_get_songs( $only_published = true ) {
	global $wpdb;
	$table = cdm_sb_table();
	$where = $only_published ? "WHERE status = 'publish'" : '';
	$rows  = $wpdb->get_results( "SELECT * FROM $table $where ORDER BY level ASC, sort ASC, title ASC", ARRAY_A ); // phpcs:ignore
	return $rows ? $rows : array();
}

/* ------------------------------------------------------------------ */
/* Front end                                                           */
/* ------------------------------------------------------------------ */

function cdm_sb_register_assets() {
	wp_register_style( 'cdm-sb-fonts', 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&family=Noto+Music&display=swap', array(), null );
	wp_register_script( 'cdm-sb-core', plugins_url( 'assets/songbook-core.js', __FILE__ ), array(), cdm_sb_asset_ver( 'assets/songbook-core.js' ), true );
	wp_register_script( 'cdm-sb-app', plugins_url( 'assets/songbook.js', __FILE__ ), array( 'cdm-sb-core' ), cdm_sb_asset_ver( 'assets/songbook.js' ), true );
	wp_register_script( 'cdm-sb-theme', plugins_url( 'assets/songbook-theme.js', __FILE__ ), array( 'cdm-sb-app' ), cdm_sb_asset_ver( 'assets/songbook-theme.js' ), true );
}
add_action( 'wp_enqueue_scripts', 'cdm_sb_register_assets' );
add_action( 'admin_enqueue_scripts', 'cdm_sb_register_assets', 5 );

/** The app's markup (inside the host's <template>). */
function cdm_sb_markup( $heading = 'Songbook' ) {
	ob_start();
	include CDM_SB_PATH . 'templates/app.php';
	return ob_get_clean();
}

/**
 * [cdm_songbook title="no" level="1" style="folk" song="ode-to-joy"]
 * title="no" hides the app's own title and intro (use it on project pages).
 * level / style preset the filters; song picks the first song shown.
 */
function cdm_sb_shortcode( $atts ) {
	static $rendered = false;
	if ( $rendered ) {
		return ''; // One Songbook per page.
	}
	$rendered = true;

	$atts = shortcode_atts( array( 'title' => 'yes', 'level' => '', 'style' => '', 'song' => '' ), $atts, 'cdm_songbook' );
	wp_enqueue_style( 'cdm-sb-fonts' );
	wp_enqueue_script( 'cdm-sb-core' );
	wp_enqueue_script( 'cdm-sb-app' );
	wp_enqueue_script( 'cdm-sb-theme' );

	$raw        = trim( sanitize_text_field( $atts['title'] ) );
	$show_title = ( '' === $raw || 'no' === strtolower( $raw ) ) ? 'no' : 'yes';
	$heading    = ( 'yes' === strtolower( $raw ) || 'no' === $show_title ) ? 'Songbook' : $raw;
	$level      = in_array( (string) $atts['level'], array( '1', '2', '3' ), true ) ? $atts['level'] : '';
	$styles     = cdm_sb_styles();
	$style      = isset( $styles[ $atts['style'] ] ) ? $atts['style'] : '';
	$song       = sanitize_title( $atts['song'] );

	$keep  = array( 'slug', 'title', 'composer', 'year', 'level', 'style', 'key_fifths', 'ts', 'bpm', 'about', 'notes' );
	$songs = array();
	foreach ( cdm_sb_get_songs( true ) as $r ) {
		$songs[] = array_intersect_key( $r, array_flip( $keep ) );
	}
	$json = wp_json_encode( $songs, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE );

	return '<!-- Songbook v' . esc_attr( CDM_SB_VERSION ) . ' -->'
		. '<div class="cdm-songbook" data-cdm-app="songbook" data-version="' . esc_attr( CDM_SB_VERSION ) . '" data-title="' . esc_attr( $show_title ) . '"'
		. ( $level ? ' data-level="' . esc_attr( $level ) . '"' : '' )
		. ( $style ? ' data-style="' . esc_attr( $style ) . '"' : '' )
		. ( $song ? ' data-song="' . esc_attr( $song ) . '"' : '' ) . '>'
		. '<script type="application/json" class="cdm-sb-data">' . $json . '</script>'
		. '<template>' . cdm_sb_markup( $heading ) . '</template>'
		. '<noscript>Songbook needs JavaScript to run.</noscript></div>';
}
add_shortcode( 'cdm_songbook', 'cdm_sb_shortcode' );
add_shortcode( 'songbook', 'cdm_sb_shortcode' );

/* ------------------------------------------------------------------ */
/* Admin screen                                                        */
/* ------------------------------------------------------------------ */

function cdm_sb_admin_menu() {
	add_menu_page( 'Songbook', 'Songbook', 'manage_options', 'cdm-songbook', 'cdm_sb_admin_page', 'dashicons-playlist-audio', 58 );
}
add_action( 'admin_menu', 'cdm_sb_admin_menu' );

function cdm_sb_admin_assets( $hook ) {
	if ( 'toplevel_page_cdm-songbook' !== $hook ) {
		return;
	}
	wp_enqueue_style( 'cdm-sb-fonts' );
	wp_enqueue_style( 'cdm-sb-admin', plugins_url( 'assets/admin.css', __FILE__ ), array(), cdm_sb_asset_ver( 'assets/admin.css' ) );
	wp_enqueue_script( 'cdm-sb-abc', plugins_url( 'assets/songbook-abc.js', __FILE__ ), array(), cdm_sb_asset_ver( 'assets/songbook-abc.js' ), true );
	wp_enqueue_script( 'cdm-sb-midi', plugins_url( 'assets/songbook-midi.js', __FILE__ ), array(), cdm_sb_asset_ver( 'assets/songbook-midi.js' ), true );
	wp_enqueue_script( 'cdm-sb-app' );
	wp_enqueue_script( 'cdm-sb-theme' );
	wp_enqueue_script( 'cdm-sb-admin', plugins_url( 'assets/admin.js', __FILE__ ), array( 'cdm-sb-core', 'cdm-sb-abc', 'cdm-sb-midi', 'cdm-sb-app', 'cdm-sb-theme' ), cdm_sb_asset_ver( 'assets/admin.js' ), true );
	wp_localize_script(
		'cdm-sb-admin',
		'CDM_SB',
		array(
			'ajax'   => admin_url( 'admin-ajax.php' ),
			'nonce'  => wp_create_nonce( 'cdm_sb_admin' ),
			'songs'  => cdm_sb_get_songs( false ),
			'levels' => cdm_sb_levels(),
			'styles' => cdm_sb_styles(),
		)
	);
}
add_action( 'admin_enqueue_scripts', 'cdm_sb_admin_assets' );

function cdm_sb_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap cdm-sb-admin">
		<h1 class="wp-heading-inline">Songbook</h1>
		<button type="button" class="page-title-action" id="sb-new">Add song by hand</button>
		<hr class="wp-header-end">
		<p class="cdm-sb-intro">Songs here appear in the <code>[cdm_songbook]</code> app. Browse the Mutopia Project’s classical guitar catalog or The Session’s folk tunes, paste ABC notation from anywhere, or write a song in note codes. Every import shows the real app preview before you save it.</p>

		<nav class="nav-tab-wrapper" id="sb-tabs">
			<a href="#library" class="nav-tab nav-tab-active" data-tab="library">Library</a>
			<a href="#find" class="nav-tab" data-tab="find">Add from sources</a>
			<a href="#abc" class="nav-tab" data-tab="abc">Paste ABC</a>
		</nav>

		<section class="sb-tab" id="tab-library">
			<div class="sb-toolbar">
				<input type="search" id="sb-filter" class="regular-text" placeholder="Filter by title or composer…" aria-label="Filter your songs">
				<select id="sb-f-level" aria-label="Level"><option value="">All levels</option></select>
				<select id="sb-f-style" aria-label="Style"><option value="">All styles</option></select>
				<select id="sb-f-source" aria-label="Source"><option value="">All sources</option><option value="castle-danger">Starter set</option><option value="thesession">The Session</option><option value="mutopia">Mutopia</option><option value="abc">Pasted ABC</option><option value="manual">By hand</option></select>
				<select id="sb-f-shown" aria-label="Shown"><option value="">Shown and hidden</option><option value="publish">Shown only</option><option value="hidden">Hidden only</option></select>
				<span id="sb-libcount" class="sb-muted"></span>
			</div>
			<table class="widefat striped sb-table">
				<thead><tr><th>Title</th><th>Composer</th><th>Level</th><th>Style</th><th>Key · Time</th><th>Bars</th><th>Source</th><th>Shown</th><th></th></tr></thead>
				<tbody id="sb-lib"></tbody>
			</table>
		</section>

		<section class="sb-tab" id="tab-find" hidden>
			<div class="sb-sources" role="group" aria-label="Source">
				<button type="button" class="button sb-src" data-src="mutopia" aria-pressed="true">Mutopia Project <span class="sb-muted">classical guitar</span></button>
				<button type="button" class="button sb-src" data-src="session" aria-pressed="false">The Session <span class="sb-muted">folk tunes</span></button>
			</div>

			<div class="sb-srcpane" id="src-mutopia">
				<p class="description">The Mutopia Project (mutopiaproject.org) publishes free classical sheet music. Its guitar section has several hundred solo pieces by Sor, Carcassi, Giuliani, Aguado, Carulli, Tárrega and others. Pieces are public domain or Creative Commons; the license is kept in each song’s notes. The import keeps every voice: the melody and chords with stems up and the bass with stems down. You can switch to one voice or the top line only, and preview before saving.</p>
				<div class="sb-toolbar">
					<button type="button" class="button" id="mu-refresh">Load catalog</button>
					<span id="mu-stat" class="sb-muted"></span>
				</div>
				<div class="sb-toolbar" id="mu-filters" hidden>
					<input type="search" id="mu-q" class="regular-text" placeholder="Filter by title, composer or opus…" aria-label="Filter">
					<select id="mu-composer" aria-label="Composer"><option value="">All composers</option></select>
					<select id="mu-style" aria-label="Style"><option value="">All periods</option></select>
					<select id="mu-license" aria-label="License"><option value="">Any license</option><option value="pd">Public domain only</option><option value="cc">Creative Commons</option></select>
					<label><input type="checkbox" id="mu-hide"> Hide ones in my library</label>
					<span id="mu-count" class="sb-muted"></span>
				</div>
				<table class="widefat striped sb-table" id="mu-wrap" hidden>
					<thead><tr><th>Piece</th><th>Composer</th><th>Opus</th><th>Period</th><th>License</th><th>In your library</th><th></th></tr></thead>
					<tbody id="mu-list"></tbody>
				</table>
				<p><button type="button" class="button" id="mu-more" hidden>Show more</button></p>
			</div>

			<div class="sb-srcpane" id="src-session" hidden>
				<p class="description">The Session (thesession.org) is a free community database of traditional tunes, mostly Irish and Scottish. Leave the box empty to browse the most popular tunes, or pick a tune type. Check that a tune is traditional before you publish it.</p>
				<form id="sb-search" class="sb-toolbar">
					<input type="search" id="sb-q" class="regular-text" placeholder="Tune name (optional)" aria-label="Tune name">
					<select id="sb-type" aria-label="Tune type"><option value="">All types</option><option>waltz</option><option>polka</option><option>march</option><option>jig</option><option>reel</option><option>hornpipe</option><option>slip jig</option><option>slide</option><option>barndance</option><option>strathspey</option><option>mazurka</option><option>three-two</option></select>
					<label><input type="checkbox" id="sb-hide"> Hide ones in my library</label>
					<button class="button button-primary" type="submit">Show tunes</button>
					<span id="sb-searchstat" class="sb-muted"></span>
				</form>
				<div id="sb-inlib"></div>
				<table class="widefat striped sb-table" id="sb-results-wrap" hidden>
					<thead><tr><th>Tune</th><th>Type</th><th>In your library</th><th></th></tr></thead>
					<tbody id="sb-results"></tbody>
				</table>
				<p class="sb-pager"><button type="button" class="button" id="sb-prev" hidden>‹ Previous page</button> <button type="button" class="button" id="sb-next" hidden>Next page ›</button></p>
			</div>
		</section>

		<section class="sb-tab" id="tab-abc" hidden>
			<p class="description">Paste one tune in ABC notation (from abcnotation.com, Mutopia, a book or your own). Header lines like <code>T:</code>, <code>M:</code>, <code>L:</code> and <code>K:</code> are read. Chords like <code>[CEG]</code> and triplets are kept; grace notes and ornaments are dropped.</p>
			<textarea id="sb-abc" rows="12" class="large-text code" placeholder="X:1&#10;T:Tune title&#10;M:3/4&#10;L:1/8&#10;K:G&#10;D2|G4 B2|..."></textarea>
			<p><button class="button button-primary" id="sb-abc-go">Convert and preview</button> <span id="sb-abcstat" class="sb-muted"></span></p>
		</section>

		<div class="sb-modal" id="sb-editor" hidden>
			<div class="sb-modal-box" role="dialog" aria-modal="true" aria-labelledby="sb-ed-title">
				<div class="sb-modal-head"><h2 id="sb-ed-title">Song</h2><button type="button" class="button-link sb-close" aria-label="Close">✕</button></div>
				<div class="sb-ed-grid">
					<div class="sb-ed-form">
						<label>Title<input type="text" id="ed-title" class="widefat"></label>
						<div class="sb-2"><label>Composer<input type="text" id="ed-composer" class="widefat"></label><label>Year or era<input type="text" id="ed-year" class="widefat"></label></div>
						<div class="sb-3"><label>Level<select id="ed-level"></select></label><label>Style<select id="ed-style"></select></label><label>Shown in app<select id="ed-status"><option value="publish">Yes</option><option value="hidden">No (hidden)</option></select></label></div>
						<div class="sb-3"><label>Key signature<select id="ed-key"></select></label><label>Time signature<select id="ed-ts"><option>2/4</option><option>3/4</option><option>4/4</option><option>2/2</option><option>3/2</option><option>3/8</option><option>6/8</option><option>9/8</option><option>12/8</option></select></label><label>Tempo<input type="number" id="ed-bpm" min="30" max="220"></label></div>
						<label>About (one or two sentences shown under the title)<textarea id="ed-about" rows="2" class="widefat"></textarea></label>
						<label>Notes <span class="sb-muted">(written pitch / length, “|” between bars)</span><textarea id="ed-notes" rows="7" class="widefat code"></textarea></label>
						<div class="sb-oct" id="ed-octrow" hidden>Imported octave: <button type="button" class="button" id="ed-down">Octave down</button> <button type="button" class="button" id="ed-up">Octave up</button></div>
						<div class="sb-midiopts" id="ed-midirow" hidden>
							<label>Notes to keep<select id="ed-mode"><option value="two">Everything: melody and chords + bass</option><option value="chords">Everything in one voice</option><option value="melody">Top line only</option></select></label>
							<label>Part<select id="ed-track"><option value="all">All parts</option></select></label>
							<label>Pickup<select id="ed-pickup"><option value="0">None</option><option value="0.25">1 sixteenth</option><option value="0.5">1 eighth</option><option value="0.75">Dotted eighth</option><option value="1">1 quarter</option><option value="1.5">Dotted quarter</option><option value="2">2 quarters</option><option value="3">3 quarters</option></select></label>
						</div>
						<details class="sb-help"><summary>Note code help</summary><p><code>E4/q</code> = E above middle C (as written for guitar), quarter note. Lengths: <code>w</code> whole, <code>h</code> half, <code>q</code> quarter, <code>e</code> eighth, <code>s</code> sixteenth; add <code>.</code> for dotted, <code>3</code> for a triplet (<code>E4/e3 F4/e3 G4/e3</code> = three in the time of two) and <code>~</code> to tie to the next note. Sharps and flats: <code>F#4</code>, <code>Bb3</code>. Rests: <code>r/q</code>; <code>x/q</code> is a hidden rest that only fills time. Chords join notes with <code>+</code>: <code>E3+B3+G4/q</code>. For two voices, write the melody, then <code>&amp;</code>, then the bass with the same bar lines: <code>E5/h B4/h | … &amp; E3/w | …</code>. The melody gets stems up and the bass stems down. Write every accidental the note actually has; the app works out which ones to print from the key signature.</p></details>
					</div>
					<div class="sb-ed-side">
						<div id="ed-check" class="sb-check"></div>
						<div class="sb-preview-wrap"><div id="ed-preview"></div></div>
					</div>
				</div>
				<div class="sb-modal-foot"><span id="ed-src" class="sb-muted"></span><span><button type="button" class="button" id="ed-refresh">Update preview</button> <button type="button" class="button button-primary" id="ed-save">Save song</button></span></div>
			</div>
		</div>
		<script type="text/html" id="cdm-sb-markup"><?php echo cdm_sb_markup( 'Songbook' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></script>
	</div>
	<?php
}

/* ------------------------------------------------------------------ */
/* Admin AJAX                                                          */
/* ------------------------------------------------------------------ */

function cdm_sb_ajax_guard() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( array( 'message' => 'Not allowed.' ), 403 );
	}
	check_ajax_referer( 'cdm_sb_admin', 'nonce' );
}

function cdm_sb_ajax_save() {
	cdm_sb_ajax_guard();
	$id  = isset( $_POST['id'] ) ? (int) $_POST['id'] : 0;
	$in  = isset( $_POST['song'] ) ? json_decode( wp_unslash( $_POST['song'] ), true ) : null; // phpcs:ignore
	if ( ! is_array( $in ) ) {
		wp_send_json_error( array( 'message' => 'Missing song.' ) );
	}
	// json_decode already removed slashes; clean functions call wp_unslash, so re-add.
	$in  = wp_slash( $in );
	$res = cdm_sb_save_song( $in, $id );
	if ( is_wp_error( $res ) ) {
		wp_send_json_error( array( 'message' => $res->get_error_message() ) );
	}
	wp_send_json_success( array( 'id' => $res, 'songs' => cdm_sb_get_songs( false ) ) );
}
add_action( 'wp_ajax_cdm_sb_save', 'cdm_sb_ajax_save' );

function cdm_sb_ajax_delete() {
	cdm_sb_ajax_guard();
	global $wpdb;
	$id = isset( $_POST['id'] ) ? (int) $_POST['id'] : 0;
	if ( $id ) {
		$wpdb->delete( cdm_sb_table(), array( 'id' => $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}
	wp_send_json_success( array( 'songs' => cdm_sb_get_songs( false ) ) );
}
add_action( 'wp_ajax_cdm_sb_delete', 'cdm_sb_ajax_delete' );

function cdm_sb_ajax_status() {
	cdm_sb_ajax_guard();
	global $wpdb;
	$id     = isset( $_POST['id'] ) ? (int) $_POST['id'] : 0;
	$status = ( isset( $_POST['status'] ) && 'hidden' === $_POST['status'] ) ? 'hidden' : 'publish';
	if ( $id ) {
		$wpdb->update( cdm_sb_table(), array( 'status' => $status, 'updated' => current_time( 'mysql' ) ), array( 'id' => $id ) ); // phpcs:ignore
	}
	wp_send_json_success( array( 'songs' => cdm_sb_get_songs( false ) ) );
}
add_action( 'wp_ajax_cdm_sb_status', 'cdm_sb_ajax_status' );

/** Fetch JSON from The Session, cached for 12 hours. */
function cdm_sb_session_get( $path ) {
	$key    = 'cdm_sb_ts_' . md5( $path );
	$cached = get_transient( $key );
	if ( false !== $cached ) {
		return $cached;
	}
	$res = wp_remote_get(
		'https://thesession.org' . $path,
		array(
			'timeout'    => 15,
			'user-agent' => 'CastleDangerSongbook/' . CDM_SB_VERSION . ' (+' . home_url( '/' ) . ')',
			'headers'    => array( 'Accept' => 'application/json' ),
		)
	);
	if ( is_wp_error( $res ) ) {
		return $res;
	}
	$code = wp_remote_retrieve_response_code( $res );
	$data = json_decode( wp_remote_retrieve_body( $res ), true );
	if ( 200 !== $code || ! is_array( $data ) ) {
		return new WP_Error( 'session', 'The Session didn’t answer (HTTP ' . $code . '). Try again in a minute.' );
	}
	set_transient( $key, $data, 12 * HOUR_IN_SECONDS );
	return $data;
}

function cdm_sb_ajax_search() {
	cdm_sb_ajax_guard();
	$q     = isset( $_POST['q'] ) ? sanitize_text_field( wp_unslash( $_POST['q'] ) ) : '';
	$types = array( 'waltz', 'polka', 'march', 'jig', 'reel', 'hornpipe', 'slip jig', 'slide', 'barndance', 'strathspey', 'mazurka', 'three-two' );
	$type  = isset( $_POST['type'] ) && in_array( $_POST['type'], $types, true ) ? $_POST['type'] : ''; // phpcs:ignore
	$page  = isset( $_POST['page'] ) ? max( 1, (int) $_POST['page'] ) : 1;
	if ( '' === $q && '' === $type ) {
		$path = '/tunes/popular?format=json&perpage=50&page=' . $page;
	} else {
		$path = '/tunes/search?format=json&perpage=50&page=' . $page . ( '' !== $q ? '&q=' . rawurlencode( $q ) : '' ) . ( '' !== $type ? '&type=' . rawurlencode( $type ) : '' );
	}
	$data = cdm_sb_session_get( $path );
	if ( is_wp_error( $data ) ) {
		wp_send_json_error( array( 'message' => $data->get_error_message() ) );
	}
	$out = array();
	foreach ( (array) ( isset( $data['tunes'] ) ? $data['tunes'] : array() ) as $t ) {
		$out[] = array(
			'id'   => isset( $t['id'] ) ? (int) $t['id'] : 0,
			'name' => isset( $t['name'] ) ? sanitize_text_field( $t['name'] ) : '',
			'type' => isset( $t['type'] ) ? sanitize_text_field( $t['type'] ) : '',
			'url'  => isset( $t['url'] ) ? esc_url_raw( $t['url'] ) : '',
		);
	}
	wp_send_json_success(
		array(
			'tunes' => $out,
			'total' => isset( $data['total'] ) ? (int) $data['total'] : count( $out ),
			'page'  => isset( $data['page'] ) ? (int) $data['page'] : $page,
			'pages' => isset( $data['pages'] ) ? (int) $data['pages'] : 1,
		)
	);
}
add_action( 'wp_ajax_cdm_sb_search', 'cdm_sb_ajax_search' );

function cdm_sb_ajax_tune() {
	cdm_sb_ajax_guard();
	$id = isset( $_POST['id'] ) ? (int) $_POST['id'] : 0;
	if ( ! $id ) {
		wp_send_json_error( array( 'message' => 'Missing tune.' ) );
	}
	$data = cdm_sb_session_get( '/tunes/' . $id . '?format=json' );
	if ( is_wp_error( $data ) ) {
		wp_send_json_error( array( 'message' => $data->get_error_message() ) );
	}
	$settings = array();
	foreach ( (array) ( isset( $data['settings'] ) ? $data['settings'] : array() ) as $s ) {
		$settings[] = array(
			'id'  => isset( $s['id'] ) ? (int) $s['id'] : 0,
			'key' => isset( $s['key'] ) ? sanitize_text_field( $s['key'] ) : '',
			'abc' => isset( $s['abc'] ) ? (string) $s['abc'] : '',
		);
	}
	wp_send_json_success(
		array(
			'id'       => $id,
			'name'     => isset( $data['name'] ) ? sanitize_text_field( $data['name'] ) : '',
			'type'     => isset( $data['type'] ) ? sanitize_text_field( $data['type'] ) : '',
			'url'      => isset( $data['url'] ) ? esc_url_raw( $data['url'] ) : 'https://thesession.org/tunes/' . $id,
			'aliases'  => isset( $data['aliases'] ) ? array_map( 'sanitize_text_field', (array) $data['aliases'] ) : array(),
			'settings' => $settings,
		)
	);
}
add_action( 'wp_ajax_cdm_sb_tune', 'cdm_sb_ajax_tune' );

/* ------------------------------------------------------------------ */
/* Mutopia Project (classical guitar)                                  */
/* ------------------------------------------------------------------ */

/** Read one page (10 pieces) of Mutopia's guitar listing. */
function cdm_sb_mutopia_page( $startat ) {
	$url = 'https://www.mutopiaproject.org/cgibin/make-table.cgi?startat=' . (int) $startat . '&Instrument=Guitar';
	$res = wp_remote_get( $url, array( 'timeout' => 20, 'user-agent' => 'CastleDangerSongbook/' . CDM_SB_VERSION . ' (+' . home_url( '/' ) . ')' ) );
	if ( is_wp_error( $res ) ) {
		return $res;
	}
	if ( 200 !== wp_remote_retrieve_response_code( $res ) ) {
		return new WP_Error( 'mutopia', 'Mutopia didn’t answer. Try again in a minute.' );
	}
	$html = wp_remote_retrieve_body( $res );
	$doc  = new DOMDocument();
	libxml_use_internal_errors( true );
	$doc->loadHTML( '<?xml encoding="utf-8" ?>' . $html );
	libxml_clear_errors();
	$xp    = new DOMXPath( $doc );
	$items = array();
	foreach ( $xp->query( "//table[contains(concat(' ', normalize-space(@class), ' '), ' result-table ')]" ) as $table ) {
		$rows = array();
		foreach ( $xp->query( './/tr', $table ) as $tr ) {
			$cells = array();
			foreach ( $xp->query( './td', $tr ) as $td ) {
				$cells[] = trim( preg_replace( '/\s+/u', ' ', str_replace( chr( 194 ) . chr( 160 ), ' ', $td->textContent ) ) );
			}
			$rows[] = $cells;
		}
		$midi = '';
		$info = '';
		foreach ( $xp->query( './/a', $table ) as $a ) {
			$href = $a->getAttribute( 'href' );
			if ( preg_match( '/\.mid$/i', $href ) ) {
				$midi = $href;
			} elseif ( false !== strpos( $href, 'piece-info.cgi?id=' ) ) {
				$info = 'https://www.mutopiaproject.org/cgibin/' . ltrim( basename( $href ), '/' );
			}
		}
		if ( count( $rows ) < 3 || '' === $midi ) {
			continue; // multi-file pieces (zipped MIDI) are skipped
		}
		$composer = isset( $rows[0][1] ) ? preg_replace( '/^by\s+/i', '', $rows[0][1] ) : '';
		$items[]  = array(
			'title'      => isset( $rows[0][0] ) ? $rows[0][0] : '',
			'composer'   => $composer,
			'opus'       => isset( $rows[0][2] ) ? $rows[0][2] : '',
			'instrument' => isset( $rows[1][0] ) ? preg_replace( '/^for\s+/i', '', $rows[1][0] ) : '',
			'year'       => isset( $rows[1][1] ) ? $rows[1][1] : '',
			'style'      => isset( $rows[1][2] ) ? $rows[1][2] : '',
			'license'    => isset( $rows[2][1] ) ? $rows[2][1] : '',
			'info'       => $info,
			'midi'       => $midi,
		);
	}
	$next = false !== stripos( $html, 'Next 10' );
	return array( 'items' => $items, 'next' => $next );
}

/** Build the catalog a page at a time (the admin screen calls this in a loop). */
function cdm_sb_ajax_mutopia_build() {
	cdm_sb_ajax_guard();
	$startat = isset( $_POST['startat'] ) ? max( 0, (int) $_POST['startat'] ) : 0;
	$tmp     = 0 === $startat ? array() : get_option( 'cdm_sb_mutopia_tmp', array() );
	$page    = cdm_sb_mutopia_page( $startat );
	if ( is_wp_error( $page ) ) {
		wp_send_json_error( array( 'message' => $page->get_error_message() ) );
	}
	$tmp = array_merge( (array) $tmp, $page['items'] );
	if ( $page['next'] && $startat < 2000 ) {
		update_option( 'cdm_sb_mutopia_tmp', $tmp, false );
		wp_send_json_success( array( 'done' => false, 'count' => count( $tmp ), 'next' => $startat + 10 ) );
	}
	$solo = array_values( array_filter( $tmp, function ( $i ) { return 'Guitar' === $i['instrument']; } ) );
	update_option( 'cdm_sb_mutopia', array( 'items' => $solo, 'updated' => current_time( 'mysql' ) ), false );
	delete_option( 'cdm_sb_mutopia_tmp' );
	wp_send_json_success( array( 'done' => true, 'count' => count( $solo ), 'catalog' => get_option( 'cdm_sb_mutopia' ) ) );
}
add_action( 'wp_ajax_cdm_sb_mutopia_build', 'cdm_sb_ajax_mutopia_build' );

function cdm_sb_ajax_mutopia_get() {
	cdm_sb_ajax_guard();
	wp_send_json_success( array( 'catalog' => get_option( 'cdm_sb_mutopia', null ) ) );
}
add_action( 'wp_ajax_cdm_sb_mutopia_get', 'cdm_sb_ajax_mutopia_get' );

/** Fetch a Mutopia MIDI file for the browser to convert. */
function cdm_sb_ajax_midi() {
	cdm_sb_ajax_guard();
	$url  = isset( $_POST['url'] ) ? esc_url_raw( wp_unslash( $_POST['url'] ) ) : '';
	$host = wp_parse_url( $url, PHP_URL_HOST );
	$ok   = in_array( $host, array( 'www.mutopiaproject.org', 'mutopiaproject.org', 'www.ibiblio.org', 'ibiblio.org' ), true ) && preg_match( '/\.mid$/i', (string) wp_parse_url( $url, PHP_URL_PATH ) );
	if ( ! $ok ) {
		wp_send_json_error( array( 'message' => 'That isn’t a Mutopia MIDI file.' ) );
	}
	$res = wp_remote_get( $url, array( 'timeout' => 20, 'limit_response_size' => 2 * MB_IN_BYTES ) );
	if ( is_wp_error( $res ) || 200 !== wp_remote_retrieve_response_code( $res ) ) {
		wp_send_json_error( array( 'message' => 'The MIDI file couldn’t be downloaded. Try again in a minute.' ) );
	}
	wp_send_json_success( array( 'midi' => base64_encode( wp_remote_retrieve_body( $res ) ) ) ); // phpcs:ignore
}
add_action( 'wp_ajax_cdm_sb_midi', 'cdm_sb_ajax_midi' );

/** Settings link on the Plugins screen. */
function cdm_sb_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'admin.php?page=cdm-songbook' ) ) . '">Manage songs</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'cdm_sb_action_links' );

/* Formerly a separate plugin: Songbook Scan (the "From a photo" tab in the Songbook admin). */
require_once __DIR__ . '/modules/scan/scan.php';
