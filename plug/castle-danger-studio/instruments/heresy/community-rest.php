<?php
/**
 * Heresy community presets, REST side (sharing is saving): list, My sounds, share, update and delete.
 * Loaded even while the old Heresy plugin is active, and registered last so these routes win.
 * Heresy community presets: members submit sounds from Heresy in Castle Danger Studio,
 * you review them in WP admin (Heresy Presets), and approved presets appear for everyone
 * in Heresy's "Community" preset group. Same data and settings as the original Heresy plugin.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Allowed preset parameters: [min, max] for numbers, list of ids for choices. */
function cds_hxr_param_spec() {
	$waves = array( 'sine', 'triangle', 'sawtooth', 'square' );
	return array(
		'o1wave' => $waves, 'o1oct' => array( -3, 3 ), 'o1lvl' => array( 0, 1 ), 'sub' => array( 0, 1 ),
		'o2wave' => $waves, 'o2semi' => array( -24, 24 ), 'o2fine' => array( -100, 100 ), 'o2lvl' => array( 0, 1 ),
		'o3wave' => $waves, 'o3semi' => array( -24, 24 ), 'o3fine' => array( -100, 100 ), 'o3lvl' => array( 0, 1 ),
		'fm' => array( 0, 1 ), 'ring' => array( 0, 1 ), 'drift' => array( 0, 100 ), 'noise' => array( 0, 1 ),
		'noiseColor' => array( 'white', 'pink', 'brown', 'air' ),
		'voicing' => array( 'single', 'octave', 'tritone', 'minor2', 'dim', 'cluster', 'abyss', 'sting' ),
		'penv' => array( -48, 48 ), 'ptime' => array( 0.01, 10 ), 'mono' => array( 'poly', 'mono' ), 'glide' => array( 0, 3 ),
		'ftype' => array( 'lowpass', 'highpass', 'bandpass', 'notch', 'formant' ),
		'cutoff' => array( 20, 18000 ), 'reso' => array( 0, 25 ), 'vowel' => array( 0, 4 ),
		'fenv' => array( -6, 6 ), 'fatk' => array( 0.001, 10 ), 'fdec' => array( 0.01, 12 ),
		'atk' => array( 0.001, 12 ), 'dec' => array( 0.01, 12 ), 'sus' => array( 0, 1 ), 'rel' => array( 0.01, 16 ),
		'lshape' => array( 'sine', 'triangle', 'square', 'saw', 'random', 'wander' ),
		'lrate' => array( 0.005, 30 ), 'lpitch' => array( 0, 1200 ), 'lsplit' => array( 0, 1 ), 'lfilt' => array( 0, 4800 ), 'lamp' => array( 0, 1 ),
		'dtype' => array( 'dist', 'tape', 'hard', 'fuzz' ), 'dpos' => array( 'post', 'pre' ), 'drive' => array( 0, 1 ), 'bits' => array( 2, 16 ), 'warble' => array( 0, 1 ), 'wrate' => array( 0.05, 8 ),
		'dtime' => array( 0.01, 2 ), 'dfb' => array( 0, 0.95 ), 'dmix' => array( 0, 1 ), 'dpp' => array( 0, 1 ),
		'trim' => array( -24, 24 ), 'rsize' => array( 0.5, 20 ), 'rtone' => array( 300, 18000 ), 'rmix' => array( 0, 1 ), 'rrev' => array( 'normal', 'reverse' ),
		'torment' => array( 0, 1 ), 'crush' => array( 0, 1 ),
		'src' => array( 'synth', 'violins-sustain', 'violins-tremolo', 'violins-pizzicato', 'cellos-sustain', 'cellos-tremolo', 'contrabass', 'harp', 'upright-piano', 'church-organ', 'glockenspiel', 'saw', 'glass', 'waterphone', 'bugle' ),
	);
}

/** Keeps only known parameters with legal values. */
function cds_hxr_clean_params( $raw ) {
	$out = array();
	if ( ! is_array( $raw ) ) { return $out; }
	foreach ( cds_hxr_param_spec() as $key => $rule ) {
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
function cds_hxr_app_url() {
	$url = get_option( 'cds_hxr_app_url', '' );
	if ( $url && false === strpos( $url, '/project/heresy' ) ) { return $url; }
	return home_url( '/project/castle-danger-studio/' );
}

function cds_hxr_review_url( $id ) {
	return add_query_arg( 'heresy_review', (int) $id, cds_hxr_app_url() );
}

function cds_hxr_clip( $s, $len ) {
	return trim( wp_html_excerpt( (string) $s, $len, '' ) );
}

/* ---------- REST: public list, member submit, reviewer preview ---------- */
add_action( 'rest_api_init', 'cds_hxr_rest_routes', 20 );
function cds_hxr_rest_routes() {
	register_rest_route( 'heresy/v1', '/presets', array(
		array( 'methods' => 'GET', 'callback' => 'cds_hxr_rest_list', 'permission_callback' => '__return_true' ),
		array( 'methods' => 'POST', 'callback' => 'cds_hxr_rest_submit', 'permission_callback' => function () {
			return is_user_logged_in() ? true : new WP_Error( 'login_required', 'Log in to share presets.', array( 'status' => 401 ) );
		} ),
	), true );
	register_rest_route( 'heresy/v1', '/presets/(?P<id>\d+)', array(
		array( 'methods' => 'GET', 'callback' => 'cds_hxr_rest_one', 'permission_callback' => function () { return current_user_can( 'edit_posts' ); } ),
		array( 'methods' => 'DELETE', 'callback' => 'cds_hxr_rest_delete', 'permission_callback' => function () {
			return is_user_logged_in() ? true : new WP_Error( 'login_required', 'Log in to manage your sounds.', array( 'status' => 401 ) );
		} ),
	), true );
}

function cds_hxr_preset_data( $post ) {
	$params = json_decode( (string) get_post_meta( $post->ID, '_heresy_params', true ), true );
	return array(
		'id'          => $post->ID,
		'name'        => html_entity_decode( get_the_title( $post ), ENT_QUOTES, 'UTF-8' ),
		'author'      => (string) get_post_meta( $post->ID, '_heresy_author', true ),
		'description' => (string) get_post_meta( $post->ID, '_heresy_desc', true ),
		'params'      => is_array( $params ) ? $params : array(),
		'status'      => $post->post_status,
		'factory'     => '1' === (string) get_post_meta( $post->ID, '_heresy_factory', true ),
		'group'       => (string) get_post_meta( $post->ID, '_heresy_fgroup', true ),
		'cat'         => cds_hxr_get_cat( $post->ID ),
	);
}

function cds_hxr_rest_list( $r = null ) {
	if ( $r instanceof WP_REST_Request && $r->get_param( 'mine' ) ) {
		if ( ! is_user_logged_in() ) {
			return new WP_Error( 'login_required', 'Log in to see your sounds.', array( 'status' => 401 ) );
		}
		$mine  = array();
		$posts = get_posts( array( 'post_type' => 'heresy_preset', 'post_status' => array( 'publish', 'pending' ), 'numberposts' => 200, 'orderby' => 'title', 'order' => 'ASC', 'meta_key' => '_heresy_user', 'meta_value' => get_current_user_id() ) );
		foreach ( $posts as $p ) {
			$mine[] = cds_hxr_preset_data( $p );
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
			$d = cds_hxr_preset_data( $p );
			unset( $d['status'] );
			$list[] = $d;
		}
		set_transient( 'cdm_heresy_community', $list, DAY_IN_SECONDS );
	}
	$res = new WP_REST_Response( $list, 200 );
	$res->header( 'Cache-Control', 'public, max-age=300' );
	return $res;
}

function cds_hxr_rest_one( WP_REST_Request $r ) {
	$post = get_post( (int) $r['id'] );
	if ( ! $post || 'heresy_preset' !== $post->post_type ) {
		return new WP_Error( 'not_found', 'Preset not found.', array( 'status' => 404 ) );
	}
	return cds_hxr_preset_data( $post );
}

function cds_hxr_rest_submit( WP_REST_Request $r ) {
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

	$name   = sanitize_text_field( cds_hxr_clip( $r->get_param( 'name' ), 40 ) );
	$author = sanitize_text_field( cds_hxr_clip( $r->get_param( 'author' ), 40 ) );
	$desc   = sanitize_text_field( cds_hxr_clip( $r->get_param( 'description' ), 160 ) );
	if ( '' === $name || '' === $author ) {
		return new WP_Error( 'missing', 'Add a preset name and your name.', array( 'status' => 400 ) );
	}
	if ( preg_match( '~https?://|www\.|<|\[url~i', $name . ' ' . $author . ' ' . $desc ) ) {
		return new WP_Error( 'links', 'Links are not allowed in names or descriptions.', array( 'status' => 400 ) );
	}
	$params = cds_hxr_clean_params( $r->get_param( 'params' ) );
	if ( count( $params ) < 10 ) {
		return new WP_Error( 'bad_patch', 'That preset could not be read.', array( 'status' => 400 ) );
	}

	$cat = sanitize_key( (string) $r->get_param( 'cat' ) );
	if ( ! isset( cds_hxr_cats()[ $cat ] ) ) {
		return new WP_Error( 'no_cat', 'Pick a category so the sound goes to the right player.', array( 'status' => 400 ) );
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
	update_post_meta( $id, '_heresy_cat', $cat );
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );

	delete_transient( 'cdm_heresy_community' );
	if ( 'pending' === $status && '1' === (string) get_option( 'cdm_heresy_notify', '1' ) ) {
		$to = get_option( 'cdm_heresy_notify_email', '' );
		$to = is_email( $to ) ? $to : get_option( 'admin_email' );
		$msg = ( $updated ? "A Heresy preset was updated and is waiting for review again.\n\n" : "A new Heresy preset is waiting for review.\n\n" )
			. 'Name: ' . $name . "\n"
			. 'Credit: ' . $author . "\n"
			. 'Category: ' . cds_hxr_cats()[ $cat ] . "\n"
			. 'Member: ' . wp_get_current_user()->user_login . ' (' . wp_get_current_user()->user_email . ")\n"
			. ( $desc ? 'Description: ' . $desc . "\n" : '' )
			. "\nPlay it (open Heresy in the studio): " . cds_hxr_review_url( $id ) . "\n"
			. 'Review: ' . admin_url( 'edit.php?post_status=pending&post_type=heresy_preset' ) . "\n";
		wp_mail( $to, 'New Heresy preset to review: ' . $name, $msg );
	}
	return array( 'ok' => true, 'id' => (int) $id, 'updated' => $updated, 'status' => $status );
}

function cds_hxr_rest_delete( WP_REST_Request $r ) {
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


/* ---------- Promote to factory: a shared sound becomes a factory sound for everyone ---------- */
function cds_hxr_set_factory( $id, $on, $group = '' ) {
	if ( $on ) {
		update_post_meta( $id, '_heresy_factory', '1' );
		if ( '' !== $group ) { update_post_meta( $id, '_heresy_fgroup', sanitize_text_field( substr( $group, 0, 40 ) ) ); }
		if ( 'publish' !== get_post_status( $id ) ) { wp_update_post( array( 'ID' => $id, 'post_status' => 'publish' ) ); }
	} else {
		delete_post_meta( $id, '_heresy_factory' );
	}
	delete_transient( 'cdm_heresy_community' );
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'heresy/v1', '/presets/(?P<id>\d+)/factory', array(
		'methods'             => 'POST',
		'callback'            => function ( WP_REST_Request $r ) {
			$id = (int) $r['id'];
			if ( 'heresy_preset' !== get_post_type( $id ) || 'trash' === get_post_status( $id ) ) {
				return new WP_Error( 'not_found', 'Sound not found.', array( 'status' => 404 ) );
			}
			$on = (bool) $r->get_param( 'on' );
			cds_hxr_set_factory( $id, $on, (string) $r->get_param( 'group' ) );
			return array( 'ok' => true, 'factory' => $on );
		},
		'permission_callback' => function () { return current_user_can( 'edit_others_posts' ); },
	), true );
	register_rest_route( 'heresy/v1', '/me', array(
		'methods'             => 'GET',
		'callback'            => function () { return array( 'canPromote' => current_user_can( 'edit_others_posts' ) ); },
		'permission_callback' => '__return_true',
	), true );
}, 21 );
add_filter( 'post_row_actions', function ( $actions, $post ) {
	if ( 'heresy_preset' !== $post->post_type || 'trash' === $post->post_status || ! current_user_can( 'edit_others_posts' ) ) { return $actions; }
	$on  = '1' === (string) get_post_meta( $post->ID, '_heresy_factory', true );
	$url = wp_nonce_url( admin_url( 'admin-post.php?action=cds_hxr_factory&id=' . $post->ID . '&to=' . ( $on ? '0' : '1' ) ), 'cds_hxr_factory_' . $post->ID );
	$actions['cds_hxr_factory'] = '<a href="' . esc_url( $url ) . '" style="font-weight:600">' . ( $on ? 'Remove from factory' : 'Promote to factory' ) . '</a>';
	return $actions;
}, 20, 2 );
add_action( 'admin_post_cds_hxr_factory', function () {
	$id = isset( $_GET['id'] ) ? (int) $_GET['id'] : 0;
	$to = isset( $_GET['to'] ) && '1' === (string) $_GET['to'];
	check_admin_referer( 'cds_hxr_factory_' . $id );
	if ( ! current_user_can( 'edit_others_posts' ) || 'heresy_preset' !== get_post_type( $id ) ) { wp_die( 'Not allowed.' ); }
	cds_hxr_set_factory( $id, $to );
	wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=heresy_preset' ) );
	exit;
} );
add_filter( 'manage_heresy_preset_posts_columns', function ( $c ) { $c['cds_hxr_fcol'] = 'Factory'; return $c; }, 20 );
add_action( 'manage_heresy_preset_posts_custom_column', function ( $col, $id ) {
	if ( 'cds_hxr_fcol' === $col ) { echo '1' === (string) get_post_meta( $id, '_heresy_factory', true ) ? '<strong>&#9733; Factory</strong>' : '&mdash;'; }
}, 10, 2 );

/* ---------- Categories: the category picks which Castle Danger Studio player gets the sound ---------- */
function cds_hxr_cats() {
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
function cds_hxr_get_cat( $id ) {
	$c = (string) get_post_meta( $id, '_heresy_cat', true );
	if ( isset( cds_hxr_cats()[ $c ] ) ) { return $c; }
	$p = json_decode( (string) get_post_meta( $id, '_heresy_params', true ), true ); return ( is_array( $p ) && isset( $p['src'] ) && 'bugle' === $p['src'] ) ? 'brass' : 'strings';
}
function cds_hxr_set_cat( $id, $cat ) {
	if ( ! isset( cds_hxr_cats()[ $cat ] ) ) { return false; }
	update_post_meta( $id, '_heresy_cat', $cat );
	delete_transient( 'cdm_heresy_community' );
	return true;
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'heresy/v1', '/presets/(?P<id>\d+)/cat', array(
		'methods'             => 'POST',
		'callback'            => function ( WP_REST_Request $r ) {
			$id = (int) $r['id'];
			if ( 'heresy_preset' !== get_post_type( $id ) || 'trash' === get_post_status( $id ) ) {
				return new WP_Error( 'not_found', 'Sound not found.', array( 'status' => 404 ) );
			}
			if ( ! cds_hxr_set_cat( $id, (string) $r->get_param( 'cat' ) ) ) {
				return new WP_Error( 'bad_cat', 'Unknown category.', array( 'status' => 400 ) );
			}
			return array( 'ok' => true, 'cat' => cds_hxr_get_cat( $id ) );
		},
		'permission_callback' => function () { return current_user_can( 'edit_others_posts' ); },
	), true );
	register_rest_route( 'heresy/v1', '/cats', array(
		'methods'             => 'GET',
		'callback'            => 'cds_hxr_cats',
		'permission_callback' => '__return_true',
	), true );
}, 22 );
add_filter( 'manage_heresy_preset_posts_columns', function ( $c ) { $c['cds_hxr_ccol'] = 'Category'; return $c; }, 21 );
add_action( 'manage_heresy_preset_posts_custom_column', function ( $col, $id ) {
	if ( 'cds_hxr_ccol' === $col ) { echo esc_html( cds_hxr_cats()[ cds_hxr_get_cat( $id ) ] ); }
}, 10, 2 );
add_action( 'restrict_manage_posts', function ( $type ) {
	if ( 'heresy_preset' !== $type ) { return; }
	$cur = isset( $_GET['cds_hxr_cat'] ) ? sanitize_key( $_GET['cds_hxr_cat'] ) : '';
	echo '<select name="cds_hxr_cat"><option value="">All categories</option>';
	foreach ( cds_hxr_cats() as $k => $label ) { echo '<option value="' . esc_attr( $k ) . '"' . selected( $cur, $k, false ) . '>' . esc_html( $label ) . '</option>'; }
	echo '</select>';
} );
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() || ! $q->is_main_query() || 'heresy_preset' !== $q->get( 'post_type' ) || empty( $_GET['cds_hxr_cat'] ) ) { return; }
	$q->set( 'meta_query', array( array( 'key' => '_heresy_cat', 'value' => sanitize_key( $_GET['cds_hxr_cat'] ) ) ) );
} );
add_action( 'add_meta_boxes_heresy_preset', function () {
	add_meta_box( 'cds_hxr_catbox', 'Category (which player gets it)', function ( $post ) {
		wp_nonce_field( 'cds_hxr_cat_save', 'cds_hxr_cat_nonce' );
		$cur = cds_hxr_get_cat( $post->ID );
		echo '<select name="cds_hxr_cat_val" style="width:100%">';
		foreach ( cds_hxr_cats() as $k => $label ) { echo '<option value="' . esc_attr( $k ) . '"' . selected( $cur, $k, false ) . '>' . esc_html( $label ) . '</option>'; }
		echo '</select>';
	}, 'heresy_preset', 'side', 'high' );
} );
add_action( 'save_post_heresy_preset', function ( $id ) {
	if ( ! isset( $_POST['cds_hxr_cat_nonce'], $_POST['cds_hxr_cat_val'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cds_hxr_cat_nonce'] ) ), 'cds_hxr_cat_save' ) ) { return; }
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( 'edit_others_posts' ) ) { return; }
	cds_hxr_set_cat( $id, sanitize_key( wp_unslash( $_POST['cds_hxr_cat_val'] ) ) );
} );
add_action( 'quick_edit_custom_box', function ( $col, $type ) {
	if ( 'cds_hxr_ccol' !== $col || 'heresy_preset' !== $type ) { return; }
	wp_nonce_field( 'cds_hxr_cat_save', 'cds_hxr_cat_nonce' );
	echo '<fieldset class="inline-edit-col-right"><div class="inline-edit-col"><label><span class="title">Category</span><select name="cds_hxr_cat_val">';
	foreach ( cds_hxr_cats() as $k => $label ) { echo '<option value="' . esc_attr( $k ) . '">' . esc_html( $label ) . '</option>'; }
	echo '</select></label></div></fieldset>';
}, 10, 2 );
add_action( 'admin_footer-edit.php', function () {
	if ( 'heresy_preset' !== get_current_screen()->post_type ) { return; }
	$map = array();
	foreach ( cds_hxr_cats() as $k => $label ) { $map[ $label ] = $k; }
	?>
	<script>(function(){var m=<?php echo wp_json_encode( $map ); ?>;if(!window.inlineEditPost)return;var o=inlineEditPost.edit;inlineEditPost.edit=function(id){o.apply(this,arguments);var pid=typeof id==='object'?this.getId(id):id;var row=document.getElementById('post-'+pid),ed=document.getElementById('edit-'+pid);if(!row||!ed)return;var t=row.querySelector('td.column-cds_hxr_ccol');var s=ed.querySelector('select[name="cds_hxr_cat_val"]');if(t&&s&&m[t.textContent.trim()])s.value=m[t.textContent.trim()];};})();</script>
	<?php
} );
