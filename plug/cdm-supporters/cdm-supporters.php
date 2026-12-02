<?php
/**
 * Plugin Name: CDM Supporters (Castle Danger Music)
 * Description: Thanks Buy Me a Coffee supporters by name in the scrolling tapes. Receives Buy Me a Coffee webhooks. Settings → Supporters.
 * Version: 1.0.0
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'CDMS_OPT', 'cdm_supporters' );
define( 'CDMS_SHOW', 20 ); // how many recent names the tape shows

function cdms_data() {
	$d = get_option( CDMS_OPT, array() );
	return array_merge( array( 'secret' => '', 'list' => array(), 'log' => array() ), is_array( $d ) ? $d : array() );
}
function cdms_save( $d ) { update_option( CDMS_OPT, $d, false ); }

/* Clean a supporter name for public display. '' means don't show it. */
function cdms_clean_name( $name ) {
	$name = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( (string) $name ) ) );
	if ( '' === $name || preg_match( '/^(someone|anonymous|a supporter)$/i', $name ) ) { return ''; }
	if ( false !== strpos( $name, '@' ) || preg_match( '#https?://|www\.#i', $name ) ) { return ''; } // no emails or links
	return function_exists( 'mb_substr' ) ? mb_substr( $name, 0, 40 ) : substr( $name, 0, 40 );
}

/* True when the payload says the supporter wanted to stay private or anonymous. */
function cdms_is_private( $d ) {
	foreach ( array( 'is_private', 'private', 'anonymous', 'is_anonymous', 'hide_name' ) as $k ) {
		if ( ! empty( $d[ $k ] ) && 'false' !== $d[ $k ] ) { return true; }
	}
	if ( isset( $d['support_visibility'] ) ) {
		$v = strtolower( (string) $d['support_visibility'] );
		if ( in_array( $v, array( '0', 'private', 'hidden', 'false' ), true ) ) { return true; }
	}
	return false;
}

/* ---------- REST: webhook in, names out ---------- */
add_action( 'rest_api_init', function () {
	register_rest_route( 'cdm-supporters/v1', '/bmc', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true', // verified by signature below
		'callback'            => 'cdms_webhook',
	) );
	register_rest_route( 'cdm-supporters/v1', '/names', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'callback'            => function () {
			$out = array();
			foreach ( cdms_data()['list'] as $s ) {
				if ( empty( $s['hidden'] ) ) { $out[] = $s['name']; }
				if ( count( $out ) >= CDMS_SHOW ) { break; }
			}
			$r = new WP_REST_Response( array( 'names' => $out ) );
			$r->header( 'Cache-Control', 'public, max-age=300' );
			return $r;
		},
	) );
} );

function cdms_webhook( WP_REST_Request $req ) {
	$d    = cdms_data();
	$body = $req->get_body();
	$sig  = (string) $req->get_header( 'x-signature-sha256' );
	if ( '' === $d['secret'] || '' === $sig || ! hash_equals( hash_hmac( 'sha256', $body, $d['secret'] ), $sig ) ) {
		return new WP_REST_Response( array( 'ok' => false ), 401 );
	}
	$p    = json_decode( $body, true );
	if ( ! is_array( $p ) ) { return new WP_REST_Response( array( 'ok' => false ), 400 ); }
	$type = isset( $p['type'] ) ? (string) $p['type'] : '';
	$data = isset( $p['data'] ) && is_array( $p['data'] ) ? $p['data'] : ( isset( $p['response'] ) && is_array( $p['response'] ) ? $p['response'] : $p );
	$id   = (string) ( $data['id'] ?? ( $data['support_id'] ?? ( $data['psp_id'] ?? ( $p['event_id'] ?? md5( $body ) ) ) ) );

	// Keep a short log of what arrived (field names only, never emails or amounts) to help troubleshoot.
	array_unshift( $d['log'], array( 't' => time(), 'type' => $type, 'keys' => implode( ', ', array_keys( $data ) ) ) );
	$d['log'] = array_slice( $d['log'], 0, 10 );

	if ( false !== stripos( $type, 'refund' ) ) {
		foreach ( $d['list'] as &$s ) { if ( $s['id'] === $id ) { $s['hidden'] = 1; } }
		unset( $s );
	} elseif ( in_array( $type, array( 'donation.created', 'membership.started', 'recurring_donation.started', 'extra_purchase.created' ), true ) ) {
		$name = cdms_clean_name( $data['supporter_name'] ?? ( $data['name'] ?? ( $data['payer_name'] ?? '' ) ) );
		$seen = false;
		foreach ( $d['list'] as $s ) { if ( $s['id'] === $id ) { $seen = true; } }
		if ( ! $seen && '' !== $name && ! cdms_is_private( $data ) ) {
			array_unshift( $d['list'], array( 'id' => $id, 'name' => $name, 't' => time(), 'hidden' => 0, 'src' => 'bmc' ) );
			$d['list'] = array_slice( $d['list'], 0, 500 );
		}
	}
	cdms_save( $d );
	return new WP_REST_Response( array( 'ok' => true ), 200 );
}

/* ---------- Front end: weave names into the scrolling tapes ---------- */
add_action( 'wp_footer', function () {
	$url = esc_url_raw( rest_url( 'cdm-supporters/v1/names' ) );
	?>
<style id="cdm-supporters-css">.cdr-tape .cdm-thx{color:#ffd9a0}</style>
<script id="cdm-supporters-js">
(function(){
	if(!document.querySelector('.cdr-tape-a .cdr-tape-track')){return;}
	var KEY='cdmSupporters', url=<?php echo wp_json_encode( $url ); ?>;
	function get(){
		try{var c=JSON.parse(sessionStorage.getItem(KEY)||'null');if(c&&Date.now()-c.t<300000){return Promise.resolve(c.n);}}catch(e){}
		return fetch(url,{credentials:'omit'}).then(function(r){return r.ok?r.json():{names:[]};}).then(function(j){
			var n=(j&&j.names)||[];try{sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),n:n}));}catch(e){}return n;
		}).catch(function(){return [];});
	}
	function esc(s){var d=document.createElement('span');d.textContent=s;return d.innerHTML;}
	function weave(t,names){
		var o=t.__orig||[].map.call(t.children,function(c){return c.outerHTML;});
		var txt=o.map(function(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent;});
		var per=txt.indexOf(txt[0],1);if(per<1){per=o.length;}
		var unit=o.slice(0,per), star='', items=[];
		for(var i=0;i<unit.length;i++){if(/class="s"/.test(unit[i])){star=unit[i];}else{items.push(unit[i]);}}
		if(!star){star='<span class="s">★</span>';}
		var thanks=names.map(function(n){return '<span class="cdm-thx">Thanks to '+esc(n)+' ☕</span>';});
		var out=[],k=0,j=0,slots=Math.max(items.length,Math.ceil(thanks.length*2));
		function item(s){return (s<items.length||items.length<2)?items[s%items.length]:items[1+((s-1)%(items.length-1))];} // never repeat the first item, so the loop point stays findable
		for(var s=0;s<slots;s++){out.push(item(s),star);if(s%2===1&&k<thanks.length){out.push(thanks[k++],star);}}
		while(k<thanks.length){out.push(thanks[k++],star);}
		var nu=out.join('');
		if(!t.__speed){var dur=parseFloat(getComputedStyle(t).animationDuration)||60;t.__speed=(t.scrollWidth/2)/dur;}
		t.__orig=[].concat(out,out);
		t.innerHTML=nu;var w=t.scrollWidth||1,need=(t.parentElement.getBoundingClientRect().width||innerWidth)+120,c=Math.max(1,Math.ceil(need/w)),half='';
		for(var q=0;q<c;q++){half+=nu;}t.innerHTML=half+half;t.style.animationDuration=((w*c)/t.__speed).toFixed(1)+'s';
	}
	function run(names){
		if(!names.length){return;}
		var tries=0;
		(function wait(){
			var tracks=document.querySelectorAll('.cdr-tape-a .cdr-tape-track');
			var ready=[].every.call(tracks,function(t){return t.__orig;});
			if(!ready&&++tries<20){setTimeout(wait,250);return;}
			tracks.forEach(function(t){if(!t.__cdms){t.__cdms=1;weave(t,names);}});
		})();
	}
	var fonts=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
	Promise.all([get(),fonts]).then(function(r){run(r[0]);});
})();
</script>
	<?php
}, 100 );

/* ---------- Settings → Supporters ---------- */
add_action( 'admin_menu', function () {
	add_options_page( 'Supporters', 'Supporters', 'manage_options', 'cdm-supporters', 'cdms_admin_page' );
} );

add_action( 'admin_post_cdms_save', function () {
	if ( ! current_user_can( 'manage_options' ) ) { wp_die( 'No.' ); }
	check_admin_referer( 'cdms_save' );
	$d  = cdms_data();
	$do = sanitize_key( $_POST['do'] ?? '' );
	if ( 'secret' === $do ) {
		$sec = trim( (string) wp_unslash( $_POST['secret'] ?? '' ) );
		if ( '' !== $sec ) { $d['secret'] = $sec; }
	} elseif ( 'add' === $do ) {
		$name = cdms_clean_name( wp_unslash( $_POST['name'] ?? '' ) );
		if ( '' !== $name ) { array_unshift( $d['list'], array( 'id' => 'manual-' . wp_generate_password( 8, false ), 'name' => $name, 't' => time(), 'hidden' => 0, 'src' => 'manual' ) ); }
	} elseif ( in_array( $do, array( 'hide', 'show', 'delete' ), true ) ) {
		$id = (string) wp_unslash( $_POST['id'] ?? '' );
		foreach ( $d['list'] as $i => $s ) {
			if ( $s['id'] !== $id ) { continue; }
			if ( 'delete' === $do ) { unset( $d['list'][ $i ] ); } else { $d['list'][ $i ]['hidden'] = 'hide' === $do ? 1 : 0; }
		}
		$d['list'] = array_values( $d['list'] );
	}
	cdms_save( $d );
	wp_safe_redirect( admin_url( 'options-general.php?page=cdm-supporters&saved=1' ) );
	exit;
} );

function cdms_admin_page() {
	$d   = cdms_data();
	$url = rest_url( 'cdm-supporters/v1/bmc' );
	$f   = function ( $do, $inner, $id = '' ) {
		echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline">';
		wp_nonce_field( 'cdms_save' );
		echo '<input type="hidden" name="action" value="cdms_save"><input type="hidden" name="do" value="' . esc_attr( $do ) . '">';
		if ( '' !== $id ) { echo '<input type="hidden" name="id" value="' . esc_attr( $id ) . '">'; }
		echo $inner . '</form>'; // phpcs:ignore
	};
	echo '<div class="wrap"><h1>Supporters</h1>';
	if ( isset( $_GET['saved'] ) ) { echo '<div class="notice notice-success is-dismissible"><p>Saved.</p></div>'; }
	echo '<p>Buy Me a Coffee supporters are thanked by name in the scrolling tapes (the newest ' . (int) CDMS_SHOW . '). Private or anonymous supporters are never shown, and no amounts or emails are kept.</p>';

	echo '<h2>1. Connect Buy Me a Coffee</h2><p>In Buy Me a Coffee, go to <strong>Integrations → Webhooks → New webhook</strong>, paste this URL, and tick <em>Donation</em> (and <em>Membership started</em> if you use memberships):</p>';
	echo '<p><input type="text" readonly class="large-text code" value="' . esc_attr( $url ) . '" onclick="this.select()"></p>';
	echo '<p>Buy Me a Coffee then shows a <strong>secret</strong>. Paste it here. ' . ( $d['secret'] ? '<strong style="color:#1a7f37">A secret is saved.</strong>' : '<strong style="color:#b32d2e">No secret saved yet, so webhooks are refused.</strong>' ) . '</p>';
	$f( 'secret', '<input type="password" name="secret" autocomplete="off" class="regular-text" placeholder="' . ( $d['secret'] ? 'Saved (paste a new one to replace it)' : 'Webhook secret' ) . '"> ' . get_submit_button( 'Save secret', 'primary', 'submit', false ) );

	echo '<h2>2. Add a name by hand</h2><p>For past supporters, or anyone who supported another way.</p>';
	$f( 'add', '<input type="text" name="name" maxlength="40" class="regular-text" placeholder="Name as it should appear"> ' . get_submit_button( 'Add', 'secondary', 'submit', false ) );

	echo '<h2>Supporters</h2>';
	if ( ! $d['list'] ) { echo '<p>None yet. The tapes look exactly as before until the first one arrives.</p>'; }
	else {
		echo '<table class="widefat striped" style="max-width:720px"><thead><tr><th>Name</th><th>Added</th><th>From</th><th>Status</th><th></th></tr></thead><tbody>';
		foreach ( $d['list'] as $s ) {
			echo '<tr><td>' . esc_html( $s['name'] ) . '</td><td>' . esc_html( wp_date( 'M j, Y', $s['t'] ) ) . '</td><td>' . ( 'manual' === $s['src'] ? 'Added by hand' : 'Buy Me a Coffee' ) . '</td><td>' . ( $s['hidden'] ? 'Hidden' : 'Shown' ) . '</td><td>';
			$f( $s['hidden'] ? 'show' : 'hide', get_submit_button( $s['hidden'] ? 'Show' : 'Hide', 'small', 'submit', false ), $s['id'] );
			echo ' ';
			$f( 'delete', '<button type="submit" class="button button-small button-link-delete" onclick="return confirm(\'Delete this supporter?\')">Delete</button>', $s['id'] );
			echo '</td></tr>';
		}
		echo '</tbody></table>';
	}
	if ( $d['log'] ) {
		echo '<h2>Recent webhook deliveries</h2><p class="description">For troubleshooting: event type and the field names received.</p><ul>';
		foreach ( $d['log'] as $l ) { echo '<li><code>' . esc_html( $l['type'] ?: '(no type)' ) . '</code> ' . esc_html( wp_date( 'M j, g:i a', $l['t'] ) ) . ' <span class="description">' . esc_html( $l['keys'] ) . '</span></li>'; }
		echo '</ul>';
	}
	echo '</div>';
}
