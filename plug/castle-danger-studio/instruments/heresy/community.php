<?php
/**
 * Heresy community presets: members submit sounds from Heresy in Castle Danger Studio,
 * you review them in WP admin (Heresy Presets), and approved presets appear for everyone
 * in Heresy's "Community" preset group. Same data and settings as the original Heresy plugin.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Allowed preset parameters: [min, max] for numbers, list of ids for choices. */
function cdm_heresy_param_spec() {
	// One list for the whole plugin: community-rest.php owns it.
	return function_exists( 'cds_hxr_param_spec' ) ? cds_hxr_param_spec() : array();
}

/** Keeps only known parameters with legal values. */
function cdm_heresy_clean_params( $raw ) {
	$out = array();
	if ( ! is_array( $raw ) ) { return $out; }
	foreach ( cdm_heresy_param_spec() as $key => $rule ) {
		if ( ! array_key_exists( $key, $raw ) ) { continue; }
		$v = $raw[ $key ];
		if ( is_string( $rule[0] ) ) {
			if ( is_string( $v ) && in_array( $v, $rule, true ) ) { $out[ $key ] = $v; }
		} elseif ( is_numeric( $v ) && is_finite( (float) $v ) ) {
			$out[ $key ] = round( min( $rule[1], max( $rule[0], (float) $v ) ), 4 );
		}
	}
	return $out;
}

/** Where "Play in Heresy" opens: Castle Danger Studio, unless set otherwise. */
function cdm_heresy_app_url() {
	$url = get_option( 'cdm_heresy_app_url', '' );
	if ( $url && false === strpos( $url, '/project/heresy' ) ) { return $url; }
	return home_url( '/project/castle-danger-studio/' );
}

function cdm_heresy_review_url( $id ) {
	return add_query_arg( 'heresy_review', (int) $id, cdm_heresy_app_url() );
}

function cdm_heresy_clip( $s, $len ) {
	return trim( wp_html_excerpt( (string) $s, $len, '' ) );
}

add_action( 'init', 'cdm_heresy_register_cpt' );
function cdm_heresy_register_cpt() {
	register_post_type( 'heresy_preset', array(
		'labels'          => array(
			'name'               => 'Heresy Presets',
			'singular_name'      => 'Heresy Preset',
			'menu_name'          => 'Heresy Presets',
			'all_items'          => 'Submissions',
			'edit_item'          => 'Review preset',
			'search_items'       => 'Search presets',
			'not_found'          => 'No presets yet.',
			'not_found_in_trash' => 'No rejected presets.',
		),
		'public'          => false,
		'show_ui'         => true,
		'show_in_menu'    => true,
		'show_in_rest'    => false,
		'menu_position'   => 26,
		'menu_icon'       => 'dashicons-format-audio',
		'supports'        => array( 'title' ),
		'capability_type' => 'post',
		'map_meta_cap'    => true,
		'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
	) );
}

/* ---------- REST: public list, member submit, reviewer preview ---------- */
/* REST routes live in community-rest.php (cds_hxr_*); this file keeps the post type and the admin screens. */
function cdm_heresy_rest_routes() {
	register_rest_route( 'heresy/v1', '/presets', array(
		array( 'methods' => 'GET', 'callback' => 'cdm_heresy_rest_list', 'permission_callback' => '__return_true' ),
		array( 'methods' => 'POST', 'callback' => 'cdm_heresy_rest_submit', 'permission_callback' => function () {
			return is_user_logged_in() ? true : new WP_Error( 'login_required', 'Log in to share presets.', array( 'status' => 401 ) );
		} ),
	) );
	register_rest_route( 'heresy/v1', '/presets/(?P<id>\d+)', array(
		array( 'methods' => 'GET', 'callback' => 'cdm_heresy_rest_one', 'permission_callback' => function () { return current_user_can( 'edit_posts' ); } ),
		array( 'methods' => 'DELETE', 'callback' => 'cdm_heresy_rest_delete', 'permission_callback' => function () {
			return is_user_logged_in() ? true : new WP_Error( 'login_required', 'Log in to manage your sounds.', array( 'status' => 401 ) );
		} ),
	) );
}

function cdm_heresy_preset_data( $post ) {
	$params = json_decode( (string) get_post_meta( $post->ID, '_heresy_params', true ), true );
	return array(
		'id'          => $post->ID,
		'name'        => html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' ),
		'author'      => (string) get_post_meta( $post->ID, '_heresy_author', true ),
		'description' => (string) get_post_meta( $post->ID, '_heresy_desc', true ),
		'params'      => is_array( $params ) ? $params : array(),
		'status'      => $post->post_status,
	);
}

function cdm_heresy_rest_list( $r = null ) {
	if ( $r instanceof WP_REST_Request && $r->get_param( 'mine' ) ) {
		if ( ! is_user_logged_in() ) {
			return new WP_Error( 'login_required', 'Log in to see your sounds.', array( 'status' => 401 ) );
		}
		$mine  = array();
		$posts = get_posts( array( 'post_type' => 'heresy_preset', 'post_status' => array( 'publish', 'pending' ), 'numberposts' => 200, 'orderby' => 'title', 'order' => 'ASC', 'meta_key' => '_heresy_user', 'meta_value' => get_current_user_id() ) );
		foreach ( $posts as $p ) {
			$mine[] = cdm_heresy_preset_data( $p );
		}
		$res = new WP_REST_Response( $mine, 200 );
		$res->header( 'Cache-Control', 'no-store' );
		return $res;
	}
	$list = get_transient( 'cdm_heresy_community' );
	if ( false === $list ) {
		$list  = array();
		$posts = get_posts( array( 'post_type' => 'heresy_preset', 'post_status' => 'publish', 'numberposts' => 300, 'orderby' => 'title', 'order' => 'ASC' ) );
		foreach ( $posts as $p ) {
			$d = cdm_heresy_preset_data( $p );
			unset( $d['status'] );
			$list[] = $d;
		}
		set_transient( 'cdm_heresy_community', $list, DAY_IN_SECONDS );
	}
	$res = new WP_REST_Response( $list, 200 );
	$res->header( 'Cache-Control', 'public, max-age=300' );
	return $res;
}

function cdm_heresy_rest_one( WP_REST_Request $r ) {
	$post = get_post( (int) $r['id'] );
	if ( ! $post || 'heresy_preset' !== $post->post_type ) {
		return new WP_Error( 'not_found', 'Preset not found.', array( 'status' => 404 ) );
	}
	return cdm_heresy_preset_data( $post );
}

function cdm_heresy_rest_submit( WP_REST_Request $r ) {
	// Bots fill the hidden field: accept quietly and keep nothing.
	if ( '' !== trim( (string) $r->get_param( 'website' ) ) ) {
		return array( 'ok' => true );
	}
	if ( (int) $r->get_param( 'elapsed' ) < 3000 ) {
		return new WP_Error( 'too_fast', 'Give it a few seconds and try again.', array( 'status' => 429 ) );
	}
	$uid = get_current_user_id();
	$key = 'cdm_heresy_rl_u' . $uid;
	$n   = (int) get_transient( $key );
	if ( $n >= 30 ) {
		return new WP_Error( 'rate_limited', 'You have sent several presets already. Try again in an hour.', array( 'status' => 429 ) );
	}

	$name   = sanitize_text_field( cdm_heresy_clip( $r->get_param( 'name' ), 40 ) );
	$author = sanitize_text_field( cdm_heresy_clip( $r->get_param( 'author' ), 40 ) );
	$desc   = sanitize_text_field( cdm_heresy_clip( $r->get_param( 'description' ), 160 ) );
	if ( '' === $name || '' === $author ) {
		return new WP_Error( 'missing', 'Add a preset name and your name.', array( 'status' => 400 ) );
	}
	if ( preg_match( '~https?://|www\.|<|\[url~i', $name . ' ' . $author . ' ' . $desc ) ) {
		return new WP_Error( 'links', 'Links are not allowed in names or descriptions.', array( 'status' => 400 ) );
	}
	$params = cdm_heresy_clean_params( $r->get_param( 'params' ) );
	if ( count( $params ) < 10 ) {
		return new WP_Error( 'bad_patch', 'That preset could not be read.', array( 'status' => 400 ) );
	}

	$status   = current_user_can( 'edit_others_posts' ) ? 'publish' : 'pending';
	$existing = get_posts( array( 'post_type' => 'heresy_preset', 'post_status' => array( 'publish', 'pending' ), 'numberposts' => 1, 'title' => $name, 'meta_key' => '_heresy_user', 'meta_value' => $uid ) );
	$updated  = ! empty( $existing );
	if ( $updated ) {
		$id = (int) $existing[0]->ID;
		wp_update_post( array( 'ID' => $id, 'post_status' => $status ) );
	} else {
		$id = wp_insert_post( array( 'post_type' => 'heresy_preset', 'post_status' => $status, 'post_title' => $name ), true );
		if ( is_wp_error( $id ) ) {
			return new WP_Error( 'save_failed', 'Could not save the sound. Try again later.', array( 'status' => 500 ) );
		}
	}
	update_post_meta( $id, '_heresy_params', wp_slash( wp_json_encode( $params ) ) );
	update_post_meta( $id, '_heresy_author', $author );
	update_post_meta( $id, '_heresy_desc', $desc );
	update_post_meta( $id, '_heresy_user', $uid );
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );

	delete_transient( 'cdm_heresy_community' );
	if ( 'pending' === $status && '1' === (string) get_option( 'cdm_heresy_notify', '1' ) ) {
		$to = get_option( 'cdm_heresy_notify_email', '' );
		$to = is_email( $to ) ? $to : get_option( 'admin_email' );
		$msg = ( $updated ? "A Heresy preset was updated and is waiting for review again.\n\n" : "A new Heresy preset is waiting for review.\n\n" )
			. 'Name: ' . $name . "\n"
			. 'Credit: ' . $author . "\n"
			. 'Member: ' . wp_get_current_user()->user_login . ' (' . wp_get_current_user()->user_email . ")\n"
			. ( $desc ? 'Description: ' . $desc . "\n" : '' )
			. "\nPlay it (open Heresy in the studio): " . cdm_heresy_review_url( $id ) . "\n"
			. 'Review: ' . admin_url( 'edit.php?post_status=pending&post_type=heresy_preset' ) . "\n";
		wp_mail( $to, 'New Heresy preset to review: ' . $name, $msg );
	}
	return array( 'ok' => true, 'id' => (int) $id, 'updated' => $updated, 'status' => $status );
}

function cdm_heresy_rest_delete( WP_REST_Request $r ) {
	$post = get_post( (int) $r['id'] );
	if ( ! $post || 'heresy_preset' !== $post->post_type || 'trash' === $post->post_status ) {
		return new WP_Error( 'not_found', 'Sound not found.', array( 'status' => 404 ) );
	}
	if ( (int) get_post_meta( $post->ID, '_heresy_user', true ) !== get_current_user_id() && ! current_user_can( 'edit_others_posts' ) ) {
		return new WP_Error( 'forbidden', 'You can only delete your own sounds.', array( 'status' => 403 ) );
	}
	wp_trash_post( $post->ID );
	delete_transient( 'cdm_heresy_community' );
	return array( 'deleted' => true );
}

/* Clear the public list whenever a preset changes. */
function cdm_heresy_flush_list( $post_id = 0 ) {
	if ( $post_id && 'heresy_preset' !== get_post_type( $post_id ) ) { return; }
	delete_transient( 'cdm_heresy_community' );
}
add_action( 'save_post_heresy_preset', 'cdm_heresy_flush_list' );
add_action( 'trashed_post', 'cdm_heresy_flush_list' );
add_action( 'untrashed_post', 'cdm_heresy_flush_list' );
add_action( 'deleted_post', 'cdm_heresy_flush_list' );
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'heresy_preset' === $post->post_type && $new !== $old ) { delete_transient( 'cdm_heresy_community' ); }
}, 10, 3 );

/* ---------- Admin: list, row actions, review box ---------- */
add_filter( 'manage_heresy_preset_posts_columns', function ( $c ) {
	return array(
		'cb'        => isset( $c['cb'] ) ? $c['cb'] : '',
		'title'     => 'Preset',
		'hp_author' => 'Credit',
		'hp_desc'   => 'Description',
		'hp_status' => 'Status',
		'date'      => 'Submitted',
	);
} );
add_action( 'manage_heresy_preset_posts_custom_column', function ( $col, $id ) {
	if ( 'hp_author' === $col ) {
		echo esc_html( get_post_meta( $id, '_heresy_author', true ) );
		$u = get_userdata( (int) get_post_meta( $id, '_heresy_user', true ) );
		if ( $u ) { echo '<br><a href="' . esc_url( get_edit_user_link( $u->ID ) ) . '" style="color:#787c82">' . esc_html( $u->user_login ) . '</a>'; }
	}
	if ( 'hp_desc' === $col ) { echo esc_html( get_post_meta( $id, '_heresy_desc', true ) ); }
	if ( 'hp_status' === $col ) {
		$s = get_post_status( $id );
		echo 'publish' === $s ? '<strong style="color:#1a7f37">Approved, live in the app</strong>' : ( 'pending' === $s ? '<strong style="color:#b32d2e">Waiting for review</strong>' : esc_html( $s ) );
	}
}, 10, 2 );

add_filter( 'post_row_actions', function ( $actions, $post ) {
	if ( 'heresy_preset' !== $post->post_type ) { return $actions; }
	if ( 'trash' === $post->post_status ) { return $actions; }
	$new = array();
	$new['hp_play'] = '<a href="' . esc_url( cdm_heresy_review_url( $post->ID ) ) . '" target="_blank" rel="noopener">Play in Heresy</a>';
	$base = admin_url( 'admin-post.php?action=cdm_heresy_status&id=' . $post->ID );
	if ( 'publish' !== $post->post_status ) {
		$new['hp_approve'] = '<a href="' . esc_url( wp_nonce_url( $base . '&to=publish', 'cdm_heresy_status_' . $post->ID ) ) . '" style="color:#1a7f37;font-weight:600">Approve</a>';
	} else {
		$new['hp_unpublish'] = '<a href="' . esc_url( wp_nonce_url( $base . '&to=pending', 'cdm_heresy_status_' . $post->ID ) ) . '">Take down</a>';
	}
	$new['edit'] = '<a href="' . esc_url( get_edit_post_link( $post->ID ) ) . '">Edit details</a>';
	$new['trash'] = '<a href="' . esc_url( get_delete_post_link( $post->ID ) ) . '" style="color:#b32d2e">Reject</a>';
	return $new;
}, 10, 2 );

add_action( 'admin_post_cdm_heresy_status', function () {
	$id = isset( $_GET['id'] ) ? (int) $_GET['id'] : 0;
	$to = isset( $_GET['to'] ) ? sanitize_key( wp_unslash( $_GET['to'] ) ) : '';
	check_admin_referer( 'cdm_heresy_status_' . $id );
	if ( ! current_user_can( 'edit_post', $id ) || 'heresy_preset' !== get_post_type( $id ) || ! in_array( $to, array( 'publish', 'pending' ), true ) ) {
		wp_die( 'Not allowed.' );
	}
	wp_update_post( array( 'ID' => $id, 'post_status' => $to ) );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=heresy_preset' ) );
	exit;
} );

add_action( 'add_meta_boxes_heresy_preset', function () {
	add_meta_box( 'cdm_heresy_review', 'Review', 'cdm_heresy_review_box', 'heresy_preset', 'normal', 'high' );
} );
function cdm_heresy_review_box( $post ) {
	wp_nonce_field( 'cdm_heresy_meta', 'cdm_heresy_meta_nonce' );
	$author = get_post_meta( $post->ID, '_heresy_author', true );
	$desc   = get_post_meta( $post->ID, '_heresy_desc', true );
	$params = json_decode( (string) get_post_meta( $post->ID, '_heresy_params', true ), true );
	echo '<p><a class="button button-primary" href="' . esc_url( cdm_heresy_review_url( $post->ID ) ) . '" target="_blank" rel="noopener">Play it in Heresy</a></p>';
	echo '<p>This opens Castle Danger Studio. Open Heresy there (Add melody, then Heresy) and the preset is waiting under <strong>Under review</strong> in its preset list.</p>';
	echo '<p>Approve it with <strong>Publish</strong>. Reject it with <strong>Move to Trash</strong>.</p>';
	echo '<p><label for="cdm_hp_author"><strong>Credit</strong></label><br><input type="text" class="regular-text" id="cdm_hp_author" name="cdm_hp_author" maxlength="40" value="' . esc_attr( $author ) . '"></p>';
	echo '<p><label for="cdm_hp_desc"><strong>Description</strong></label><br><input type="text" class="large-text" id="cdm_hp_desc" name="cdm_hp_desc" maxlength="160" value="' . esc_attr( $desc ) . '"></p>';
	if ( is_array( $params ) ) {
		echo '<details><summary>Preset settings (' . count( $params ) . ')</summary><p style="columns:3;font-family:monospace">';
		foreach ( $params as $k => $v ) { echo esc_html( $k . ': ' . $v ) . '<br>'; }
		echo '</p></details>';
	}
}
add_action( 'save_post_heresy_preset', function ( $id ) {
	if ( ! isset( $_POST['cdm_heresy_meta_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cdm_heresy_meta_nonce'] ) ), 'cdm_heresy_meta' ) ) { return; }
	if ( ! current_user_can( 'edit_post', $id ) ) { return; }
	if ( isset( $_POST['cdm_hp_author'] ) ) { update_post_meta( $id, '_heresy_author', sanitize_text_field( cdm_heresy_clip( wp_unslash( $_POST['cdm_hp_author'] ), 40 ) ) ); }
	if ( isset( $_POST['cdm_hp_desc'] ) ) { update_post_meta( $id, '_heresy_desc', sanitize_text_field( cdm_heresy_clip( wp_unslash( $_POST['cdm_hp_desc'] ), 160 ) ) ); }
	delete_transient( 'cdm_heresy_community' );
}, 20 );

/* Waiting-count bubble on the menu. */
add_action( 'admin_menu', function () {
	global $menu;
	$count = (int) wp_count_posts( 'heresy_preset' )->pending;
	if ( ! $count || ! is_array( $menu ) ) { return; }
	foreach ( $menu as $i => $item ) {
		if ( isset( $item[2] ) && 'edit.php?post_type=heresy_preset' === $item[2] ) {
			$menu[ $i ][0] .= ' <span class="awaiting-mod"><span class="pending-count">' . $count . '</span></span>';
		}
	}
}, 99 );

/* ---------- Settings ---------- */
add_action( 'admin_menu', function () {
	add_submenu_page( 'edit.php?post_type=heresy_preset', 'Heresy preset settings', 'Settings', 'manage_options', 'cdm-heresy-settings', 'cdm_heresy_settings_page' );
} );
add_action( 'admin_init', function () {
	register_setting( 'cdm_heresy', 'cdm_heresy_notify', array( 'type' => 'string', 'default' => '1', 'sanitize_callback' => function ( $v ) { return '1' === (string) $v ? '1' : '0'; } ) );
	register_setting( 'cdm_heresy', 'cdm_heresy_notify_email', array( 'type' => 'string', 'default' => '', 'sanitize_callback' => 'sanitize_email' ) );
	register_setting( 'cdm_heresy', 'cdm_heresy_app_url', array( 'type' => 'string', 'default' => '', 'sanitize_callback' => 'esc_url_raw' ) );
} );
function cdm_heresy_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$notify = get_option( 'cdm_heresy_notify', '1' );
	?>
	<div class="wrap">
		<h1>Heresy preset settings</h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'cdm_heresy' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Email alerts</th>
					<td>
						<input type="hidden" name="cdm_heresy_notify" value="0">
						<label><input type="checkbox" name="cdm_heresy_notify" value="1" <?php checked( '1', $notify ); ?>> Email me when someone submits a preset</label>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="cdm_heresy_notify_email">Send alerts to</label></th>
					<td>
						<input type="email" class="regular-text" id="cdm_heresy_notify_email" name="cdm_heresy_notify_email" value="<?php echo esc_attr( get_option( 'cdm_heresy_notify_email', '' ) ); ?>" placeholder="<?php echo esc_attr( get_option( 'admin_email' ) ); ?>">
						<p class="description">Leave empty to use the site admin email.</p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="cdm_heresy_app_url">Studio page</label></th>
					<td>
						<input type="url" class="regular-text" id="cdm_heresy_app_url" name="cdm_heresy_app_url" value="<?php echo esc_attr( get_option( 'cdm_heresy_app_url', '' ) ); ?>" placeholder="<?php echo esc_attr( home_url( '/project/castle-danger-studio/' ) ); ?>">
						<p class="description">Where "Play in Heresy" opens. Leave empty for Castle Danger Studio.</p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
