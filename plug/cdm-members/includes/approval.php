<?php
/**
 * Castle Danger Members: new sign-ups wait for an administrator's approval.
 *
 * A sign-up gets the user meta cdmm_status = pending. Pending members can't log in or reset a
 * password, and get no password email. An administrator approves or denies them from
 * Users (a "Pending approval" view, row links and bulk actions). Approval sends the welcome
 * email with the set-password link; denial deletes the account and sends a short note.
 * Requests still pending after CDMM_PENDING_DAYS are deleted by a daily clean-up.
 * Accounts without the meta (everyone who joined before this) are treated as approved.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( ! defined( 'CDMM_PENDING_DAYS' ) ) { define( 'CDMM_PENDING_DAYS', 30 ); }

function cdmm_is_pending( $user_id ) {
	return 'pending' === get_user_meta( (int) $user_id, 'cdmm_status', true );
}
function cdmm_pending_ids() {
	return get_users( array( 'meta_key' => 'cdmm_status', 'meta_value' => 'pending', 'fields' => 'ID', 'number' => 500 ) );
}
function cdmm_users_url( $args = array() ) {
	return add_query_arg( $args, admin_url( 'users.php' ) );
}
function cdmm_site_name() {
	return wp_specialchars_decode( get_option( 'blogname' ), ENT_QUOTES );
}

/* Mark front-end sign-ups as pending (runs after the role is set in the main file). */
add_action( 'user_register', function ( $user_id ) {
	if ( empty( $_POST['cdmm_t'] ) ) { return; }
	$u = get_userdata( $user_id );
	if ( ! $u || user_can( $u, 'edit_posts' ) ) { return; }
	update_user_meta( $user_id, 'cdmm_status', 'pending' );
}, 20 );

/* No password email and no stock admin email for pending sign-ups: we send our own. */
add_filter( 'wp_send_new_user_notification_to_user', function ( $send, $user ) {
	return ( $user instanceof WP_User && cdmm_is_pending( $user->ID ) ) ? false : $send;
}, 10, 2 );
add_filter( 'wp_send_new_user_notification_to_admin', function ( $send, $user ) {
	return ( $user instanceof WP_User && cdmm_is_pending( $user->ID ) ) ? false : $send;
}, 10, 2 );
add_action( 'register_new_user', function ( $user_id ) {
	if ( ! cdmm_is_pending( $user_id ) ) { return; }
	$u = get_userdata( $user_id );
	$n = count( cdmm_pending_ids() );
	$body  = "A new member is waiting for approval on " . cdmm_site_name() . ".\n\n";
	$body .= "Username: " . $u->user_login . "\nEmail: " . $u->user_email . "\n\n";
	$body .= "Why they want a backstage pass:\n" . get_user_meta( $user_id, 'cdmm_why', true ) . "\n\n";
	$body .= "Members waiting: " . $n . "\nReview them here: " . cdmm_users_url( array( 'cdmm_status' => 'pending' ) ) . "\n\n";
	$body .= "Requests still waiting after " . CDMM_PENDING_DAYS . " days are deleted automatically.\n";
	wp_mail( get_option( 'admin_email' ), '[' . cdmm_site_name() . '] New member waiting for approval', $body );
}, 20 );

/* After signing up: say the request is in, instead of "check your email". */
add_filter( 'wp_login_errors', function ( $errors ) {
	if ( isset( $_GET['checkemail'] ) && 'registered' === $_GET['checkemail'] && $errors instanceof WP_Error ) {
		$errors->remove( 'registered' );
		$errors->add( 'cdmm_pending', '<strong>Thanks, your request is in.</strong> We review new accounts before they are activated. Once yours is approved, we will email you a link to set your password.', 'message' );
	}
	return $errors;
} );

/* Pending members can't log in or reset a password yet. */
add_filter( 'authenticate', function ( $user ) {
	if ( $user instanceof WP_User && cdmm_is_pending( $user->ID ) ) {
		return new WP_Error( 'cdmm_pending', '<strong>Your account is waiting for approval.</strong> We will email you as soon as it is ready.' );
	}
	return $user;
}, 99 );
add_filter( 'allow_password_reset', function ( $allow, $user_id ) {
	if ( cdmm_is_pending( $user_id ) ) {
		return new WP_Error( 'cdmm_pending', '<strong>Your account is waiting for approval.</strong> We will email you a link to set your password once it is approved.' );
	}
	return $allow;
}, 10, 2 );

/* ---------- approve / deny ---------- */
function cdmm_approve( $user_id ) {
	$u = get_userdata( $user_id );
	if ( ! $u || ! cdmm_is_pending( $user_id ) ) { return false; }
	delete_user_meta( $user_id, 'cdmm_status' );
	update_user_meta( $user_id, 'cdmm_approved', time() );
	$key = get_password_reset_key( $u );
	$set = is_wp_error( $key ) ? wp_lostpassword_url() : network_site_url( 'wp-login.php?action=rp&key=' . $key . '&login=' . rawurlencode( $u->user_login ), 'login' );
	$body  = "Hi " . $u->user_login . ",\n\n";
	$body .= "Welcome to Castle Danger Music Company. Your account has been approved.\n\n";
	$body .= "Set your password here:\n" . $set . "\n\n";
	$body .= "Then log in any time from " . home_url( '/account/' ) . " to test new apps, send feedback and submit presets.\n\n";
	$body .= "Castle Danger Music Company\nWe make music.\n";
	wp_mail( $u->user_email, 'Welcome to ' . cdmm_site_name() . ': your account is approved', $body );
	return true;
}
function cdmm_deny( $user_id ) {
	$u = get_userdata( $user_id );
	if ( ! $u || ! cdmm_is_pending( $user_id ) || user_can( $u, 'edit_posts' ) ) { return false; }
	$body  = "Hi " . $u->user_login . ",\n\n";
	$body .= "Thanks for your interest in Castle Danger Music Company. We weren't able to approve your account request, and it has been removed.\n\n";
	$body .= "Our free apps and plugins are still open to everyone at " . home_url( '/' ) . "\n\n";
	$body .= "Castle Danger Music Company\n";
	wp_mail( $u->user_email, 'Your ' . cdmm_site_name() . ' account request', $body );
	require_once ABSPATH . 'wp-admin/includes/user.php';
	wp_delete_user( $user_id );
	return true;
}

/* Row links: Approve | Deny */
add_filter( 'user_row_actions', function ( $actions, $user ) {
	if ( ! current_user_can( 'promote_users' ) || ! cdmm_is_pending( $user->ID ) ) { return $actions; }
	$a = wp_nonce_url( admin_url( 'admin-post.php?action=cdmm_approve&user=' . $user->ID ), 'cdmm_review_' . $user->ID );
	$d = wp_nonce_url( admin_url( 'admin-post.php?action=cdmm_deny&user=' . $user->ID ), 'cdmm_review_' . $user->ID );
	return array_merge( array(
		'cdmm_approve' => '<a href="' . esc_url( $a ) . '" style="color:#008a20;font-weight:600">Approve</a>',
		'cdmm_deny'    => '<a href="' . esc_url( $d ) . '" style="color:#b32d2e" onclick="return confirm(\'Deny and delete this request?\')">Deny</a>',
	), $actions );
}, 10, 2 );
foreach ( array( 'cdmm_approve', 'cdmm_deny' ) as $cdmm_act ) {
	add_action( 'admin_post_' . $cdmm_act, function () use ( $cdmm_act ) {
		$id = isset( $_GET['user'] ) ? (int) $_GET['user'] : 0;
		if ( ! current_user_can( 'promote_users' ) ) { wp_die( 'Not allowed.' ); }
		check_admin_referer( 'cdmm_review_' . $id );
		$ok = 'cdmm_approve' === $cdmm_act ? cdmm_approve( $id ) : cdmm_deny( $id );
		wp_safe_redirect( cdmm_users_url( array( 'cdmm_status' => 'pending', 'cdmm_done' => ( 'cdmm_approve' === $cdmm_act ? 'approved' : 'denied' ), 'cdmm_n' => $ok ? 1 : 0 ) ) );
		exit;
	} );
}

/* Bulk actions on the Users screen. */
add_filter( 'bulk_actions-users', function ( $acts ) {
	if ( current_user_can( 'promote_users' ) ) {
		$acts['cdmm_bulk_approve'] = 'Approve members';
		$acts['cdmm_bulk_deny']    = 'Deny members';
	}
	return $acts;
} );
add_filter( 'handle_bulk_actions-users', function ( $to, $action, $ids ) {
	if ( ! in_array( $action, array( 'cdmm_bulk_approve', 'cdmm_bulk_deny' ), true ) || ! current_user_can( 'promote_users' ) ) { return $to; }
	$n = 0;
	foreach ( (array) $ids as $id ) {
		$n += ( 'cdmm_bulk_approve' === $action ? cdmm_approve( (int) $id ) : cdmm_deny( (int) $id ) ) ? 1 : 0;
	}
	return add_query_arg( array( 'cdmm_done' => 'cdmm_bulk_approve' === $action ? 'approved' : 'denied', 'cdmm_n' => $n ), remove_query_arg( array( 'cdmm_done', 'cdmm_n' ), $to ) );
}, 10, 3 );
add_action( 'admin_notices', function () {
	if ( empty( $_GET['cdmm_done'] ) || ! current_user_can( 'promote_users' ) ) { return; }
	$n    = isset( $_GET['cdmm_n'] ) ? (int) $_GET['cdmm_n'] : 0;
	$what = 'approved' === $_GET['cdmm_done'] ? 'approved. A welcome email with their set-password link is on its way' : 'denied and removed';
	echo '<div class="notice notice-success is-dismissible"><p>' . esc_html( $n . ( 1 === $n ? ' member ' : ' members ' ) . $what . '.' ) . '</p></div>';
} );

/* "Pending approval" view, filter and status column. */
add_filter( 'views_users', function ( $views ) {
	$n = count( cdmm_pending_ids() );
	$cur = isset( $_GET['cdmm_status'] ) && 'pending' === $_GET['cdmm_status'] ? ' class="current" aria-current="page"' : '';
	$views['cdmm_pending'] = '<a href="' . esc_url( cdmm_users_url( array( 'cdmm_status' => 'pending' ) ) ) . '"' . $cur . '>Pending approval <span class="count">(' . $n . ')</span></a>';
	return $views;
} );
add_action( 'pre_get_users', function ( $q ) {
	if ( ! is_admin() || ! isset( $_GET['cdmm_status'] ) || 'pending' !== $_GET['cdmm_status'] ) { return; }
	global $pagenow;
	if ( 'users.php' !== $pagenow ) { return; }
	$q->set( 'meta_key', 'cdmm_status' );
	$q->set( 'meta_value', 'pending' );
} );
add_filter( 'manage_users_columns', function ( $cols ) {
	$cols['cdmm_status'] = 'Member status';
	$cols['cdmm_why']    = 'Why they joined';
	return $cols;
} );
add_filter( 'manage_users_custom_column', function ( $out, $col, $user_id ) {
	if ( 'cdmm_why' === $col ) {
		$w = (string) get_user_meta( $user_id, 'cdmm_why', true );
		return '' === $w ? '&mdash;' : '<span title="' . esc_attr( $w ) . '">' . esc_html( mb_strimwidth( $w, 0, 160, '…' ) ) . '</span>';
	}
	if ( 'cdmm_status' !== $col ) { return $out; }
	if ( cdmm_is_pending( $user_id ) ) { return '<span style="color:#b26200;font-weight:600">Pending approval</span>'; }
	$t = (int) get_user_meta( $user_id, 'cdmm_approved', true );
	return $t ? 'Approved ' . esc_html( date_i18n( 'M j, Y', $t ) ) : 'Active';
}, 10, 3 );

/* Count bubble on the Users menu. */
add_action( 'admin_menu', function () {
	global $menu;
	if ( ! current_user_can( 'promote_users' ) || ! is_array( $menu ) ) { return; }
	$n = count( cdmm_pending_ids() );
	if ( ! $n ) { return; }
	foreach ( $menu as $i => $item ) {
		if ( isset( $item[2] ) && 'users.php' === $item[2] ) {
			$menu[ $i ][0] .= ' <span class="awaiting-mod"><span class="pending-count">' . (int) $n . '</span></span>';
			break;
		}
	}
}, 99 );

/* Daily clean-up of requests nobody approved. */
add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'cdmm_cleanup_pending' ) ) {
		wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'cdmm_cleanup_pending' );
	}
} );
add_action( 'cdmm_cleanup_pending', function () {
	require_once ABSPATH . 'wp-admin/includes/user.php';
	$cut = time() - CDMM_PENDING_DAYS * DAY_IN_SECONDS;
	foreach ( cdmm_pending_ids() as $id ) {
		$u = get_userdata( $id );
		if ( $u && ! user_can( $u, 'edit_posts' ) && strtotime( $u->user_registered . ' UTC' ) < $cut ) { wp_delete_user( $id ); }
	}
} );
