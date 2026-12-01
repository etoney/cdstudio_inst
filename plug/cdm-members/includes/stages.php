<?php
/**
 * Castle Danger Members: release stages for apps and plugins (projects).
 *
 * A project's stage comes from its Project Category:
 *   "In Development" (slug in-development) -> Development: site admins and the Inner Sanctum
 *                                            (anyone with the cdm_dev_apps capability).
 *   "Pre-release"    (slug pre-release)    -> Pre-release: everyone sees the page and card (tagged
 *                                            Pre-release); only members can use the app or download.
 *   neither                               -> Released: everyone.
 * Publish development projects; the stage keeps them hidden from everyone else.
 * Pages, cards on the Apps/Plugins pages, search, feeds, sitemaps and the REST API all follow it.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'CDMM_STAGE_DEV', 'in-development' );
define( 'CDMM_STAGE_PRE', 'pre-release' );

function cdmm_stage_of( $post ) {
	$post = get_post( $post );
	if ( ! $post || 'project' !== $post->post_type ) { return 'public'; }
	if ( has_term( CDMM_STAGE_DEV, 'project_category', $post ) ) { return 'dev'; }
	if ( has_term( CDMM_STAGE_PRE, 'project_category', $post ) ) { return 'pre'; }
	return 'public';
}
function cdmm_stage_admin() { return current_user_can( 'manage_options' ); }
function cdmm_stage_member() { return is_user_logged_in() && ! ( function_exists( 'cdmm_is_pending' ) && cdmm_is_pending( get_current_user_id() ) ); }
/* Admins and the Inner Sanctum see projects in development. */
function cdmm_stage_dev_ok() { return cdmm_stage_admin() || ( cdmm_stage_member() && current_user_can( 'cdm_dev_apps' ) ); }
function cdmm_can_see_stage( $stage ) {
	if ( 'dev' === $stage ) { return cdmm_stage_dev_ok(); }
	return true; // pre-release pages and cards are public; use is gated separately
}
function cdmm_can_use_stage( $stage ) {
	if ( 'dev' === $stage ) { return cdmm_stage_dev_ok(); }
	if ( 'pre' === $stage ) { return cdmm_stage_admin() || cdmm_stage_member(); }
	return true;
}
/* Term slugs the current visitor may not see. */
function cdmm_hidden_stage_terms() {
	$hide = array();
	if ( ! cdmm_stage_dev_ok() ) { $hide[] = CDMM_STAGE_DEV; }
	return $hide;
}
/* Map of project slug => stage, for card filtering. Cached until a project changes. */
function cdmm_stage_map() {
	$map = get_transient( 'cdmm_stage_map' );
	if ( is_array( $map ) ) { return $map; }
	$map = array();
	foreach ( array( CDMM_STAGE_DEV => 'dev', CDMM_STAGE_PRE => 'pre' ) as $slug => $stage ) {
		$ids = get_posts( array(
			'post_type'        => 'project',
			'post_status'      => array( 'publish', 'private', 'draft', 'future', 'pending' ),
			'posts_per_page'   => -1,
			'fields'           => 'ids',
			'suppress_filters' => true,
			'cdmm_no_stage'    => true,
			'tax_query'        => array( array( 'taxonomy' => 'project_category', 'field' => 'slug', 'terms' => $slug ) ),
		) );
		foreach ( $ids as $id ) {
			$name = get_post_field( 'post_name', $id );
			if ( $name && ! isset( $map[ $name ] ) ) { $map[ $name ] = $stage; }
		}
	}
	set_transient( 'cdmm_stage_map', $map, DAY_IN_SECONDS );
	return $map;
}
add_action( 'save_post_project', function () { delete_transient( 'cdmm_stage_map' ); } );
add_action( 'set_object_terms', function ( $object_id, $terms, $tt_ids, $taxonomy ) {
	if ( 'project_category' === $taxonomy ) { delete_transient( 'cdmm_stage_map' ); }
}, 10, 4 );

/* 1. Project pages. */
add_action( 'template_redirect', function () {
	if ( ! is_singular( 'project' ) ) { return; }
	$stage = cdmm_stage_of( get_queried_object() );
	if ( 'public' === $stage ) { return; }
	if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
	nocache_headers();
	if ( 'dev' === $stage ) { add_filter( 'wp_robots', 'wp_robots_no_robots' ); }
	if ( 'pre' === $stage && ! cdmm_can_use_stage( 'pre' ) ) {
		add_filter( 'pre_do_shortcode_tag', 'cdmm_stage_gate_shortcode', 10, 2 );
	}
	if ( cdmm_can_see_stage( $stage ) ) { return; }
	global $wp_query;
	$wp_query->set_404();
	status_header( 404 );
}, 1 );

/* On a pre-release page, non-members get a members-only panel instead of the app itself. */
function cdmm_stage_gate_shortcode( $out, $tag ) {
	static $shown = false;
	$pass = array( 'cdm_prerelease', 'caption', 'gallery', 'audio', 'video', 'embed', 'playlist' );
	if ( in_array( $tag, $pass, true ) || 0 === strpos( $tag, 'et_' ) ) { return $out; }
	if ( $shown ) { return ''; }
	$shown = true;
	$here = get_permalink();
	return '<div class="cdm-gate"><p class="cdm-gate-k">Pre-release &middot; Members only</p>'
		. '<p class="cdm-gate-h">This one is still being tested</p>'
		. '<p class="cdm-gate-p">Members get early access to pre-release apps and plugins and help us shape them before release. Membership is free.</p>'
		. '<div class="cdm-gate-b"><a class="cdr-btn cdr-red" href="' . esc_url( wp_login_url( $here ) ) . '">Log in &rarr;</a><a class="cdr-btn cdr-line" href="' . esc_url( wp_registration_url() ) . '">Get a backstage pass</a></div></div>';
}

/* 2. Lists, search, feeds, REST and sitemaps. */
add_action( 'pre_get_posts', function ( $q ) {
	if ( is_admin() && ! wp_doing_ajax() ) { return; }
	if ( $q->get( 'cdmm_no_stage' ) ) { return; }
	$hide = cdmm_hidden_stage_terms();
	if ( ! $hide ) { return; }
	$pt = $q->get( 'post_type' );
	$is_project_query = 'project' === $pt || ( is_array( $pt ) && in_array( 'project', $pt, true ) ) || 'any' === $pt || $q->is_search() || $q->is_feed() || $q->is_tax( 'project_category' ) || $q->is_tax( 'project_tag' );
	if ( ! $is_project_query ) { return; }
	if ( $q->is_singular() && ! $q->is_search() ) { return; } // single pages are handled above
	$tax   = (array) $q->get( 'tax_query' );
	$tax[] = array( 'taxonomy' => 'project_category', 'field' => 'slug', 'terms' => $hide, 'operator' => 'NOT IN' );
	$q->set( 'tax_query', $tax );
} );
/* Development projects never show up in search results or feeds, even for the people who can open them. */
add_action( 'pre_get_posts', function ( $q ) {
	if ( is_admin() && ! wp_doing_ajax() ) { return; }
	if ( $q->get( 'cdmm_no_stage' ) || cdmm_stage_admin() || ! cdmm_stage_dev_ok() ) { return; }
	if ( ! $q->is_search() && ! $q->is_feed() ) { return; }
	$tax   = (array) $q->get( 'tax_query' );
	$tax[] = array( 'taxonomy' => 'project_category', 'field' => 'slug', 'terms' => array( CDMM_STAGE_DEV ), 'operator' => 'NOT IN' );
	$q->set( 'tax_query', $tax );
}, 11 );
add_filter( 'rest_project_query', function ( $args ) {
	$hide = cdmm_hidden_stage_terms();
	if ( $hide ) {
		$args['tax_query']   = isset( $args['tax_query'] ) ? (array) $args['tax_query'] : array();
		$args['tax_query'][] = array( 'taxonomy' => 'project_category', 'field' => 'slug', 'terms' => $hide, 'operator' => 'NOT IN' );
	}
	return $args;
} );
add_filter( 'rest_prepare_project', function ( $res, $post ) {
	if ( ! cdmm_can_see_stage( cdmm_stage_of( $post ) ) ) { return new WP_Error( 'rest_post_invalid_id', 'Invalid post ID.', array( 'status' => 404 ) ); }
	return $res;
}, 10, 2 );
add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'project' === $post_type ) {
		$args['tax_query']   = isset( $args['tax_query'] ) ? (array) $args['tax_query'] : array();
		$args['tax_query'][] = array( 'taxonomy' => 'project_category', 'field' => 'slug', 'terms' => array( CDMM_STAGE_DEV ), 'operator' => 'NOT IN' );
	}
	return $args;
}, 10, 2 );

/* 3. Cards on the Apps and Plugins pages (and anywhere else they appear). */
function cdmm_stage_filter_html( $html ) {
	$map = cdmm_stage_map();
	if ( ! $map || false === strpos( $html, '/project/' ) ) { return $html; }
	$label = array( 'dev' => 'In development', 'pre' => 'Pre-release' );
	// App cards: <a class="cdr-app ..." href="/project/slug/">...</a>
	$html = preg_replace_callback( '#<a\b(?=[^>]*\bclass="([^"]*\bcdr-app\b[^"]*)")(?=[^>]*\bhref="(?:https?://[^/"]+)?/project/([a-z0-9-]+)/?")[^>]*>.*?</a>#s', function ( $m ) use ( $map, $label ) {
		$stage = isset( $map[ $m[2] ] ) ? $map[ $m[2] ] : 'public';
		if ( 'public' === $stage ) { return $m[0]; }
		if ( ! cdmm_can_see_stage( $stage ) ) { return ''; }
		$out = preg_replace( '/\bclass="' . preg_quote( $m[1], '/' ) . '"/', 'class="' . $m[1] . ' cdm-stage cdm-stage-' . $stage . '"', $m[0], 1 );
		return preg_replace( '#(<span class="cdr-app-img"[^>]*>)#', '$1<span class="cdm-stage-tag">' . $label[ $stage ] . '</span>', $out, 1 );
	}, $html );
	// Plugin cards: <article class="cdr-plug ...">...</article>
	$html = preg_replace_callback( '#<article\b[^>]*\bclass="[^"]*\bcdr-plug\b[^"]*"[^>]*>.*?</article>#s', function ( $m ) use ( $map ) {
		if ( ! preg_match( '#href="(?:https?://[^/"]+)?/project/([a-z0-9-]+)/?["\#]#', $m[0], $s ) ) { return $m[0]; }
		$stage = isset( $map[ $s[1] ] ) ? $map[ $s[1] ] : 'public';
		return cdmm_can_see_stage( $stage ) ? $m[0] : '';
	}, $html );
	return $html;
}
add_action( 'template_redirect', function () {
	if ( is_admin() || wp_doing_ajax() || is_feed() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) { return; }
	if ( ! is_singular( 'page' ) && ! is_front_page() ) { return; }
	$hide = cdmm_hidden_stage_terms();
	if ( cdmm_stage_admin() || cdmm_stage_member() ) {
		if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
	}
	ob_start( 'cdmm_stage_filter_html' );
}, 99 );

/* Whole sections marked for a stage: add class cdr-stage-pre or cdr-stage-dev to a section. */
add_filter( 'body_class', function ( $c ) {
	if ( ! cdmm_stage_dev_ok() ) { $c[] = 'cdm-hide-dev'; }
	return $c;
} );
add_action( 'wp_head', function () {
	echo '<style id="cdm-stages">body.cdm-hide-dev .cdr-stage-dev{display:none!important}'
		. '.cdm-gate{max-width:640px;margin:10px auto;padding:26px 24px;color:#e9e2d0;border:1px solid #000;border-left:4px solid #e8a23c;background:rgba(11,7,5,.82);box-shadow:inset 0 0 0 1px rgba(255,150,100,.12),0 20px 40px rgba(0,0,0,.5);text-align:left}'
		. '.cdm-gate p{margin:0;padding:0}.cdm-gate-k{font:700 12px/1 "Courier Prime",monospace;letter-spacing:.2em;text-transform:uppercase;color:#ffc56b;margin-bottom:10px!important}'
		. '.cdm-gate-h{font:400 clamp(26px,3vw,36px)/1 Anton,Impact,sans-serif;text-transform:uppercase;color:#e9e2d0;margin-bottom:10px!important}'
		. '.cdm-gate-p{font:400 16px/1.6 Oswald,sans-serif;color:rgba(233,226,208,.85);margin-bottom:18px!important}.cdm-gate-b{display:flex;flex-wrap:wrap;gap:12px 14px}'
		. '.cdr-app.cdm-stage .cdr-app-img{position:relative}'
		. '.cdm-stage-tag{position:absolute;left:10px;top:10px;z-index:2;padding:5px 8px 4px;font:700 10.5px/1 "Courier Prime",monospace;letter-spacing:.16em;text-transform:uppercase;color:#ffc56b;background:rgba(11,7,5,.85);border:1px solid #e8a23c}'
		. '.cdm-stage-dev .cdm-stage-tag{color:#9fd3ff;border-color:#4d8fc4}'
		. '.cdm-stagebar{position:fixed;left:12px;bottom:12px;z-index:99999;padding:8px 12px;font:700 11px/1.3 "Courier Prime",monospace;letter-spacing:.14em;text-transform:uppercase;color:#ffc56b;background:rgba(11,7,5,.92);border:1px solid #e8a23c;box-shadow:0 8px 20px rgba(0,0,0,.5)}'
		. '.cdm-stagebar.is-dev{color:#9fd3ff;border-color:#4d8fc4}</style>' . "\n";
} );
/* A small badge on non-public project pages so it is obvious who can see them. */
add_action( 'wp_footer', function () {
	if ( ! is_singular( 'project' ) ) { return; }
	$stage = cdmm_stage_of( get_queried_object() );
	if ( 'dev' === $stage ) {
		echo cdmm_stage_admin()
			? '<div class="cdm-stagebar is-dev">In development &middot; admins and the Inner Sanctum only</div>'
			: '<div class="cdm-stagebar is-dev">In development &middot; Inner Sanctum only &middot; please don&rsquo;t share</div>';
	}
	if ( 'pre' === $stage && cdmm_stage_admin() ) { echo '<div class="cdm-stagebar">Pre-release &middot; page public, use members only</div>'; }
} );

/* 4. Admin: a Stage column in the Projects list. */
add_filter( 'manage_project_posts_columns', function ( $cols ) {
	$cols['cdm_stage'] = 'Stage';
	return $cols;
} );
add_action( 'manage_project_posts_custom_column', function ( $col, $id ) {
	if ( 'cdm_stage' !== $col ) { return; }
	$s = cdmm_stage_of( $id );
	echo esc_html( 'dev' === $s ? 'Development (admins + Inner Sanctum)' : ( 'pre' === $s ? 'Pre-release (members use it)' : 'Released (public)' ) );
}, 10, 2 );
