<?php
/**
 * Plugin Name: CDM Dev Apps (Castle Danger Music)
 * Description: Apps still in development, for admins and the Inner Sanctum. The [cdm_dev_apps] shortcode lists projects in the In Development category; the Inner Sanctum page (slug inner-sanctum) is open only to admins and Inner Sanctum members. Publish dev projects and keep them in the In Development category: the Castle Danger Members stage rules hide them from everyone else. Admins can preview the site as an Inner Sanctum member.
 * Version: 1.2.1
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 * Text Domain: cdm-dev-apps
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDM_DEV_APPS_VERSION', '1.2.1' );
define( 'CDM_DEV_APPS_CAT', 'in-development' );
define( 'CDM_DEV_APPS_PAGE', 'inner-sanctum' );
define( 'CDM_DEV_APPS_VIEW_COOKIE', 'cdm_view_as' );

/** Admins see everything; approved members with the cdm_dev_apps capability (the Inner Sanctum role) see published dev projects. */
function cdm_dev_apps_is_admin() { return current_user_can( 'manage_options' ); }
function cdm_dev_apps_can_see() {
	if ( function_exists( 'cdmm_stage_dev_ok' ) ) { return cdmm_stage_dev_ok(); }
	return cdm_dev_apps_is_admin() || ( is_user_logged_in() && current_user_can( 'cdm_dev_apps' ) );
}

/* ---------- Preview as an Inner Sanctum member (admins only) ---------- */
function cdm_dev_apps_real_admin() {
	$u = wp_get_current_user();
	return $u && $u->exists() && in_array( 'administrator', (array) $u->roles, true );
}
function cdm_dev_apps_previewing() {
	return ! empty( $_COOKIE[ CDM_DEV_APPS_VIEW_COOKIE ] ) && 'sanctum' === $_COOKIE[ CDM_DEV_APPS_VIEW_COOKIE ] && cdm_dev_apps_real_admin();
}
/* ?cdm_view_as=sanctum starts the preview, ?cdm_view_as=off ends it. */
add_action( 'init', function () {
	if ( ! isset( $_GET['cdm_view_as'] ) || ! is_user_logged_in() || ! cdm_dev_apps_real_admin() ) { return; }
	$on   = 'sanctum' === sanitize_key( $_GET['cdm_view_as'] );
	$path = COOKIEPATH ? COOKIEPATH : '/';
	setcookie( CDM_DEV_APPS_VIEW_COOKIE, $on ? 'sanctum' : '', array( 'expires' => $on ? time() + DAY_IN_SECONDS : time() - HOUR_IN_SECONDS, 'path' => $path, 'domain' => COOKIE_DOMAIN, 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' ) );
	$_COOKIE[ CDM_DEV_APPS_VIEW_COOKIE ] = $on ? 'sanctum' : '';
	nocache_headers();
	$page = get_page_by_path( CDM_DEV_APPS_PAGE );
	$to   = remove_query_arg( 'cdm_view_as' );
	if ( $on && $page ) { $to = get_permalink( $page ); }
	if ( ! $on ) { $rep = get_page_by_path( 'reports' ); $to = $rep ? get_permalink( $rep ) : home_url( '/' ); }
	wp_safe_redirect( $to );
	exit;
}, 0 );
/* While previewing, the admin has exactly the Inner Sanctum role's capabilities. */
add_filter( 'user_has_cap', function ( $allcaps, $caps, $args, $user ) {
	if ( empty( $_COOKIE[ CDM_DEV_APPS_VIEW_COOKIE ] ) || 'sanctum' !== $_COOKIE[ CDM_DEV_APPS_VIEW_COOKIE ] ) { return $allcaps; }
	if ( ! $user || (int) $user->ID !== (int) get_current_user_id() || ! in_array( 'administrator', (array) $user->roles, true ) ) { return $allcaps; }
	$role = get_role( 'inner_sanctum' );
	return array_merge( array( 'exist' => true ), $role ? array_filter( (array) $role->capabilities ) : array( 'read' => true, 'cdm_dev_apps' => true ) );
}, 999, 4 );
add_action( 'wp_footer', function () {
	if ( ! cdm_dev_apps_previewing() ) { return; }
	echo '<div style="position:fixed;right:12px;bottom:12px;z-index:2147483646;padding:9px 12px;font:700 11px/1.3 \'Courier Prime\',monospace;letter-spacing:.12em;text-transform:uppercase;color:#9fd3ff;background:rgba(11,7,5,.94);border:1px solid #4d8fc4;box-shadow:0 8px 20px rgba(0,0,0,.5)">Viewing as Inner Sanctum &middot; <a href="' . esc_url( add_query_arg( 'cdm_view_as', 'off', home_url( '/' ) ) ) . '" style="color:#ffc56b">Back to admin</a></div>';
}, 99 );

/* ---------- The Inner Sanctum page ---------- */
add_action( 'template_redirect', function () {
	if ( ! is_page( CDM_DEV_APPS_PAGE ) ) { return; }
	if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
	nocache_headers();
	add_filter( 'wp_robots', 'wp_robots_no_robots' );
	if ( cdm_dev_apps_can_see() ) { return; }
	if ( ! is_user_logged_in() ) {
		wp_safe_redirect( wp_login_url( get_permalink( get_queried_object() ) ) );
		exit;
	}
	global $wp_query;
	$wp_query->set_404();
	status_header( 404 );
}, 2 );
/* Keep the page out of search results and the sitemap. */
add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'page' !== $post_type ) { return $args; }
	$page = get_page_by_path( CDM_DEV_APPS_PAGE );
	if ( $page ) { $args['post__not_in'] = array_merge( isset( $args['post__not_in'] ) ? (array) $args['post__not_in'] : array(), array( $page->ID ) ); }
	return $args;
}, 10, 2 );
add_action( 'pre_get_posts', function ( $q ) {
	if ( is_admin() || ! $q->is_main_query() || ! $q->is_search() ) { return; }
	$page = get_page_by_path( CDM_DEV_APPS_PAGE );
	if ( $page ) { $q->set( 'post__not_in', array_merge( (array) $q->get( 'post__not_in' ), array( $page->ID ) ) ); }
} );

/* ---------- [cdm_dev_apps] ---------- */
function cdm_dev_apps_shortcode( $atts ) {
	if ( ! cdm_dev_apps_can_see() ) {
		return '';
	}
	$admin = cdm_dev_apps_is_admin();
	$q = new WP_Query( array(
		'post_type'      => 'project',
		'post_status'    => $admin ? array( 'private', 'draft', 'pending', 'future', 'publish' ) : array( 'publish' ),
		'posts_per_page' => 60,
		'orderby'        => 'modified',
		'order'          => 'DESC',
		'no_found_rows'  => true,
		'tax_query'      => array(
			array( 'taxonomy' => 'project_category', 'field' => 'slug', 'terms' => CDM_DEV_APPS_CAT ),
		),
	) );
	$labels = array( 'private' => 'Private (admins only)', 'draft' => 'Draft', 'pending' => 'Pending', 'future' => 'Scheduled', 'publish' => 'Inner Sanctum' );
	$cards  = '';
	$i      = 0;
	foreach ( $q->posts as $p ) {
		$i++;
		$link = in_array( $p->post_status, array( 'draft', 'pending', 'future' ), true ) ? get_preview_post_link( $p ) : get_permalink( $p );
		$img  = get_the_post_thumbnail_url( $p, 'medium_large' );
		$cats = wp_get_post_terms( $p->ID, 'project_category', array( 'fields' => 'all' ) );
		$cat  = '';
		if ( ! is_wp_error( $cats ) ) {
			foreach ( $cats as $t ) {
				if ( CDM_DEV_APPS_CAT !== $t->slug ) { $cat = html_entity_decode( $t->name ); break; }
			}
		}
		$status = $admin ? ( isset( $labels[ $p->post_status ] ) ? $labels[ $p->post_status ] : $p->post_status ) : 'In development';
		$sub    = $cat ? $cat . ' · ' . $status : $status;
		$desc   = has_excerpt( $p ) ? wp_trim_words( wp_strip_all_tags( $p->post_excerpt ), 14, '…' ) : '';
		$cards .= '<a class="cdr-app" href="' . esc_url( $link ) . '"><span class="cdr-app-img">'
			. ( $img ? '<img src="' . esc_url( $img ) . '" alt="" loading="lazy">' : '' )
			. '<b class="cdr-app-no">' . sprintf( '%02d', $i ) . '</b></span>'
			. '<span class="cdr-app-t">' . esc_html( wp_strip_all_tags( $p->post_title ) ) . '</span>'
			. '<span class="cdr-app-sub">' . esc_html( $sub ) . '</span>'
			. ( $desc ? '<span class="cdr-app-desc">' . esc_html( $desc ) . '</span>' : '' )
			. '<span class="cdr-app-go">Open ↗</span></a>';
	}
	$n     = count( $q->posts );
	$brow  = $admin ? 'Admins + Inner Sanctum // Works in progress' : 'Inner Sanctum // Works in progress';
	$intro = $admin
		? 'Published projects in the In Development category are open to admins and Inner Sanctum members only; everyone else gets a 404. To add one, put it in that category and publish it. To launch it, take it out of the category. Private and draft projects stay admins-only.'
		: 'Apps still being built, open to you as a member of the Inner Sanctum. Things may change or break. Please keep the links to yourself.';
	$out = '<style>.cdm-dev{margin:0 0 80px}.cdm-dev h2.cdr-dis{font-size:clamp(34px,4.2vw,56px);line-height:1}.cdm-dev .cdr-app-img img{aspect-ratio:400/284;object-fit:cover;width:100%;height:auto}.cdm-dev-prev{display:inline-block;margin-top:10px;font:700 12px/1 "Courier Prime",monospace;letter-spacing:.14em;text-transform:uppercase;color:#9fd3ff}</style>'
		. '<div class="cdm-dev" id="in-development"><div class="cdr-sh"><div class="cdr-rigbar"><span class="cdr-rigeyebrow">' . esc_html( $brow ) . '</span><span class="cdr-rigrule"></span><span class="cdr-rigmodel">' . $n . ( 1 === $n ? ' project' : ' projects' ) . '</span></div>'
		. '<h2 class="cdr-dis">In <span class="r">Development</span></h2>'
		. '<p class="cdr-p">' . esc_html( $intro ) . '</p>'
		. ( $admin && cdm_dev_apps_real_admin() ? '<a class="cdm-dev-prev" href="' . esc_url( add_query_arg( 'cdm_view_as', 'sanctum', home_url( '/' ) ) ) . '">View the site as an Inner Sanctum member &rarr;</a>' : '' )
		. '</div>';
	$out .= $cards ? '<div class="cdr-apps">' . $cards . '</div>' : '<p class="cdr-p">Nothing in development right now.</p>';
	return $out . '</div>';
}
add_shortcode( 'cdm_dev_apps', 'cdm_dev_apps_shortcode' );
