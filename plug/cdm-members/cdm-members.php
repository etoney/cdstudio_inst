<?php
/**
 * Plugin Name: Castle Danger Members
 * Description: Everything for members of castledangermusic.com: spam-protected sign-up, a branded login and register screen, the Account page ([cdm_account]) with quick links, no wp-admin for members, approval, pre-release access, member votes and suggestions on each app (Community), and thanks to Buy Me a Coffee supporters. Each part is a file in the includes folder.
 * Version: 2.0.0
 * Update URI: false
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 * Text Domain: cdm-members
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'CDMM_VERSION', '1.7.4' );
define( 'CDMM_MIN_SECONDS', 3 );      // a human takes at least this long to fill the form
define( 'CDMM_MAX_SECONDS', 7200 );   // the form token expires after two hours
define( 'CDMM_MAX_TRIES', 5 );        // sign-up attempts per address per hour

/* ---------- helpers ---------- */
function cdmm_is_member_only( $user = null ) {
	$user = $user ? $user : wp_get_current_user();
	return $user && $user->exists() && ! user_can( $user, 'edit_posts' );
}
function cdmm_account_url() {
	$page = (int) get_option( 'cdmm_account_page', 0 );
	if ( $page && 'publish' === get_post_status( $page ) ) { return get_permalink( $page ); }
	return home_url( '/account/' );
}
function cdmm_ip_key() {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	return 'cdmm_rl_' . substr( hash_hmac( 'sha256', $ip, wp_salt( 'auth' ) ), 0, 32 );
}
function cdmm_token() {
	$t = time();
	return $t . '.' . substr( hash_hmac( 'sha256', 'cdmm' . $t, wp_salt( 'nonce' ) ), 0, 20 );
}
function cdmm_asset_ver( $file ) {
	$p = plugin_dir_path( __FILE__ ) . $file;
	return file_exists( $p ) ? CDMM_VERSION . '.' . filemtime( $p ) : CDMM_VERSION;
}

/* ---------- sign-up: bot protection and terms ---------- */
add_action( 'register_form', function () {
	echo '<div class="cdmm-hp" aria-hidden="true"><label for="cdmm_website">Leave this empty</label><input type="text" name="cdmm_website" id="cdmm_website" value="" tabindex="-1" autocomplete="off"></div>';
	echo '<input type="hidden" name="cdmm_t" value="' . esc_attr( cdmm_token() ) . '">';
	$why = isset( $_POST['cdmm_why'] ) ? sanitize_textarea_field( wp_unslash( $_POST['cdmm_why'] ) ) : '';
	echo '<p class="cdmm-why"><label for="cdmm_why">Why do you want a backstage pass?</label><textarea name="cdmm_why" id="cdmm_why" rows="4" minlength="10" maxlength="500" required placeholder="Tell us a little about you and what you make.">' . esc_textarea( $why ) . '</textarea></p>';
	echo '<p class="cdmm-terms"><label><input type="checkbox" name="cdmm_terms" value="1" required> I agree to the <a href="' . esc_url( home_url( '/terms/' ) ) . '" target="_blank" rel="noopener">Terms of Use</a> and <a href="' . esc_url( home_url( '/privacy-policy/' ) ) . '" target="_blank" rel="noopener">Privacy Policy</a>.</label></p>';
} );

add_filter( 'registration_errors', function ( $errors ) {
	$key   = cdmm_ip_key();
	$tries = (int) get_transient( $key );
	set_transient( $key, $tries + 1, HOUR_IN_SECONDS );
	if ( $tries >= CDMM_MAX_TRIES ) {
		$errors->add( 'cdmm_rate', '<strong>Error:</strong> Too many sign-up attempts. Please wait an hour and try again.' );
		return $errors;
	}
	if ( ! empty( $_POST['cdmm_website'] ) ) {
		$errors->add( 'cdmm_bot', '<strong>Error:</strong> Sign-up failed. Please try again.' );
		return $errors;
	}
	$tok   = isset( $_POST['cdmm_t'] ) ? sanitize_text_field( wp_unslash( $_POST['cdmm_t'] ) ) : '';
	$parts = explode( '.', $tok );
	$ok    = 2 === count( $parts ) && ctype_digit( $parts[0] ) && hash_equals( substr( hash_hmac( 'sha256', 'cdmm' . $parts[0], wp_salt( 'nonce' ) ), 0, 20 ), $parts[1] );
	$age   = $ok ? time() - (int) $parts[0] : -1;
	if ( ! $ok || $age < CDMM_MIN_SECONDS || $age > CDMM_MAX_SECONDS ) {
		$errors->add( 'cdmm_time', '<strong>Error:</strong> The form expired or was sent too fast. Please reload the page and try again.' );
	}
	$why = isset( $_POST['cdmm_why'] ) ? trim( sanitize_textarea_field( wp_unslash( $_POST['cdmm_why'] ) ) ) : '';
	if ( mb_strlen( $why ) < 10 ) {
		$errors->add( 'cdmm_why', '<strong>Error:</strong> Please tell us why you want a backstage pass (at least a sentence).' );
	}
	if ( empty( $_POST['cdmm_terms'] ) ) {
		$errors->add( 'cdmm_terms', '<strong>Error:</strong> Please agree to the Terms of Use and Privacy Policy.' );
	}
	return $errors;
}, 20 );

/* New members always start as Subscribers, whatever the site default says. */
add_action( 'user_register', function ( $user_id ) {
	if ( ! did_action( 'register_new_user' ) && empty( $_POST['cdmm_t'] ) ) { return; }
	$u = get_userdata( $user_id );
	if ( $u && ! user_can( $u, 'edit_posts' ) ) { $u->set_role( 'subscriber' ); }
	update_user_meta( $user_id, 'cdmm_joined_via', 'signup' );
	if ( isset( $_POST['cdmm_why'] ) ) {
		update_user_meta( $user_id, 'cdmm_why', mb_substr( trim( sanitize_textarea_field( wp_unslash( $_POST['cdmm_why'] ) ) ), 0, 500 ) );
	}
} );

/* ---------- keep members out of wp-admin ---------- */
add_filter( 'show_admin_bar', function ( $show ) {
	return cdmm_is_member_only() ? false : $show;
} );
add_action( 'admin_init', function () {
	if ( wp_doing_ajax() || ( defined( 'DOING_CRON' ) && DOING_CRON ) ) { return; }
	global $pagenow;
	if ( 'admin-post.php' === $pagenow ) { return; }
	if ( cdmm_is_member_only() ) {
		wp_safe_redirect( cdmm_account_url() );
		exit;
	}
} );
add_filter( 'login_redirect', function ( $to, $requested, $user ) {
	if ( ! ( $user instanceof WP_User ) || ! cdmm_is_member_only( $user ) ) { return $to; }
	if ( '' === (string) $requested || false !== strpos( (string) $requested, '/wp-admin' ) ) { return cdmm_account_url(); }
	return $to;
}, 100, 3 );
add_filter( 'registration_redirect', function () {
	return add_query_arg( 'checkemail', 'registered', wp_login_url() );
} );

/* ---------- branded login and sign-up screen ---------- */
add_action( 'login_enqueue_scripts', function () {
	wp_enqueue_style( 'cdmm-fonts', 'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600&display=swap', array(), null );
	wp_enqueue_style( 'cdmm-login', plugins_url( 'assets/login.css', __FILE__ ), array(), cdmm_asset_ver( 'assets/login.css' ) );
} );
add_filter( 'login_body_class', function ( $classes, $action ) {
	if ( 'register' === $action ) { $classes[] = 'cdmm-register'; }
	return $classes;
}, 10, 2 );
add_filter( 'login_headerurl', function () { return home_url( '/' ); } );
add_filter( 'login_headertext', function () { return 'Castle Danger Music Company'; } );
add_filter( 'login_message', function ( $msg ) {
	$action = isset( $_REQUEST['action'] ) ? sanitize_key( $_REQUEST['action'] ) : 'login';
	if ( 'register' === $action ) {
		$coffee = 'https://buymeacoffee.com/castledangermusic';
		return '<div class="cdmm-intro cdmm-reg">'
			. '<p class="cdmm-eyebrow"><span>01 // Members</span><i aria-hidden="true"></i><b>&#9679; Sign-ups open</b></p>'
			. '<h2 class="cdmm-title">Backstage <span>pass</span></h2>'
			. '<p class="cdmm-lead">Castle Danger Music Company builds apps and plugins and shares them free of charge. If you would like to support the work, you can <a href="' . esc_url( $coffee ) . '" target="_blank" rel="noopener">buy us a coffee</a>.</p>'
			. '<p class="cdmm-lead">Create a free account and help us build better apps and plugins.</p>'
			. '<ul class="cdmm-perks">'
			. '<li><strong>Shape our software.</strong> Wherever we can, we build a web app first, then test it, refine it and work out the bugs. The ones worth taking further become DAW plugins. As a member, you can be part of that process by testing early versions and sharing your feedback.</li>'
			. '<li><strong>Suggest new apps and plugins.</strong> Tell us what you would like to see built next.</li>'
			. '<li><strong>Submit presets.</strong> Many of our apps let members submit their own presets. If you create one you think belongs in a plugin&rsquo;s factory presets, send it in.</li>'
			. '</ul>'
			. '<p class="cdmm-small">Choose a username and enter your email address. We review every new account before it is activated; once yours is approved, we will email you a link to set your password. We never send spam.</p>'
			. '</div>';
	}
	if ( 'login' === $action && empty( $_GET['checkemail'] ) && empty( $_GET['loggedout'] ) && empty( $msg ) ) {
		return '<div class="cdmm-intro"><p class="cdmm-kick">Backstage login</p></div>';
	}
	return $msg;
} );

/* ---------- Account page ---------- */
add_action( 'wp_enqueue_scripts', function () {
	wp_register_style( 'cdmm', plugins_url( 'assets/members.css', __FILE__ ), array(), cdmm_asset_ver( 'assets/members.css' ) );
} );

/* Never cache the Account page: it is different for everyone. */
add_action( 'template_redirect', function () {
	if ( ! is_singular() ) { return; }
	$post = get_queried_object();
	if ( $post && ( false !== strpos( (string) $post->post_content, '[cdm_account' ) || false !== strpos( (string) $post->post_content, '[cdm_register' ) || false !== strpos( (string) $post->post_content, '[cdm_login' ) ) ) {
		if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
		nocache_headers();
	}
} );

function cdmm_notice() {
	$map = array(
		'saved'   => array( 'ok', 'Saved.' ),
		'pw'      => array( 'ok', 'Password changed.' ),
		'pwshort' => array( 'err', 'Your new password needs at least 10 characters.' ),
		'pwmatch' => array( 'err', 'The two new passwords don\'t match.' ),
		'pwold'   => array( 'err', 'Your current password isn\'t right.' ),
		'name'    => array( 'err', 'Please enter a display name.' ),
		'delpw'   => array( 'err', 'Your password isn\'t right, so your account was not deleted.' ),
		'delck'   => array( 'err', 'Tick the box to confirm you want to delete your account.' ),
		'staff'   => array( 'err', 'Staff accounts can\'t be deleted here.' ),
	);
	$k = isset( $_GET['cdmm'] ) ? sanitize_key( $_GET['cdmm'] ) : '';
	if ( ! isset( $map[ $k ] ) ) { return ''; }
	return '<p class="cdmm-note cdmm-' . $map[ $k ][0] . '" role="status">' . esc_html( $map[ $k ][1] ) . '</p>';
}

add_shortcode( 'cdm_account', function () {
	wp_enqueue_style( 'cdmm' );
	$icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7"/></svg>';
	ob_start();
	echo '<div class="cdmm">';
	if ( ! is_user_logged_in() ) {
		echo '<p class="cdmm-kick">Members</p><h3 class="cdmm-h">Log in</h3>';
		echo '<p class="cdmm-p">Log in to update your profile and password.</p>';
		echo '<div class="cdmm-btns"><a class="cdr-btn cdr-red" href="' . esc_url( wp_login_url( cdmm_account_url() ) ) . '">Log in ' . $icon . '</a>';
		if ( get_option( 'users_can_register' ) ) {
			echo '<a class="cdr-btn cdr-line" href="' . esc_url( wp_registration_url() ) . '">Create an account ' . $icon . '</a>';
		}
		echo '</div></div>';
		return ob_get_clean();
	}
	$u     = wp_get_current_user();
	$staff = user_can( $u, 'edit_posts' );
	$post  = esc_url( admin_url( 'admin-post.php' ) );
	echo cdmm_notice();
	echo '<p class="cdmm-meta">Member since ' . esc_html( date_i18n( 'F j, Y', strtotime( $u->user_registered ) ) ) . '</p>';
	if ( current_user_can( 'manage_options' ) ) {
		$rep = get_page_by_path( 'reports' );
		$url = $rep ? get_permalink( $rep ) : home_url( '/reports/' );
		echo '<div class="cdmm-admin"><p class="cdmm-t">Admin</p><p class="cdmm-p">Only site admins can see this.</p><a class="cdr-btn cdr-red" href="' . esc_url( $url ) . '">Bug tracker &amp; dev apps ' . $icon . '</a></div>';
	} elseif ( current_user_can( 'cdm_dev_apps' ) && ! cdmm_is_pending( $u->ID ) ) {
		$san = get_page_by_path( 'apps-in-development' );
		$url = $san ? get_permalink( $san ) : home_url( '/apps-in-development/' );
		echo '<div class="cdmm-admin"><p class="cdmm-t">Apps in development</p><p class="cdmm-p">You can try the apps we are still building. Things may change or break, so please keep the links to yourself.</p><a class="cdr-btn cdr-red" href="' . esc_url( $url ) . '">Apps in development ' . $icon . '</a></div>';
	}
	echo '<div class="cdmm-grid">';

	echo '<div class="cdmm-block"><p class="cdmm-t">Profile</p>';
	echo '<form method="post" action="' . $post . '" class="cdmm-form"><input type="hidden" name="action" value="cdmm_profile">' . wp_nonce_field( 'cdmm_profile', '_cdmm', true, false );
	echo '<label class="cdmm-f"><span>Display name</span><input type="text" name="display_name" maxlength="60" required value="' . esc_attr( $u->display_name ) . '"></label>';
	echo '<button type="submit" class="cdr-btn cdr-line">Save</button></form></div>';

	echo '<div class="cdmm-block"><p class="cdmm-t">Change password</p>';
	echo '<form method="post" action="' . $post . '" class="cdmm-form"><input type="hidden" name="action" value="cdmm_password">' . wp_nonce_field( 'cdmm_password', '_cdmm', true, false );
	echo '<label class="cdmm-f"><span>Current password</span><input type="password" name="old" autocomplete="current-password" required></label>';
	echo '<label class="cdmm-f"><span>New password (10+ characters)</span><input type="password" name="new1" autocomplete="new-password" minlength="10" required></label>';
	echo '<label class="cdmm-f"><span>New password again</span><input type="password" name="new2" autocomplete="new-password" minlength="10" required></label>';
	echo '<button type="submit" class="cdr-btn cdr-line">Change password</button></form></div>';
	echo '</div>';

	$dis = $staff ? ' disabled' : '';
	echo '<details class="cdmm-block cdmm-danger"><summary class="cdmm-t">Delete my account</summary>';
	echo '<form method="post" action="' . $post . '" class="cdmm-form"><input type="hidden" name="action" value="cdmm_delete">' . wp_nonce_field( 'cdmm_delete', '_cdmm', true, false );
	echo '<p class="cdmm-p">This removes your account and the details stored with it, straight away. It can\'t be undone.</p>';
	if ( $staff ) {
		echo '<p class="cdmm-note cdmm-err">You are signed in as staff, so this is a preview: staff accounts can\'t be deleted from here. Members see the same form with the button working.</p>';
	}
	echo '<label class="cdmm-f"><span>Password</span><input type="password" name="pw" autocomplete="current-password" required' . $dis . '></label>';
	echo '<label class="cdmm-ck"><input type="checkbox" name="sure" value="1" required' . $dis . '> <span>Yes, delete my account</span></label>';
	echo '<button type="submit" class="cdr-btn cdr-red"' . $dis . '>Delete my account</button></form></details>';

	echo '<p class="cdmm-out"><a href="' . esc_url( wp_logout_url( home_url( '/' ) ) ) . '">Log out</a></p>';
	echo '</div>';
	return ob_get_clean();
} );

/* ---------- Account page form handlers ---------- */
function cdmm_back( $code ) {
	wp_safe_redirect( add_query_arg( 'cdmm', $code, cdmm_account_url() ) );
	exit;
}
add_action( 'admin_post_cdmm_profile', function () {
	check_admin_referer( 'cdmm_profile', '_cdmm' );
	$name = isset( $_POST['display_name'] ) ? sanitize_text_field( wp_unslash( $_POST['display_name'] ) ) : '';
	if ( '' === $name ) { cdmm_back( 'name' ); }
	wp_update_user( array( 'ID' => get_current_user_id(), 'display_name' => mb_substr( $name, 0, 60 ) ) );
	cdmm_back( 'saved' );
} );
add_action( 'admin_post_cdmm_password', function () {
	check_admin_referer( 'cdmm_password', '_cdmm' );
	$u    = wp_get_current_user();
	$old  = isset( $_POST['old'] ) ? (string) wp_unslash( $_POST['old'] ) : '';
	$new1 = isset( $_POST['new1'] ) ? (string) wp_unslash( $_POST['new1'] ) : '';
	$new2 = isset( $_POST['new2'] ) ? (string) wp_unslash( $_POST['new2'] ) : '';
	if ( ! wp_check_password( $old, $u->user_pass, $u->ID ) ) { cdmm_back( 'pwold' ); }
	if ( strlen( $new1 ) < 10 ) { cdmm_back( 'pwshort' ); }
	if ( $new1 !== $new2 ) { cdmm_back( 'pwmatch' ); }
	wp_set_password( $new1, $u->ID );
	wp_set_auth_cookie( $u->ID, true );
	cdmm_back( 'pw' );
} );
add_action( 'admin_post_cdmm_delete', function () {
	check_admin_referer( 'cdmm_delete', '_cdmm' );
	$u = wp_get_current_user();
	if ( user_can( $u, 'edit_posts' ) ) { cdmm_back( 'staff' ); }
	if ( empty( $_POST['sure'] ) ) { cdmm_back( 'delck' ); }
	$pw = isset( $_POST['pw'] ) ? (string) wp_unslash( $_POST['pw'] ) : '';
	if ( ! wp_check_password( $pw, $u->user_pass, $u->ID ) ) { cdmm_back( 'delpw' ); }
	require_once ABSPATH . 'wp-admin/includes/user.php';
	$id = $u->ID;
	wp_logout();
	wp_delete_user( $id );
	wp_safe_redirect( add_query_arg( 'cdmm', 'deleted', cdmm_account_url() ) );
	exit;
} );
/* Logged-out visitors who hit a members form just go to the Account page. */
foreach ( array( 'cdmm_profile', 'cdmm_password', 'cdmm_delete' ) as $a ) {
	add_action( 'admin_post_nopriv_' . $a, function () { wp_safe_redirect( cdmm_account_url() ); exit; } );
}

require_once plugin_dir_path( __FILE__ ) . 'includes/approval.php';
require_once plugin_dir_path( __FILE__ ) . 'includes/prerelease.php';
require_once plugin_dir_path( __FILE__ ) . 'includes/stages.php';
/* Formerly separate plugins: CDM Community and CDM Supporters. */
require_once plugin_dir_path( __FILE__ ) . 'includes/community.php';
require_once plugin_dir_path( __FILE__ ) . 'includes/supporters.php';
require_once plugin_dir_path( __FILE__ ) . 'includes/quicklinks.php';

/* ---------- privacy: add account data to the policy guide and the exporter ---------- */
add_action( 'admin_init', function () {
	if ( function_exists( 'wp_add_privacy_policy_content' ) ) {
		wp_add_privacy_policy_content( 'Castle Danger Members', '<p>Member accounts store a username, email address, display name, a hashed password, the date you joined and what you told us about why you want an account. New accounts are reviewed before they are activated; requests that are not approved, or are still waiting after 30 days, are deleted. Members can delete their account from the Account page at any time.</p>' );
	}
} );

/* ---------- sign-up page on the site ([cdm_register]) ---------- */
function cdmm_register_page_url() {
	$page = get_page_by_path( 'register' );
	if ( $page && 'publish' === $page->post_status && false !== strpos( (string) $page->post_content, '[cdm_register' ) ) {
		return get_permalink( $page );
	}
	return '';
}
add_filter( 'register_url', function ( $url ) {
	$r = cdmm_register_page_url();
	return $r ? $r : $url;
} );
/* Send visitors from wp-login.php?action=register to the page with the site header. */
add_action( 'login_form_register', function () {
	if ( 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : '' ) ) { return; }
	$r = cdmm_register_page_url();
	if ( $r ) { wp_safe_redirect( $r ); exit; }
} );

$GLOBALS['cdmm_reg_errors'] = null;
add_action( 'template_redirect', function () {
	if ( empty( $_POST['cdmm_register'] ) || ! is_singular() ) { return; }
	$post = get_queried_object();
	if ( ! $post || false === strpos( (string) $post->post_content, '[cdm_register' ) ) { return; }
	if ( is_user_logged_in() || ! get_option( 'users_can_register' ) ) { return; }
	$login = isset( $_POST['user_login'] ) ? (string) wp_unslash( $_POST['user_login'] ) : '';
	$email = isset( $_POST['user_email'] ) ? (string) wp_unslash( $_POST['user_email'] ) : '';
	$res   = register_new_user( $login, $email );
	if ( is_wp_error( $res ) ) {
		$GLOBALS['cdmm_reg_errors'] = $res;
		return;
	}
	wp_safe_redirect( add_query_arg( 'cdmm', 'requested', get_permalink( $post ) ) );
	exit;
}, 5 );

add_shortcode( 'cdm_register', function () {
	wp_enqueue_style( 'cdmm' );
	$icon   = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7"/></svg>';
	$coffee = 'https://buymeacoffee.com/castledangermusic';
	ob_start();
	echo '<div class="cdmm cdmm-regpage">';
	if ( isset( $_GET['cdmm'] ) && 'requested' === $_GET['cdmm'] ) {
		echo '<p class="cdmm-kick">Request received</p><h3 class="cdmm-h">Thanks, you&rsquo;re on the list</h3>';
		echo '<p class="cdmm-p">We review every new account before it is activated. Once yours is approved, we will email you a link to set your password. Keep an eye on your inbox (and your spam folder, just in case).</p>';
		echo '<div class="cdmm-btns"><a class="cdr-btn cdr-line" href="' . esc_url( home_url( '/' ) ) . '">Back to the site ' . $icon . '</a></div></div>';
		return ob_get_clean();
	}
	if ( is_user_logged_in() ) {
		echo '<p class="cdmm-kick">Members</p><h3 class="cdmm-h">You&rsquo;re already in</h3>';
		echo '<p class="cdmm-p">You already have a backstage pass.</p>';
		echo '<div class="cdmm-btns"><a class="cdr-btn cdr-red" href="' . esc_url( cdmm_account_url() ) . '">Your account ' . $icon . '</a></div></div>';
		return ob_get_clean();
	}
	if ( ! get_option( 'users_can_register' ) ) {
		echo '<p class="cdmm-kick">Members</p><h3 class="cdmm-h">Sign-ups are closed</h3>';
		echo '<p class="cdmm-p">We are not taking new members right now. Please check back soon.</p></div>';
		return ob_get_clean();
	}
	$err   = $GLOBALS['cdmm_reg_errors'];
	$login = isset( $_POST['user_login'] ) ? sanitize_user( wp_unslash( $_POST['user_login'] ) ) : '';
	$email = isset( $_POST['user_email'] ) ? sanitize_email( wp_unslash( $_POST['user_email'] ) ) : '';
	echo '<div class="cdmm-grid cdmm-reggrid">';
	echo '<div class="cdmm-regcopy">';
	echo '<p class="cdmm-p">Castle Danger Music Company builds apps and plugins and shares them free of charge. If you would like to support the work, you can <a href="' . esc_url( $coffee ) . '" target="_blank" rel="noopener">buy us a coffee</a>.</p>';
	echo '<p class="cdmm-p">Create a free account and help us build better apps and plugins.</p>';
	echo '<ul class="cdmm-perks">';
	echo '<li><strong>Shape our software.</strong> Wherever we can, we build a web app first, then test it, refine it and work out the bugs. The ones worth taking further become DAW plugins. As a member, you can be part of that process by testing early versions and sharing your feedback.</li>';
	echo '<li><strong>Suggest new apps and plugins.</strong> Tell us what you would like to see built next.</li>';
	echo '<li><strong>Submit presets.</strong> Many of our apps let members submit their own presets. If you create one you think belongs in a plugin&rsquo;s factory presets, send it in.</li>';
	echo '</ul>';
	echo '<p class="cdmm-fine">Choose a username and enter your email address. We review every new account before it is activated; once yours is approved, we will email you a link to set your password. We never send spam.</p>';
	echo '</div>';
	echo '<div class="cdmm-block cdmm-regbox"><p class="cdmm-t">Request a backstage pass</p>';
	if ( is_wp_error( $err ) ) {
		foreach ( $err->get_error_messages() as $m ) {
			echo '<p class="cdmm-note cdmm-err" role="alert">' . wp_kses( $m, array( 'strong' => array(), 'a' => array( 'href' => array() ) ) ) . '</p>';
		}
	}
	echo '<form method="post" action="' . esc_url( get_permalink() ) . '" class="cdmm-form cdmm-regform">';
	echo '<input type="hidden" name="cdmm_register" value="1">';
	echo '<label class="cdmm-f"><span>Username</span><input type="text" name="user_login" autocomplete="username" autocapitalize="off" maxlength="60" required value="' . esc_attr( $login ) . '"></label>';
	echo '<label class="cdmm-f"><span>Email</span><input type="email" name="user_email" autocomplete="email" maxlength="100" required value="' . esc_attr( $email ) . '"></label>';
	do_action( 'register_form' );
	echo '<button type="submit" class="cdr-btn cdr-red">Get a backstage pass ' . $icon . '</button>';
	echo '</form>';
	echo '<p class="cdmm-fine">Already a member? <a href="' . esc_url( wp_login_url( cdmm_account_url() ) ) . '">Log in</a></p>';
	echo '</div></div></div>';
	return ob_get_clean();
} );

/* ---------- log-in page on the site ([cdm_login]) ---------- */
function cdmm_login_page_url() {
	$page = get_page_by_path( 'login' );
	if ( $page && 'publish' === $page->post_status && false !== strpos( (string) $page->post_content, '[cdm_login' ) ) {
		return get_permalink( $page );
	}
	return '';
}
add_filter( 'login_url', function ( $url, $redirect, $reauth ) {
	$page = cdmm_login_page_url();
	if ( ! $page ) { return $url; }
	if ( $redirect ) { $page = add_query_arg( 'redirect_to', rawurlencode( $redirect ), $page ); }
	if ( $reauth ) { $page = add_query_arg( 'reauth', '1', $page ); }
	return $page;
}, 20, 3 );
/* Plain visits to wp-login.php go to the site page. Add ?native=1 to use the WordPress screen. */
add_action( 'login_init', function () {
	if ( 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : '' ) ) { return; }
	$action = isset( $_REQUEST['action'] ) ? sanitize_key( $_REQUEST['action'] ) : 'login';
	if ( 'login' !== $action || isset( $_GET['native'] ) || isset( $_GET['interim-login'] ) ) { return; }
	$page = cdmm_login_page_url();
	if ( ! $page ) { return; }
	$args = array();
	foreach ( array( 'redirect_to', 'loggedout', 'checkemail', 'reauth' ) as $k ) {
		if ( isset( $_GET[ $k ] ) ) { $args[ $k ] = rawurlencode( wp_unslash( $_GET[ $k ] ) ); }
	}
	wp_safe_redirect( add_query_arg( $args, $page ) );
	exit;
} );
/* A failed log-in from the site page goes back to it with a message. */
add_action( 'wp_login_failed', function ( $username, $error = null ) {
	if ( empty( $_POST['cdmm_front'] ) ) { return; }
	$page = cdmm_login_page_url();
	if ( ! $page ) { return; }
	$code = ( $error instanceof WP_Error ) ? $error->get_error_code() : '';
	$args = array( 'login' => 'cdmm_pending' === $code ? 'pending' : 'failed' );
	if ( ! empty( $_POST['redirect_to'] ) ) { $args['redirect_to'] = rawurlencode( wp_unslash( $_POST['redirect_to'] ) ); }
	wp_safe_redirect( add_query_arg( $args, $page ) );
	exit;
}, 10, 2 );

add_shortcode( 'cdm_login', function () {
	wp_enqueue_style( 'cdmm' );
	$icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7"/></svg>';
	ob_start();
	echo '<div class="cdmm cdmm-loginpage">';
	if ( is_user_logged_in() && empty( $_GET['reauth'] ) ) {
		echo '<p class="cdmm-kick">Members</p><h3 class="cdmm-h">You&rsquo;re logged in</h3>';
		echo '<div class="cdmm-btns"><a class="cdr-btn cdr-red" href="' . esc_url( cdmm_account_url() ) . '">Your account ' . $icon . '</a>';
		echo '<a class="cdr-btn cdr-line" href="' . esc_url( wp_logout_url( home_url( '/' ) ) ) . '">Log out</a></div></div>';
		return ob_get_clean();
	}
	$notes = array(
		'failed'  => array( 'err', 'That username or password isn&rsquo;t right. Please try again.' ),
		'pending' => array( 'err', '<strong>Your account is waiting for approval.</strong> We will email you as soon as it is ready.' ),
	);
	$l = isset( $_GET['login'] ) ? sanitize_key( $_GET['login'] ) : '';
	if ( isset( $notes[ $l ] ) ) {
		echo '<p class="cdmm-note cdmm-' . $notes[ $l ][0] . '" role="alert">' . $notes[ $l ][1] . '</p>';
	} elseif ( ! empty( $_GET['loggedout'] ) ) {
		echo '<p class="cdmm-note cdmm-ok" role="status">You are now logged out.</p>';
	} elseif ( isset( $_GET['checkemail'] ) && 'confirm' === $_GET['checkemail'] ) {
		echo '<p class="cdmm-note cdmm-ok" role="status">Check your email for a link to reset your password.</p>';
	} elseif ( ! empty( $_GET['reauth'] ) ) {
		echo '<p class="cdmm-note cdmm-err" role="status">Your session has expired. Please log in again.</p>';
	}
	$to = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( wp_unslash( $_GET['redirect_to'] ), '' ) : '';
	echo '<p class="cdmm-t">Log in</p>';
	echo '<form method="post" action="' . esc_url( site_url( 'wp-login.php', 'login_post' ) ) . '" class="cdmm-form cdmm-loginform">';
	echo '<input type="hidden" name="cdmm_front" value="1">';
	if ( $to ) { echo '<input type="hidden" name="redirect_to" value="' . esc_attr( $to ) . '">'; }
	echo '<label class="cdmm-f"><span>Username or email</span><input type="text" name="log" autocomplete="username" autocapitalize="off" required></label>';
	echo '<label class="cdmm-f"><span>Password</span><input type="password" name="pwd" autocomplete="current-password" required></label>';
	echo '<label class="cdmm-ck"><input type="checkbox" name="rememberme" value="forever"> Remember me</label>';
	echo '<button type="submit" class="cdr-btn cdr-red">Log in ' . $icon . '</button>';
	echo '</form>';
	echo '<p class="cdmm-fine"><a href="' . esc_url( wp_lostpassword_url() ) . '">Forgot your password?</a>';
	if ( get_option( 'users_can_register' ) ) {
		echo ' &nbsp;//&nbsp; New here? <a href="' . esc_url( wp_registration_url() ) . '">Join</a>';
	}
	echo '</p></div>';
	return ob_get_clean();
} );

/* ---------- Password reset on a site page (slug reset-password, with [cdm_lostpassword]) ---------- */
function cdmm_reset_page_url() {
	$page = get_page_by_path( 'reset-password' );
	if ( $page && 'publish' === $page->post_status && false !== strpos( (string) $page->post_content, '[cdm_lostpassword' ) ) {
		return get_permalink( $page );
	}
	return '';
}
add_filter( 'lostpassword_url', function ( $url, $redirect ) {
	$page = cdmm_reset_page_url();
	if ( ! $page ) { return $url; }
	return $redirect ? add_query_arg( 'redirect_to', rawurlencode( $redirect ), $page ) : $page;
}, 20, 2 );
/* Plain visits to the WordPress lost-password screen go to the site page. Add ?native=1 to use the WordPress screen. */
add_action( 'login_init', function () {
	if ( 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : '' ) ) { return; }
	$action = isset( $_REQUEST['action'] ) ? sanitize_key( $_REQUEST['action'] ) : '';
	if ( ! in_array( $action, array( 'lostpassword', 'retrievepassword' ), true ) || isset( $_GET['native'] ) ) { return; }
	$page = cdmm_reset_page_url();
	if ( ! $page ) { return; }
	$args = array();
	if ( isset( $_GET['error'] ) ) { $args['reset'] = sanitize_key( $_GET['error'] ); }
	wp_safe_redirect( add_query_arg( $args, $page ) );
	exit;
} );
/* A reset request from the site page that can't be sent goes back to it with a message. */
add_action( 'lostpassword_post', function ( $errors, $user_data = false ) {
	if ( empty( $_POST['cdmm_front'] ) ) { return; }
	if ( ( $errors instanceof WP_Error && $errors->has_errors() ) || ! $user_data ) {
		$page = cdmm_reset_page_url();
		if ( ! $page ) { return; }
		wp_safe_redirect( add_query_arg( 'reset', 'failed', $page ) );
		exit;
	}
}, 99, 2 );

/* Keep the reset page out of search results and the sitemap, like the log-in page. */
add_filter( 'wp_robots', function ( $robots ) {
	if ( is_page( 'reset-password' ) ) { $robots['noindex'] = true; $robots['follow'] = true; unset( $robots['index'] ); }
	return $robots;
}, 20 );
add_filter( 'cdm_sitemap_hidden_pages', function ( $ids ) {
	$p = get_page_by_path( 'reset-password' );
	if ( $p ) { $ids[] = (int) $p->ID; }
	return $ids;
} );

add_shortcode( 'cdm_lostpassword', function () {
	wp_enqueue_style( 'cdmm' );
	$icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7"/></svg>';
	ob_start();
	echo '<div class="cdmm cdmm-loginpage">';
	$notes = array(
		'failed'     => 'We couldn&rsquo;t find an account with that username or email. Please check it and try again.',
		'expiredkey' => 'That reset link has expired. Enter your username or email to get a new one.',
		'invalidkey' => 'That reset link isn&rsquo;t valid any more. Enter your username or email to get a new one.',
	);
	$r = isset( $_GET['reset'] ) ? sanitize_key( $_GET['reset'] ) : '';
	if ( isset( $notes[ $r ] ) ) {
		echo '<p class="cdmm-note cdmm-err" role="alert">' . $notes[ $r ] . '</p>';
	}
	$login = cdmm_login_page_url();
	$done  = add_query_arg( 'checkemail', 'confirm', $login ? $login : wp_login_url() );
	echo '<p class="cdmm-t">Reset your password</p>';
	echo '<p class="cdmm-p">Enter your username or email address and we&rsquo;ll email you a link to choose a new password.</p>';
	echo '<form method="post" action="' . esc_url( network_site_url( 'wp-login.php?action=lostpassword', 'login_post' ) ) . '" class="cdmm-form cdmm-loginform">';
	echo '<input type="hidden" name="cdmm_front" value="1"><input type="hidden" name="redirect_to" value="' . esc_attr( $done ) . '">';
	echo '<label class="cdmm-f"><span>Username or email</span><input type="text" name="user_login" autocomplete="username" autocapitalize="off" required></label>';
	echo '<button type="submit" class="cdr-btn cdr-red">Email me a reset link ' . $icon . '</button>';
	echo '</form>';
	echo '<p class="cdmm-fine">Remembered it? <a href="' . esc_url( wp_login_url() ) . '">Log in</a>';
	if ( get_option( 'users_can_register' ) ) {
		echo ' &nbsp;//&nbsp; New here? <a href="' . esc_url( wp_registration_url() ) . '">Join</a>';
	}
	echo '</p></div>';
	return ob_get_clean();
} );

/* Logged-out visitors to the Account page go straight to the log-in page. */
add_action( 'template_redirect', function () {
	if ( is_user_logged_in() || ! is_singular() ) { return; }
	$post = get_queried_object();
	if ( ! $post || false === strpos( (string) $post->post_content, '[cdm_account' ) ) { return; }
	$login = cdmm_login_page_url();
	if ( ! $login ) { return; }
	nocache_headers();
	wp_safe_redirect( add_query_arg( 'redirect_to', rawurlencode( get_permalink( $post ) ), $login ) );
	exit;
}, 4 );

/*
 * Links to the Join page all say "Join" (the Join page itself still says backstage pass).
 * The header's login panel and phone menu live in the Divi header layout, so relabel them here.
 */
add_action( 'wp_footer', function () {
	?>
<script id="cdmm-join-labels">
(function(){
	document.querySelectorAll('a.cdr-lp-join,a.cdr-mnjoin').forEach(function(a){
		if(!/backstage/i.test(a.textContent)){return;}
		a.textContent = a.classList.contains('cdr-lp-join') ? 'New here? Join \u2192' : 'Join';
	});
	/* One "Apps" link instead of Web Apps / Mobile Apps (the dropdown and phone sub-items are hidden in theme CSS). */
	document.querySelectorAll('.cdr-dd-t').forEach(function(a){a.removeAttribute('aria-haspopup');});
	document.querySelectorAll('.cdr-menu a.cdr-mnsub[href="/interactive-applications/"]').forEach(function(a){a.textContent='Apps';a.classList.remove('cdr-mnsub');});
})();
</script>
	<?php
}, 99 );

/* The Mobile Apps page was folded into the Apps page (Dec 2026). Send old links to its section there. */
add_action( 'template_redirect', function () {
	$path = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
	if ( 'mobile-apps' === $path ) {
		wp_safe_redirect( home_url( '/interactive-applications/#mobile' ), 301 );
		exit;
	}
}, 1 );

/*
 * Castle Danger Studio's project URL opens the full-screen app, which duplicates its landing page
 * (/castle-danger-studio/). Keep the app URL out of search results and the sitemap.
 */
add_filter( 'wp_robots', function ( $robots ) {
	if ( is_singular( 'project' ) && 'castle-danger-studio' === get_post_field( 'post_name', get_queried_object_id() ) ) {
		$robots['noindex'] = true;
		$robots['follow']  = true;
		unset( $robots['max-image-preview'] );
	}
	return $robots;
} );
add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'project' === $post_type ) {
		$p = get_page_by_path( 'castle-danger-studio', OBJECT, 'project' );
		if ( $p ) { $args['post__not_in'] = array_merge( (array) ( $args['post__not_in'] ?? array() ), array( $p->ID ) ); }
	}
	return $args;
}, 10, 2 );
