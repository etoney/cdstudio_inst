<?php
/**
 * Exhume community presets: members submit sounds from Exhume in Castle Danger Studio,
 * you review them in WP admin (Exhume Presets), and approved presets appear for everyone
 * in Exhume's "Community" preset group. Same data and settings as the original Exhume plugin.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Exhume patches are checked again in the synth when loaded; here they only need to be small and safe. */
function cdm_exhume_clean_list( $a ) {
	$o = array();
	foreach ( array_slice( array_values( (array) $a ), 0, 24 ) as $x ) {
		if ( is_array( $x ) ) {
			$y = array();
			foreach ( $x as $kk => $vv ) {
				if ( ! is_string( $kk ) || ! preg_match( '/^[A-Za-z]{1,8}$/', $kk ) ) { continue; }
				if ( is_bool( $vv ) ) { $y[ $kk ] = $vv; } elseif ( is_numeric( $vv ) ) { $y[ $kk ] = round( (float) $vv, 4 ); } elseif ( is_string( $vv ) ) { $y[ $kk ] = substr( wp_strip_all_tags( $vv ), 0, 24 ); }
			}
			$o[] = $y;
		} elseif ( is_string( $x ) ) {
			$o[] = substr( wp_strip_all_tags( $x ), 0, 24 );
		} elseif ( is_numeric( $x ) ) {
			$o[] = round( (float) $x, 4 );
		}
	}
	return $o;
}

function cdm_exhume_clean_params( $raw ) {
	$out = array();
	if ( ! is_array( $raw ) ) { return $out; }
	$n = 0;
	foreach ( $raw as $k => $v ) {
		if ( ++$n > 300 ) { break; }
		if ( ! is_string( $k ) || ! preg_match( '/^[A-Za-z][A-Za-z0-9_]{0,31}$/', $k ) ) { continue; }
		if ( is_bool( $v ) ) {
			$out[ $k ] = $v ? 1 : 0;
		} elseif ( is_int( $v ) || is_float( $v ) ) {
			if ( is_finite( (float) $v ) ) { $out[ $k ] = round( (float) $v, 5 ); }
		} elseif ( is_string( $v ) ) {
			$out[ $k ] = substr( wp_strip_all_tags( $v ), 0, 48 );
		} elseif ( is_array( $v ) && in_array( $k, array( 'mods', 'mn', 'fxOrder' ), true ) ) {
			$out[ $k ] = cdm_exhume_clean_list( $v );
		}
	}
	return $out;
}

/** Where "Play in Exhume" opens: Castle Danger Studio, unless set otherwise. */
function cdm_exhume_app_url() {
	$url = get_option( 'cdm_exhume_app_url', '' );
	if ( $url && false === strpos( $url, '/project/exhume' ) ) { return $url; }
	return home_url( '/project/castle-danger-studio/' );
}

function cdm_exhume_review_url( $id ) {
	return add_query_arg( 'exhume_review', (int) $id, cdm_exhume_app_url() );
}

function cdm_exhume_clip( $s, $len ) {
	return trim( wp_html_excerpt( (string) $s, $len, '' ) );
}

add_action( 'init', 'cdm_exhume_register_cpt' );
function cdm_exhume_register_cpt() {
	register_post_type( 'exhume_preset', array(
		'labels'          => array(
			'name'               => 'Exhume Presets',
			'singular_name'      => 'Exhume Preset',
			'menu_name'          => 'Exhume Presets',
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
		'menu_position'   => 27,
		'menu_icon'       => 'dashicons-format-audio',
		'supports'        => array( 'title' ),
		'capability_type' => 'post',
		'map_meta_cap'    => true,
		'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
	) );
}

/* ---------- REST: public list, member submit, reviewer preview ---------- */
add_action( 'rest_api_init', 'cdm_exhume_rest_routes' );
function cdm_exhume_rest_routes() {
	register_rest_route( 'exhume/v1', '/presets', array(
		array( 'methods' => 'GET', 'callback' => 'cdm_exhume_rest_list', 'permission_callback' => '__return_true' ),
		array( 'methods' => 'POST', 'callback' => 'cdm_exhume_rest_submit', 'permission_callback' => function () {
			return is_user_logged_in() ? true : new WP_Error( 'login_required', 'Log in to share presets.', array( 'status' => 401 ) );
		} ),
	) );
	register_rest_route( 'exhume/v1', '/presets/(?P<id>\d+)', array(
		array( 'methods' => 'GET', 'callback' => 'cdm_exhume_rest_one', 'permission_callback' => function () { return current_user_can( 'edit_posts' ); } ),
		array( 'methods' => 'DELETE', 'callback' => 'cdm_exhume_rest_delete', 'permission_callback' => function () {
			return is_user_logged_in() ? true : new WP_Error( 'login_required', 'Log in to manage your sounds.', array( 'status' => 401 ) );
		} ),
	) );
}

function cdm_exhume_preset_data( $post ) {
	$params = json_decode( (string) get_post_meta( $post->ID, '_exhume_params', true ), true );
	return array(
		'id'          => $post->ID,
		'name'        => html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' ),
		'author'      => (string) get_post_meta( $post->ID, '_exhume_author', true ),
		'description' => (string) get_post_meta( $post->ID, '_exhume_desc', true ),
		'params'      => is_array( $params ) ? $params : array(),
		'status'      => $post->post_status,
		'factory'     => '1' === (string) get_post_meta( $post->ID, '_exhume_factory', true ),
		'group'       => (string) get_post_meta( $post->ID, '_exhume_fgroup', true ),
		'cat'         => cdm_exhume_get_cat( $post->ID ),
	);
}

function cdm_exhume_rest_list( $r = null ) {
	if ( $r instanceof WP_REST_Request && $r->get_param( 'mine' ) ) {
		if ( ! is_user_logged_in() ) {
			return new WP_Error( 'login_required', 'Log in to see your sounds.', array( 'status' => 401 ) );
		}
		$mine  = array();
		$posts = get_posts( array( 'post_type' => 'exhume_preset', 'post_status' => array( 'publish', 'pending' ), 'numberposts' => 200, 'orderby' => 'title', 'order' => 'ASC', 'meta_key' => '_exhume_user', 'meta_value' => get_current_user_id() ) );
		foreach ( $posts as $p ) {
			$mine[] = cdm_exhume_preset_data( $p );
		}
		$res = new WP_REST_Response( $mine, 200 );
		$res->header( 'Cache-Control', 'no-store' );
		return $res;
	}
	$list = get_transient( 'cdm_exhume_community' );
	if ( false === $list ) {
		$list  = array();
		$posts = get_posts( array( 'post_type' => 'exhume_preset', 'post_status' => 'publish', 'numberposts' => 300, 'orderby' => 'title', 'order' => 'ASC' ) );
		foreach ( $posts as $p ) {
			$d = cdm_exhume_preset_data( $p );
			unset( $d['status'] );
			$list[] = $d;
		}
		set_transient( 'cdm_exhume_community', $list, DAY_IN_SECONDS );
	}
	$res = new WP_REST_Response( $list, 200 );
	$res->header( 'Cache-Control', 'public, max-age=300' );
	return $res;
}

function cdm_exhume_rest_one( WP_REST_Request $r ) {
	$post = get_post( (int) $r['id'] );
	if ( ! $post || 'exhume_preset' !== $post->post_type ) {
		return new WP_Error( 'not_found', 'Preset not found.', array( 'status' => 404 ) );
	}
	return cdm_exhume_preset_data( $post );
}

function cdm_exhume_rest_submit( WP_REST_Request $r ) {
	// Bots fill the hidden field: accept quietly and keep nothing.
	if ( '' !== trim( (string) $r->get_param( 'website' ) ) ) {
		return array( 'ok' => true );
	}
	if ( (int) $r->get_param( 'elapsed' ) < 3000 ) {
		return new WP_Error( 'too_fast', 'Give it a few seconds and try again.', array( 'status' => 429 ) );
	}
	$uid = get_current_user_id();
	$key = 'cdm_exhume_rl_u' . $uid;
	$n   = (int) get_transient( $key );
	if ( $n >= 30 ) {
		return new WP_Error( 'rate_limited', 'You have sent several presets already. Try again in an hour.', array( 'status' => 429 ) );
	}

	$name   = sanitize_text_field( cdm_exhume_clip( $r->get_param( 'name' ), 40 ) );
	$author = sanitize_text_field( cdm_exhume_clip( $r->get_param( 'author' ), 40 ) );
	$desc   = sanitize_text_field( cdm_exhume_clip( $r->get_param( 'description' ), 160 ) );
	if ( '' === $name || '' === $author ) {
		return new WP_Error( 'missing', 'Add a preset name and your name.', array( 'status' => 400 ) );
	}
	if ( preg_match( '~https?://|www\.|<|\[url~i', $name . ' ' . $author . ' ' . $desc ) ) {
		return new WP_Error( 'links', 'Links are not allowed in names or descriptions.', array( 'status' => 400 ) );
	}
	$params = cdm_exhume_clean_params( $r->get_param( 'params' ) );
	if ( count( $params ) < 10 ) {
		return new WP_Error( 'bad_patch', 'That preset could not be read.', array( 'status' => 400 ) );
	}

	$cat = sanitize_key( (string) $r->get_param( 'cat' ) );
	if ( ! isset( cdm_exhume_cats()[ $cat ] ) ) {
		return new WP_Error( 'no_cat', 'Pick a category so the sound goes to the right player.', array( 'status' => 400 ) );
	}
	$status   = current_user_can( 'edit_others_posts' ) ? 'publish' : 'pending';
	$existing = get_posts( array( 'post_type' => 'exhume_preset', 'post_status' => array( 'publish', 'pending' ), 'numberposts' => 1, 'title' => $name, 'meta_key' => '_exhume_user', 'meta_value' => $uid ) );
	$updated  = ! empty( $existing );
	if ( $updated ) {
		$id = (int) $existing[0]->ID;
		wp_update_post( array( 'ID' => $id, 'post_status' => $status ) );
	} else {
		$id = wp_insert_post( array( 'post_type' => 'exhume_preset', 'post_status' => $status, 'post_title' => $name ), true );
		if ( is_wp_error( $id ) ) {
			return new WP_Error( 'save_failed', 'Could not save the sound. Try again later.', array( 'status' => 500 ) );
		}
	}
	update_post_meta( $id, '_exhume_params', wp_slash( wp_json_encode( $params ) ) );
	update_post_meta( $id, '_exhume_author', $author );
	update_post_meta( $id, '_exhume_desc', $desc );
	update_post_meta( $id, '_exhume_user', $uid );
	update_post_meta( $id, '_exhume_cat', $cat );
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );

	delete_transient( 'cdm_exhume_community' );
	if ( 'pending' === $status && '1' === (string) get_option( 'cdm_exhume_notify', '1' ) ) {
		$to = get_option( 'cdm_exhume_notify_email', '' );
		$to = is_email( $to ) ? $to : get_option( 'admin_email' );
		$msg = ( $updated ? "An Exhume preset was updated and is waiting for review again.\n\n" : "A new Exhume preset is waiting for review.\n\n" )
			. 'Name: ' . $name . "\n"
			. 'Credit: ' . $author . "\n"
			. 'Category: ' . cdm_exhume_cats()[ $cat ] . "\n"
			. 'Member: ' . wp_get_current_user()->user_login . ' (' . wp_get_current_user()->user_email . ")\n"
			. ( $desc ? 'Description: ' . $desc . "\n" : '' )
			. "\nPlay it (open Exhume in the studio): " . cdm_exhume_review_url( $id ) . "\n"
			. 'Review: ' . admin_url( 'edit.php?post_status=pending&post_type=exhume_preset' ) . "\n";
		wp_mail( $to, 'New Exhume preset to review: ' . $name, $msg );
	}
	return array( 'ok' => true, 'id' => (int) $id, 'updated' => $updated, 'status' => $status );
}

function cdm_exhume_rest_delete( WP_REST_Request $r ) {
	$post = get_post( (int) $r['id'] );
	if ( ! $post || 'exhume_preset' !== $post->post_type || 'trash' === $post->post_status ) {
		return new WP_Error( 'not_found', 'Sound not found.', array( 'status' => 404 ) );
	}
	if ( (int) get_post_meta( $post->ID, '_exhume_user', true ) !== get_current_user_id() && ! current_user_can( 'edit_others_posts' ) ) {
		return new WP_Error( 'forbidden', 'You can only delete your own sounds.', array( 'status' => 403 ) );
	}
	wp_trash_post( $post->ID );
	delete_transient( 'cdm_exhume_community' );
	return array( 'deleted' => true );
}

/* Clear the public list whenever a preset changes. */
function cdm_exhume_flush_list( $post_id = 0 ) {
	if ( $post_id && 'exhume_preset' !== get_post_type( $post_id ) ) { return; }
	delete_transient( 'cdm_exhume_community' );
}
add_action( 'save_post_exhume_preset', 'cdm_exhume_flush_list' );
add_action( 'trashed_post', 'cdm_exhume_flush_list' );
add_action( 'untrashed_post', 'cdm_exhume_flush_list' );
add_action( 'deleted_post', 'cdm_exhume_flush_list' );
add_action( 'transition_post_status', function ( $new, $old, $post ) {
	if ( 'exhume_preset' === $post->post_type && $new !== $old ) { delete_transient( 'cdm_exhume_community' ); }
}, 10, 3 );

/* ---------- Admin: list, row actions, review box ---------- */
add_filter( 'manage_exhume_preset_posts_columns', function ( $c ) {
	return array(
		'cb'        => isset( $c['cb'] ) ? $c['cb'] : '',
		'title'     => 'Preset',
		'hp_author' => 'Credit',
		'hp_desc'   => 'Description',
		'hp_status' => 'Status',
		'date'      => 'Submitted',
	);
} );
add_action( 'manage_exhume_preset_posts_custom_column', function ( $col, $id ) {
	if ( 'hp_author' === $col ) {
		echo esc_html( get_post_meta( $id, '_exhume_author', true ) );
		$u = get_userdata( (int) get_post_meta( $id, '_exhume_user', true ) );
		if ( $u ) { echo '<br><a href="' . esc_url( get_edit_user_link( $u->ID ) ) . '" style="color:#787c82">' . esc_html( $u->user_login ) . '</a>'; }
	}
	if ( 'hp_desc' === $col ) { echo esc_html( get_post_meta( $id, '_exhume_desc', true ) ); }
	if ( 'hp_status' === $col ) {
		$s = get_post_status( $id );
		echo 'publish' === $s ? '<strong style="color:#1a7f37">Approved, live in the app</strong>' : ( 'pending' === $s ? '<strong style="color:#b32d2e">Waiting for review</strong>' : esc_html( $s ) );
	}
}, 10, 2 );

add_filter( 'post_row_actions', function ( $actions, $post ) {
	if ( 'exhume_preset' !== $post->post_type ) { return $actions; }
	if ( 'trash' === $post->post_status ) { return $actions; }
	$new = array();
	$new['hp_play'] = '<a href="' . esc_url( cdm_exhume_review_url( $post->ID ) ) . '" target="_blank" rel="noopener">Play in Exhume</a>';
	$base = admin_url( 'admin-post.php?action=cdm_exhume_status&id=' . $post->ID );
	if ( 'publish' !== $post->post_status ) {
		$new['hp_approve'] = '<a href="' . esc_url( wp_nonce_url( $base . '&to=publish', 'cdm_exhume_status_' . $post->ID ) ) . '" style="color:#1a7f37;font-weight:600">Approve</a>';
	} else {
		$new['hp_unpublish'] = '<a href="' . esc_url( wp_nonce_url( $base . '&to=pending', 'cdm_exhume_status_' . $post->ID ) ) . '">Take down</a>';
	}
	$new['edit'] = '<a href="' . esc_url( get_edit_post_link( $post->ID ) ) . '">Edit details</a>';
	$new['trash'] = '<a href="' . esc_url( get_delete_post_link( $post->ID ) ) . '" style="color:#b32d2e">Reject</a>';
	return $new;
}, 10, 2 );

add_action( 'admin_post_cdm_exhume_status', function () {
	$id = isset( $_GET['id'] ) ? (int) $_GET['id'] : 0;
	$to = isset( $_GET['to'] ) ? sanitize_key( wp_unslash( $_GET['to'] ) ) : '';
	check_admin_referer( 'cdm_exhume_status_' . $id );
	if ( ! current_user_can( 'edit_post', $id ) || 'exhume_preset' !== get_post_type( $id ) || ! in_array( $to, array( 'publish', 'pending' ), true ) ) {
		wp_die( 'Not allowed.' );
	}
	wp_update_post( array( 'ID' => $id, 'post_status' => $to ) );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=exhume_preset' ) );
	exit;
} );

add_action( 'add_meta_boxes_exhume_preset', function () {
	add_meta_box( 'cdm_exhume_review', 'Review', 'cdm_exhume_review_box', 'exhume_preset', 'normal', 'high' );
} );
function cdm_exhume_review_box( $post ) {
	wp_nonce_field( 'cdm_exhume_meta', 'cdm_exhume_meta_nonce' );
	$author = get_post_meta( $post->ID, '_exhume_author', true );
	$desc   = get_post_meta( $post->ID, '_exhume_desc', true );
	$params = json_decode( (string) get_post_meta( $post->ID, '_exhume_params', true ), true );
	echo '<p><a class="button button-primary" href="' . esc_url( cdm_exhume_review_url( $post->ID ) ) . '" target="_blank" rel="noopener">Play it in Exhume</a></p>';
	echo '<p>This opens Castle Danger Studio. Open Exhume there (add a lane, then choose Exhume as its instrument) and the preset is waiting under <strong>Under review</strong> in its preset list.</p>';
	echo '<p>Approve it with <strong>Publish</strong>. Reject it with <strong>Move to Trash</strong>.</p>';
	echo '<p><label for="cdm_hp_author"><strong>Credit</strong></label><br><input type="text" class="regular-text" id="cdm_hp_author" name="cdm_hp_author" maxlength="40" value="' . esc_attr( $author ) . '"></p>';
	echo '<p><label for="cdm_hp_desc"><strong>Description</strong></label><br><input type="text" class="large-text" id="cdm_hp_desc" name="cdm_hp_desc" maxlength="160" value="' . esc_attr( $desc ) . '"></p>';
	if ( is_array( $params ) ) {
		echo '<details><summary>Preset settings (' . count( $params ) . ')</summary><p style="columns:3;font-family:monospace">';
		foreach ( $params as $k => $v ) { echo esc_html( $k . ': ' . $v ) . '<br>'; }
		echo '</p></details>';
	}
}
add_action( 'save_post_exhume_preset', function ( $id ) {
	if ( ! isset( $_POST['cdm_exhume_meta_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cdm_exhume_meta_nonce'] ) ), 'cdm_exhume_meta' ) ) { return; }
	if ( ! current_user_can( 'edit_post', $id ) ) { return; }
	if ( isset( $_POST['cdm_hp_author'] ) ) { update_post_meta( $id, '_exhume_author', sanitize_text_field( cdm_exhume_clip( wp_unslash( $_POST['cdm_hp_author'] ), 40 ) ) ); }
	if ( isset( $_POST['cdm_hp_desc'] ) ) { update_post_meta( $id, '_exhume_desc', sanitize_text_field( cdm_exhume_clip( wp_unslash( $_POST['cdm_hp_desc'] ), 160 ) ) ); }
	delete_transient( 'cdm_exhume_community' );
}, 20 );

/* Waiting-count bubble on the menu. */
add_action( 'admin_menu', function () {
	global $menu;
	$count = (int) wp_count_posts( 'exhume_preset' )->pending;
	if ( ! $count || ! is_array( $menu ) ) { return; }
	foreach ( $menu as $i => $item ) {
		if ( isset( $item[2] ) && 'edit.php?post_type=exhume_preset' === $item[2] ) {
			$menu[ $i ][0] .= ' <span class="awaiting-mod"><span class="pending-count">' . $count . '</span></span>';
		}
	}
}, 99 );

/* ---------- Settings ---------- */
add_action( 'admin_menu', function () {
	add_submenu_page( 'edit.php?post_type=exhume_preset', 'Exhume preset settings', 'Settings', 'manage_options', 'cdm-exhume-settings', 'cdm_exhume_settings_page' );
} );
add_action( 'admin_init', function () {
	register_setting( 'cdm_exhume', 'cdm_exhume_notify', array( 'type' => 'string', 'default' => '1', 'sanitize_callback' => function ( $v ) { return '1' === (string) $v ? '1' : '0'; } ) );
	register_setting( 'cdm_exhume', 'cdm_exhume_notify_email', array( 'type' => 'string', 'default' => '', 'sanitize_callback' => 'sanitize_email' ) );
	register_setting( 'cdm_exhume', 'cdm_exhume_app_url', array( 'type' => 'string', 'default' => '', 'sanitize_callback' => 'esc_url_raw' ) );
} );
function cdm_exhume_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$notify = get_option( 'cdm_exhume_notify', '1' );
	?>
	<div class="wrap">
		<h1>Exhume preset settings</h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'cdm_exhume' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Email alerts</th>
					<td>
						<input type="hidden" name="cdm_exhume_notify" value="0">
						<label><input type="checkbox" name="cdm_exhume_notify" value="1" <?php checked( '1', $notify ); ?>> Email me when someone submits a preset</label>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="cdm_exhume_notify_email">Send alerts to</label></th>
					<td>
						<input type="email" class="regular-text" id="cdm_exhume_notify_email" name="cdm_exhume_notify_email" value="<?php echo esc_attr( get_option( 'cdm_exhume_notify_email', '' ) ); ?>" placeholder="<?php echo esc_attr( get_option( 'admin_email' ) ); ?>">
						<p class="description">Leave empty to use the site admin email.</p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="cdm_exhume_app_url">Studio page</label></th>
					<td>
						<input type="url" class="regular-text" id="cdm_exhume_app_url" name="cdm_exhume_app_url" value="<?php echo esc_attr( get_option( 'cdm_exhume_app_url', '' ) ); ?>" placeholder="<?php echo esc_attr( home_url( '/project/castle-danger-studio/' ) ); ?>">
						<p class="description">Where "Play in Exhume" opens. Leave empty for Castle Danger Studio.</p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

/* ---------- Promote to factory: a shared sound becomes a factory sound for everyone ---------- */
function cdm_exhume_set_factory( $id, $on, $group = '' ) {
	if ( $on ) {
		update_post_meta( $id, '_exhume_factory', '1' );
		if ( '' !== $group ) { update_post_meta( $id, '_exhume_fgroup', sanitize_text_field( substr( $group, 0, 40 ) ) ); }
		if ( 'publish' !== get_post_status( $id ) ) { wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' ) ); }
	} else {
		delete_post_meta( $id, '_exhume_factory' );
	}
	delete_transient( 'cdm_exhume_community' );
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'exhume/v1', '/presets/(?P<id>\d+)/factory', array(
		'methods'             => 'POST',
		'callback'            => function ( WP_REST_Request $r ) {
			$id = (int) $r['id'];
			if ( 'exhume_preset' !== get_post_type( $id ) || 'trash' === get_post_status( $id ) ) {
				return new WP_Error( 'not_found', 'Sound not found.', array( 'status' => 404 ) );
			}
			$on = (bool) $r->get_param( 'on' );
			cdm_exhume_set_factory( $id, $on, (string) $r->get_param( 'group' ) );
			return array( 'ok' => true, 'factory' => $on );
		},
		'permission_callback' => function () { return current_user_can( 'edit_others_posts' ); },
	), true );
	register_rest_route( 'exhume/v1', '/me', array(
		'methods'             => 'GET',
		'callback'            => function () { return array( 'canPromote' => current_user_can( 'edit_others_posts' ) ); },
		'permission_callback' => '__return_true',
	), true );
}, 21 );
add_filter( 'post_row_actions', function ( $actions, $post ) {
	if ( 'exhume_preset' !== $post->post_type || 'trash' === $post->post_status || ! current_user_can( 'edit_others_posts' ) ) { return $actions; }
	$on  = '1' === (string) get_post_meta( $post->ID, '_exhume_factory', true );
	$url = wp_nonce_url( admin_url( 'admin-post.php?action=cdm_exhume_factory&id=' . $post->ID . '&to=' . ( $on ? '0' : '1' ) ), 'cdm_exhume_factory_' . $post->ID );
	$actions['cdm_exhume_factory'] = '<a href="' . esc_url( $url ) . '" style="font-weight:600">' . ( $on ? 'Remove from factory' : 'Promote to factory' ) . '</a>';
	return $actions;
}, 20, 2 );
add_action( 'admin_post_cdm_exhume_factory', function () {
	$id = isset( $_GET['id'] ) ? (int) $_GET['id'] : 0;
	$to = isset( $_GET['to'] ) && '1' === (string) $_GET['to'];
	check_admin_referer( 'cdm_exhume_factory_' . $id );
	if ( ! current_user_can( 'edit_others_posts' ) || 'exhume_preset' !== get_post_type( $id ) ) { wp_die( 'Not allowed.' ); }
	cdm_exhume_set_factory( $id, $to );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=exhume_preset' ) );
	exit;
} );
add_filter( 'manage_exhume_preset_posts_columns', function ( $c ) { $c['cdm_exhume_fcol'] = 'Factory'; return $c; }, 20 );
add_action( 'manage_exhume_preset_posts_custom_column', function ( $col, $id ) {
	if ( 'cdm_exhume_fcol' === $col ) { echo '1' === (string) get_post_meta( $id, '_exhume_factory', true ) ? '<strong>&#9733; Factory</strong>' : '&mdash;'; }
}, 10, 2 );

/* ---------- Categories: the category picks which Castle Danger Studio player gets the sound ---------- */
function cdm_exhume_cats() {
	return array(
		'strings'  => 'Strings (Shriek)',
		'brass'    => 'Brass (Shriek)',
		'choir'    => 'Choir & Voices (Requiem)',
		'basslead' => 'Bass & Leads (Limbo)',
		'pads'     => 'Pads & Textures (Limbo)',
		'drone'    => 'Drone (Limbo)',
		'perc'     => 'Percussion (Ossuary)',
		'fx'       => 'FX (Graveyard)',
	);
}
function cdm_exhume_get_cat( $id ) {
	$c = (string) get_post_meta( $id, '_exhume_cat', true );
	if ( isset( cdm_exhume_cats()[ $c ] ) ) { return $c; }
	return 'pads';
}
function cdm_exhume_set_cat( $id, $cat ) {
	if ( ! isset( cdm_exhume_cats()[ $cat ] ) ) { return false; }
	update_post_meta( $id, '_exhume_cat', $cat );
	delete_transient( 'cdm_exhume_community' );
	return true;
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'exhume/v1', '/presets/(?P<id>\d+)/cat', array(
		'methods'             => 'POST',
		'callback'            => function ( WP_REST_Request $r ) {
			$id = (int) $r['id'];
			if ( 'exhume_preset' !== get_post_type( $id ) || 'trash' === get_post_status( $id ) ) {
				return new WP_Error( 'not_found', 'Sound not found.', array( 'status' => 404 ) );
			}
			if ( ! cdm_exhume_set_cat( $id, (string) $r->get_param( 'cat' ) ) ) {
				return new WP_Error( 'bad_cat', 'Unknown category.', array( 'status' => 400 ) );
			}
			return array( 'ok' => true, 'cat' => cdm_exhume_get_cat( $id ) );
		},
		'permission_callback' => function () { return current_user_can( 'edit_others_posts' ); },
	), true );
	register_rest_route( 'exhume/v1', '/cats', array(
		'methods'             => 'GET',
		'callback'            => 'cdm_exhume_cats',
		'permission_callback' => '__return_true',
	), true );
}, 22 );
add_filter( 'manage_exhume_preset_posts_columns', function ( $c ) { $c['cdm_exhume_ccol'] = 'Category'; return $c; }, 21 );
add_action( 'manage_exhume_preset_posts_custom_column', function ( $col, $id ) {
	if ( 'cdm_exhume_ccol' === $col ) { echo esc_html( cdm_exhume_cats()[ cdm_exhume_get_cat( $id ) ] ); }
}, 10, 2 );
add_action( 'restrict_manage_posts', function ( $type ) {
	if ( 'exhume_preset' !== $type ) { return; }
	$cur = isset( $_GET['cdm_exhume_cat'] ) ? sanitize_key( $_GET['cdm_exhume_cat'] ) : '';
	echo '<select name="cdm_exhume_cat"><option value="">All categories</option>';
	foreach ( cdm_exhume_cats() as $k => $label ) { echo '<option value="' . esc_attr( $k ) . '"' . selected( $cur, $k, false ) . '>' . esc_html( $label ) . '</option>'; }
	echo '</select>';
} );
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() || ! $q->is_main_query() || 'exhume_preset' !== $q->get( 'post_type' ) || empty( $_GET['cdm_exhume_cat'] ) ) { return; }
	$q->set( 'meta_query', array( array( 'key' => '_exhume_cat', 'value' => sanitize_key( $_GET['cdm_exhume_cat'] ) ) ) );
} );
add_action( 'add_meta_boxes_exhume_preset', function () {
	add_meta_box( 'cdm_exhume_catbox', 'Category (which player gets it)', function ( $post ) {
		wp_nonce_field( 'cdm_exhume_cat_save', 'cdm_exhume_cat_nonce' );
		$cur = cdm_exhume_get_cat( $post->ID );
		echo '<select name="cdm_exhume_cat_val" style="width:100%">';
		foreach ( cdm_exhume_cats() as $k => $label ) { echo '<option value="' . esc_attr( $k ) . '"' . selected( $cur, $k, false ) . '>' . esc_html( $label ) . '</option>'; }
		echo '</select>';
	}, 'exhume_preset', 'side', 'high' );
} );
add_action( 'save_post_exhume_preset', function ( $id ) {
	if ( ! isset( $_POST['cdm_exhume_cat_nonce'], $_POST['cdm_exhume_cat_val'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cdm_exhume_cat_nonce'] ) ), 'cdm_exhume_cat_save' ) ) { return; }
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_others_posts' ) ) { return; }
	cdm_exhume_set_cat( $id, sanitize_key( wp_unslash( $_POST['cdm_exhume_cat_val'] ) ) );
} );
add_action( 'quick_edit_custom_box', function ( $col, $type ) {
	if ( 'cdm_exhume_ccol' !== $col || 'exhume_preset' !== $type ) { return; }
	wp_nonce_field( 'cdm_exhume_cat_save', 'cdm_exhume_cat_nonce' );
	echo '<fieldset class="inline-edit-col-right"><div class="inline-edit-col"><label><span class="title">Category</span><select name="cdm_exhume_cat_val">';
	foreach ( cdm_exhume_cats() as $k => $label ) { echo '<option value="' . esc_attr( $k ) . '">' . esc_html( $label ) . '</option>'; }
	echo '</select></label></div></fieldset>';
}, 10, 2 );
add_action( 'admin_footer-edit.php', function () {
	if ( 'exhume_preset' !== get_current_screen()->post_type ) { return; }
	$map = array();
	foreach ( cdm_exhume_cats() as $k => $label ) { $map[ $label ] = $k; }
	?>
	<script>(function(){var m=<?php echo wp_json_encode( $map ); ?>;if(!window.inlineEditPost)return;var o=inlineEditPost.edit;inlineEditPost.edit=function(id){o.apply(this,arguments);var pid=typeof id==='object'?this.getId(id):id;var row=document.getElementById('post-'+pid),ed=document.getElementById('edit-'+pid);if(!row||!ed)return;var t=row.querySelector('td.column-cdm_exhume_ccol');var s=ed.querySelector('select[name="cdm_exhume_cat_val"]');if(t&&s&&m[t.textContent.trim()])s.value=m[t.textContent.trim()];};})();</script>
	<?php
} );
