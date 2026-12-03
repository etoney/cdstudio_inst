<?php
/**
 * Plugin Name: CDM Community (Castle Danger Music)
 * Description: Admin notes about each app, then members vote thumbs up or down on each app and plugin (is it worth developing further?), suggest improvements, and vote on each other's suggestions. Scores show on the app cards. Settings → Community.
 * Version: 1.2.0
 * Author: Castle Danger Music Company
 * Requires at least: 5.8
 * Requires PHP: 7.2
 * License: GPLv2 or later
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'CDMC_COM_VER', '1.2.0' );
define( 'CDMC_COM_DB', 2 );
define( 'CDMC_COM_MAX_PER_DAY', 5 );

/* ---------- Tables ---------- */
function cdmcom_t( $n ) { global $wpdb; return $wpdb->prefix . 'cdmcom_' . $n; }

function cdmcom_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$cs = $wpdb->get_charset_collate();
	dbDelta( "CREATE TABLE " . cdmcom_t( 'votes' ) . " (
		app_id bigint(20) unsigned NOT NULL,
		user_id bigint(20) unsigned NOT NULL,
		vote tinyint(4) NOT NULL,
		created datetime NOT NULL,
		PRIMARY KEY  (app_id,user_id)
	) $cs;" );
	dbDelta( "CREATE TABLE " . cdmcom_t( 'sugg' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		app_id bigint(20) unsigned NOT NULL,
		user_id bigint(20) unsigned NOT NULL,
		body text NOT NULL,
		status varchar(10) NOT NULL DEFAULT 'live',
		score int(11) NOT NULL DEFAULT 0,
		created datetime NOT NULL,
		PRIMARY KEY  (id),
		KEY app_status (app_id,status),
		KEY user_created (user_id,created)
	) $cs;" );
	dbDelta( "CREATE TABLE " . cdmcom_t( 'svotes' ) . " (
		sugg_id bigint(20) unsigned NOT NULL,
		user_id bigint(20) unsigned NOT NULL,
		vote tinyint(4) NOT NULL,
		PRIMARY KEY  (sugg_id,user_id)
	) $cs;" );
	update_option( 'cdmcom_db', CDMC_COM_DB, false );
}
register_activation_hook( __FILE__, 'cdmcom_install' );
add_action( 'plugins_loaded', function () {
	if ( (int) get_option( 'cdmcom_db' ) < CDMC_COM_DB ) { cdmcom_install(); }
} );

/* ---------- Which app a page belongs to ---------- */
/* Apps that open full screen on their project URL get the community block on their own landing page (page slug => project slug). */
function cdmcom_fullscreen() { return apply_filters( 'cdmcom_fullscreen_pages', array( 'castle-danger-studio' => 'castle-danger-studio' ) ); }

function cdmcom_project_by_slug( $slug ) {
	$p = get_page_by_path( $slug, OBJECT, 'project' );
	return ( $p && 'publish' === $p->post_status ) ? $p : null;
}
function cdmcom_current_app() {
	$fs = cdmcom_fullscreen();
	if ( is_singular( 'project' ) ) {
		$p = get_queried_object();
		return in_array( $p->post_name, $fs, true ) ? null : $p;
	}
	if ( is_page() ) {
		$slug = get_post_field( 'post_name', get_queried_object_id() );
		return isset( $fs[ $slug ] ) ? cdmcom_project_by_slug( $fs[ $slug ] ) : null;
	}
	return null;
}
function cdmcom_valid_app( $id ) {
	$p = get_post( (int) $id );
	return ( $p && 'project' === $p->post_type && 'publish' === $p->post_status ) ? $p : null;
}

/* ---------- Data ---------- */
function cdmcom_counts( $app_id ) {
	global $wpdb;
	$r = $wpdb->get_row( $wpdb->prepare( "SELECT SUM(vote=1) up, SUM(vote=-1) down FROM " . cdmcom_t( 'votes' ) . " WHERE app_id=%d", $app_id ) );
	return array( 'up' => (int) ( $r->up ?? 0 ), 'down' => (int) ( $r->down ?? 0 ) );
}
function cdmcom_state( $app_id, $uid ) {
	global $wpdb;
	$mine = $uid ? (int) $wpdb->get_var( $wpdb->prepare( "SELECT vote FROM " . cdmcom_t( 'votes' ) . " WHERE app_id=%d AND user_id=%d", $app_id, $uid ) ) : 0;
	$rows = $wpdb->get_results( $wpdb->prepare( "SELECT s.id, s.user_id, s.body, s.score, s.created, IFNULL(v.vote,0) my FROM " . cdmcom_t( 'sugg' ) . " s LEFT JOIN " . cdmcom_t( 'svotes' ) . " v ON v.sugg_id=s.id AND v.user_id=%d WHERE s.app_id=%d AND s.status='live' ORDER BY s.score DESC, s.created DESC LIMIT 100", $uid, $app_id ) );
	$list = array();
	foreach ( $rows as $r ) {
		$u = get_userdata( $r->user_id );
		$list[] = array(
			'id'    => (int) $r->id,
			'text'  => $r->body,
			'score' => (int) $r->score,
			'my'    => (int) $r->my,
			'by'    => $u ? $u->display_name : 'A member',
			'mine'  => $uid && (int) $r->user_id === $uid,
			'when'  => human_time_diff( strtotime( $r->created . ' UTC' ) ) . ' ago',
		);
	}
	return array( 'counts' => cdmcom_counts( $app_id ), 'mine' => $mine, 'sugg' => $list, 'member' => (bool) $uid,
		'note' => (string) get_post_meta( $app_id, '_cdmcom_note', true ), 'canNote' => current_user_can( 'manage_options' ) );
}
function cdmcom_bust() { delete_transient( 'cdmcom_scores' ); }

/* Blocked words, one per line, set on the settings page. Links are always refused. */
function cdmcom_text_problem( $t ) {
	$len = function_exists( 'mb_strlen' ) ? mb_strlen( $t ) : strlen( $t );
	if ( $len < 10 ) { return 'Please write at least a sentence.'; }
	if ( $len > 500 ) { return 'Please keep it under 500 characters.'; }
	if ( preg_match( '#https?://|www\.|\b[a-z0-9-]+\.(com|net|org|io|ru|xyz|ly|gg)\b#i', $t ) ) { return 'Links aren\'t allowed in suggestions.'; }
	foreach ( preg_split( '/\R/', (string) get_option( 'cdmcom_blocked', '' ) ) as $w ) {
		$w = trim( $w );
		if ( '' !== $w && false !== stripos( $t, $w ) ) { return 'Please keep it friendly. That wording isn\'t allowed.'; }
	}
	return '';
}

/* ---------- REST ---------- */
add_action( 'rest_api_init', function () {
	$ns = 'cdm-community/v1';
	$member = function () { return is_user_logged_in(); };
	register_rest_route( $ns, '/app/(?P<id>\d+)', array( 'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => function ( $r ) {
		if ( ! cdmcom_valid_app( $r['id'] ) ) { return new WP_Error( 'nf', 'Not found', array( 'status' => 404 ) ); }
		$res = new WP_REST_Response( cdmcom_state( (int) $r['id'], get_current_user_id() ) );
		$res->header( 'Cache-Control', 'no-store' );
		return $res;
	} ) );
	register_rest_route( $ns, '/vote', array( 'methods' => 'POST', 'permission_callback' => $member, 'callback' => function ( $r ) {
		global $wpdb;
		$app = (int) $r['app']; $v = (int) $r['v']; $uid = get_current_user_id();
		if ( ! cdmcom_valid_app( $app ) || ! in_array( $v, array( -1, 0, 1 ), true ) ) { return new WP_Error( 'bad', 'Bad request', array( 'status' => 400 ) ); }
		if ( 0 === $v ) { $wpdb->delete( cdmcom_t( 'votes' ), array( 'app_id' => $app, 'user_id' => $uid ) ); }
		else { $wpdb->replace( cdmcom_t( 'votes' ), array( 'app_id' => $app, 'user_id' => $uid, 'vote' => $v, 'created' => current_time( 'mysql', true ) ) ); }
		cdmcom_bust();
		return cdmcom_state( $app, $uid );
	} ) );
	register_rest_route( $ns, '/suggest', array( 'methods' => 'POST', 'permission_callback' => $member, 'callback' => function ( $r ) {
		global $wpdb;
		$app = (int) $r['app']; $uid = get_current_user_id();
		if ( ! cdmcom_valid_app( $app ) ) { return new WP_Error( 'bad', 'Bad request', array( 'status' => 400 ) ); }
		$text = trim( preg_replace( '/[ \t]+/', ' ', wp_strip_all_tags( (string) $r['text'] ) ) );
		$problem = cdmcom_text_problem( $text );
		if ( $problem ) { return new WP_Error( 'text', $problem, array( 'status' => 400 ) ); }
		$recent = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM " . cdmcom_t( 'sugg' ) . " WHERE user_id=%d AND created > %s", $uid, gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS ) ) );
		if ( $recent >= CDMC_COM_MAX_PER_DAY && ! current_user_can( 'manage_options' ) ) { return new WP_Error( 'limit', 'That\'s plenty of ideas for one day. Come back tomorrow!', array( 'status' => 429 ) ); }
		$wpdb->insert( cdmcom_t( 'sugg' ), array( 'app_id' => $app, 'user_id' => $uid, 'body' => $text, 'status' => 'live', 'score' => 0, 'created' => current_time( 'mysql', true ) ) );
		return cdmcom_state( $app, $uid );
	} ) );
	register_rest_route( $ns, '/svote', array( 'methods' => 'POST', 'permission_callback' => $member, 'callback' => function ( $r ) {
		global $wpdb;
		$id = (int) $r['id']; $v = (int) $r['v']; $uid = get_current_user_id();
		$s = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM " . cdmcom_t( 'sugg' ) . " WHERE id=%d AND status='live'", $id ) );
		if ( ! $s || ! in_array( $v, array( -1, 0, 1 ), true ) ) { return new WP_Error( 'bad', 'Bad request', array( 'status' => 400 ) ); }
		if ( 0 === $v ) { $wpdb->delete( cdmcom_t( 'svotes' ), array( 'sugg_id' => $id, 'user_id' => $uid ) ); }
		else { $wpdb->replace( cdmcom_t( 'svotes' ), array( 'sugg_id' => $id, 'user_id' => $uid, 'vote' => $v ) ); }
		$wpdb->query( $wpdb->prepare( "UPDATE " . cdmcom_t( 'sugg' ) . " SET score=(SELECT IFNULL(SUM(vote),0) FROM " . cdmcom_t( 'svotes' ) . " WHERE sugg_id=%d) WHERE id=%d", $id, $id ) );
		return cdmcom_state( (int) $s->app_id, $uid );
	} ) );
	register_rest_route( $ns, '/delete', array( 'methods' => 'POST', 'permission_callback' => $member, 'callback' => function ( $r ) {
		global $wpdb;
		$id = (int) $r['id']; $uid = get_current_user_id();
		$s = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM " . cdmcom_t( 'sugg' ) . " WHERE id=%d", $id ) );
		if ( ! $s || ( (int) $s->user_id !== $uid && ! current_user_can( 'manage_options' ) ) ) { return new WP_Error( 'no', 'Not allowed', array( 'status' => 403 ) ); }
		$wpdb->delete( cdmcom_t( 'svotes' ), array( 'sugg_id' => $id ) );
		$wpdb->delete( cdmcom_t( 'sugg' ), array( 'id' => $id ) );
		return cdmcom_state( (int) $s->app_id, $uid );
	} ) );
	/* Admin notes shown at the top of the block. */
	register_rest_route( $ns, '/note', array( 'methods' => 'POST', 'permission_callback' => function () { return current_user_can( 'manage_options' ); }, 'callback' => function ( $r ) {
		$app = (int) $r['app'];
		if ( ! cdmcom_valid_app( $app ) ) { return new WP_Error( 'bad', 'Bad request', array( 'status' => 400 ) ); }
		$t = trim( sanitize_textarea_field( (string) $r['text'] ) );
		$t = function_exists( 'mb_substr' ) ? mb_substr( $t, 0, 3000 ) : substr( $t, 0, 3000 );
		if ( '' === $t ) { delete_post_meta( $app, '_cdmcom_note' ); } else { update_post_meta( $app, '_cdmcom_note', $t ); }
		return cdmcom_state( $app, get_current_user_id() );
	} ) );
	/* Public: thumbs counts for every app, keyed by the app's page path, for the app cards. */
	register_rest_route( $ns, '/scores', array( 'methods' => 'GET', 'permission_callback' => '__return_true', 'callback' => function () {
		global $wpdb;
		$out = get_transient( 'cdmcom_scores' );
		if ( false === $out ) {
			$out = array();
			$rows = $wpdb->get_results( "SELECT app_id, SUM(vote=1) up, SUM(vote=-1) down FROM " . cdmcom_t( 'votes' ) . " GROUP BY app_id" );
			$fs = array_flip( cdmcom_fullscreen() ); // project slug => landing page slug
			foreach ( $rows as $r ) {
				$p = cdmcom_valid_app( $r->app_id );
				if ( ! $p ) { continue; }
				$val = array( 'up' => (int) $r->up, 'down' => (int) $r->down );
				$out[ '/project/' . $p->post_name . '/' ] = $val;
				if ( isset( $fs[ $p->post_name ] ) ) { $out[ '/' . $fs[ $p->post_name ] . '/' ] = $val; }
			}
			set_transient( 'cdmcom_scores', $out, 5 * MINUTE_IN_SECONDS );
		}
		$res = new WP_REST_Response( (object) $out );
		$res->header( 'Cache-Control', 'public, max-age=120' );
		return $res;
	} ) );
} );

/* ---------- Project pages: the community block ---------- */
add_filter( 'the_content', function ( $content ) {
	if ( is_admin() || ! in_the_loop() || ! is_main_query() ) { return $content; }
	static $done = false;
	if ( $done ) { return $content; }
	$app = cdmcom_current_app();
	if ( ! $app ) { return $content; }
	$done = true;
	$block = '<div class="cdmcom" id="community" data-app="' . (int) $app->ID . '" data-title="' . esc_attr( get_the_title( $app ) ) . '"'
		. ' data-login="' . esc_url( wp_login_url( get_permalink() . '#community' ) ) . '" data-join="' . esc_url( wp_registration_url() ) . '"></div>';
	// Before the closing "Keep practicing" band if there is one, otherwise at the end.
	$pos = strpos( $content, 'cdr-moresec' );
	if ( false !== $pos ) {
		$start = strrpos( substr( $content, 0, $pos ), '<div class="et_pb_section' );
		if ( false !== $start ) { return substr( $content, 0, $start ) . $block . substr( $content, $start ); }
	}
	return $content . $block;
}, 98 );

add_action( 'wp_footer', function () {
	$api = esc_url_raw( rest_url( 'cdm-community/v1/' ) );
	$ajax = esc_url_raw( admin_url( 'admin-ajax.php?action=rest-nonce' ) );
	?>
<style id="cdmcom-css">
.cdmcom{max-width:960px;margin:0 auto;padding:56px 22px 64px;color:#e9e2d0;font-family:Oswald,"Arial Narrow",sans-serif}
.cdmcom h2{font-family:Anton,Oswald,sans-serif;font-size:clamp(28px,4vw,42px);letter-spacing:.02em;text-transform:uppercase;margin:0 0 6px;color:#e9e2d0;line-height:1.05}
.cdmcom h2 .r{color:#C8202A}
.cdmcom .cdmcom-k{font-family:"Courier Prime",monospace;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#C8202A;margin:0 0 10px}
.cdmcom p{margin:0 0 14px;line-height:1.5;font-size:16px}
.cdmcom-box{background:rgba(0,0,0,.38);border:1px solid rgba(233,226,208,.16);border-radius:4px;padding:20px 22px;margin:18px 0}
.cdmcom-thumbs{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.cdmcom button{font-family:Oswald,sans-serif;font-weight:600;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;border-radius:3px;border:1px solid rgba(233,226,208,.35);background:rgba(233,226,208,.06);color:#e9e2d0;padding:10px 16px;font-size:14px;line-height:1;transition:background .15s,border-color .15s}
.cdmcom button[aria-pressed="true"]{background:#C8202A;border-color:#C8202A;color:#fff}
.cdmcom button:disabled{opacity:.5;cursor:default}
@media (hover:hover){.cdmcom button:not(:disabled):hover{border-color:#e9e2d0}}
.cdmcom button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.cdmcom-meter{flex:1 1 180px;min-width:160px;height:8px;background:rgba(233,226,208,.12);border-radius:4px;overflow:hidden}
.cdmcom-meter i{display:block;height:100%;background:#C8202A;width:0;transition:width .3s}
.cdmcom-note{font-size:13px;opacity:.75}
.cdmcom textarea{width:100%;min-height:90px;box-sizing:border-box;background:rgba(0,0,0,.45);color:#e9e2d0;border:1px solid rgba(233,226,208,.25);border-radius:3px;padding:12px;font:16px/1.45 Oswald,sans-serif;resize:vertical}
.cdmcom-row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.cdmcom ol{list-style:none;margin:0;padding:0}
.cdmcom li{display:flex;gap:14px;padding:14px 0;border-top:1px solid rgba(233,226,208,.12)}
.cdmcom li:first-child{border-top:0}
.cdmcom-v{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:44px}
.cdmcom-v button{padding:6px 10px;font-size:12px}
.cdmcom-v b{font-size:18px}
.cdmcom-t{flex:1;min-width:0}
.cdmcom-t q{display:block;quotes:none;font-size:16px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.cdmcom-by{font-size:12px;opacity:.65;margin-top:6px;font-family:"Courier Prime",monospace}
.cdmcom-del{background:none!important;border:0!important;padding:0 0 0 8px!important;font-size:12px!important;text-decoration:underline;opacity:.8}
.cdmcom-h3{margin:0 0 10px!important;font-size:20px!important;text-transform:uppercase;letter-spacing:.04em;color:#e9e2d0!important;padding:0!important}
.cdmcom-notes{border-left:3px solid #C8202A}
.cdmcom-err{color:#ff8a80;font-size:14px;min-height:1em}
.cdmcom a{color:#ff6b5e}
.cdr-app .cdmcom-score{display:inline-flex;gap:10px;margin-top:6px;font-family:"Courier Prime",monospace;font-size:12px;letter-spacing:.04em;opacity:.9}
</style>
<script id="cdmcom-js">
(function(){
var API=<?php echo wp_json_encode( $api ); ?>, NONCE_URL=<?php echo wp_json_encode( $ajax ); ?>;
function el(t,a,k){var e=document.createElement(t);if(a){for(var x in a){if(x==='text'){e.textContent=a[x];}else{e.setAttribute(x,a[x]);}}}(k||[]).forEach(function(c){if(c){e.appendChild(c);}});return e;}

/* App cards: thumbs counts (public, cached). */
var cards=document.querySelectorAll('a.cdr-app[href]');
if(cards.length){
	fetch(API+'scores',{credentials:'omit'}).then(function(r){return r.ok?r.json():{};}).then(function(s){
		cards.forEach(function(a){
			var p; try{p=new URL(a.getAttribute('href'),location.href).pathname;}catch(e){return;}
			var v=s[p]; if(!v||(!v.up&&!v.down)||a.querySelector('.cdmcom-score')){return;}
			var b=el('span',{'class':'cdmcom-score','aria-label':v.up+' members voted up, '+v.down+' down'},[el('span',{text:'👍 '+v.up}),el('span',{text:'👎 '+v.down})]);
			var go=a.querySelector('.cdr-app-go'); if(go){go.parentNode.insertBefore(b,go);}else{a.appendChild(b);}
		});
	}).catch(function(){});
}

/* Project pages: the community block. */
var host=document.querySelector('.cdmcom[data-app]'); if(!host){return;}
var app=host.getAttribute('data-app'), title=host.getAttribute('data-title'), nonce='', busy=false;
function call(path,body){
	return fetch(API+path,{method:body?'POST':'GET',credentials:'same-origin',headers:Object.assign({'Content-Type':'application/json'},nonce?{'X-WP-Nonce':nonce}:{}),body:body?JSON.stringify(body):undefined})
	.then(function(r){return r.json().then(function(j){if(!r.ok){throw new Error((j&&j.message)||'Something went wrong. Please try again.');}return j;});});
}
function render(st){
	host.innerHTML='';
	var c=st.counts,tot=c.up+c.down,pct=tot?Math.round(c.up*100/tot):0;
	host.appendChild(el('p',{'class':'cdmcom-k',text:'Community // Your vote counts'}));
	var h=el('h2');h.appendChild(document.createTextNode('Worth '));h.appendChild(el('span',{'class':'r',text:'building?'}));host.appendChild(h);
	host.appendChild(el('p',{text:'Should we keep developing '+title+'? Member votes and suggestions shape the future of its development.'}));
	var err=el('p',{'class':'cdmcom-err',role:'status'});
	/* Admin notes */
	if(st.note||st.canNote){
		var nb=el('div',{'class':'cdmcom-box cdmcom-notes'},[el('h3',{'class':'cdmcom-h3',text:'Notes from the Sanctum'})]);
		var body=el('div');
		if(st.note){st.note.split(/\n\s*\n/).forEach(function(par){var pp=el('p');par.split('\n').forEach(function(line,i){if(i){pp.appendChild(el('br'));}pp.appendChild(document.createTextNode(line));});body.appendChild(pp);});}
		else{body.appendChild(el('p',{'class':'cdmcom-note',text:'No notes yet. Only you see this box until you add one.'}));}
		nb.appendChild(body);
		if(st.canNote){
			var eb=el('button',{type:'button',text:st.note?'Edit notes':'Add notes'});
			eb.onclick=function(){
				var t=el('textarea',{maxlength:'3000','aria-label':'Notes about this app'});t.value=st.note||'';
				var sv=el('button',{type:'button',text:'Save notes'}),cx=el('button',{type:'button',text:'Cancel'});
				sv.onclick=function(){if(busy){return;}busy=true;call('note',{app:app,text:t.value}).then(function(s){busy=false;render(s);}).catch(function(e){busy=false;err.textContent=e.message;});};
				cx.onclick=function(){render(st);};
				body.replaceWith(t);eb.replaceWith(el('div',{'class':'cdmcom-row'},[el('span',{'class':'cdmcom-note',text:'Blank lines start a new paragraph. Visible to everyone.'}),el('span',null,[cx,document.createTextNode(' '),sv])]));t.focus();
			};
			nb.appendChild(el('div',{'class':'cdmcom-row'},[el('span'),eb]));
		}
		host.appendChild(nb);
	}
	function guard(){if(!st.member){err.innerHTML='';err.appendChild(document.createTextNode('Members only: '));err.appendChild(el('a',{href:host.getAttribute('data-login'),text:'log in'}));err.appendChild(document.createTextNode(' or '));err.appendChild(el('a',{href:host.getAttribute('data-join'),text:'join'}));err.appendChild(document.createTextNode(' to vote and suggest.'));return false;}return true;}
	function act(p,b){if(!guard()||busy){return;}busy=true;err.textContent='';call(p,b).then(function(s){busy=false;render(s);}).catch(function(e){busy=false;err.textContent=e.message;});}
	var up=el('button',{type:'button','aria-pressed':st.mine===1?'true':'false',text:'👍 Yes ('+c.up+')'});
	var dn=el('button',{type:'button','aria-pressed':st.mine===-1?'true':'false',text:'👎 Not for me ('+c.down+')'});
	up.onclick=function(){act('vote',{app:app,v:st.mine===1?0:1});};
	dn.onclick=function(){act('vote',{app:app,v:st.mine===-1?0:-1});};
	var meter=el('span',{'class':'cdmcom-meter',role:'img','aria-label':tot?pct+'% of '+tot+' votes say yes':'No votes yet'},[el('i')]);meter.firstChild.style.width=pct+'%';
	host.appendChild(el('div',{'class':'cdmcom-box'},[el('div',{'class':'cdmcom-thumbs'},[up,dn,meter]),el('p',{'class':'cdmcom-note',text:tot?pct+'% of '+tot+' member'+(tot===1?'':'s')+' want more work on this.':'No votes yet. Be the first.'})]));
	/* Suggest */
	var ta=el('textarea',{maxlength:'500',placeholder:'What would make '+title+' better?','aria-label':'Your suggestion'});
	var cnt=el('span',{'class':'cdmcom-note',text:'0 / 500'});ta.oninput=function(){cnt.textContent=ta.value.length+' / 500';};
	var send=el('button',{type:'button',text:'Post suggestion'});
	send.onclick=function(){if(!guard()){return;}var t=ta.value.trim();if(t.length<10){err.textContent='Please write at least a sentence.';return;}act('suggest',{app:app,text:t});};
	if(!st.member){ta.disabled=true;send.disabled=false;}
	host.appendChild(el('div',{'class':'cdmcom-box'},[el('h3',{style:'margin:0 0 10px;font-size:20px;text-transform:uppercase;letter-spacing:.04em;color:#e9e2d0',text:'Make it better'}),ta,el('div',{'class':'cdmcom-row'},[cnt,send])]));
	host.appendChild(err);
	/* List */
	var box=el('div',{'class':'cdmcom-box'},[el('h3',{style:'margin:0 0 6px;font-size:20px;text-transform:uppercase;letter-spacing:.04em;color:#e9e2d0',text:'Suggestions ('+st.sugg.length+')'})]);
	if(!st.sugg.length){box.appendChild(el('p',{'class':'cdmcom-note',text:'No suggestions yet.'}));}
	var ol=el('ol');
	st.sugg.forEach(function(s){
		var u=el('button',{type:'button','aria-pressed':s.my===1?'true':'false','aria-label':'Vote this suggestion up',text:'▲'});
		var d=el('button',{type:'button','aria-pressed':s.my===-1?'true':'false','aria-label':'Vote this suggestion down',text:'▼'});
		u.onclick=function(){act('svote',{id:s.id,v:s.my===1?0:1});};
		d.onclick=function(){act('svote',{id:s.id,v:s.my===-1?0:-1});};
		var by=el('div',{'class':'cdmcom-by',text:s.by+' · '+s.when});
		if(s.mine){var x=el('button',{type:'button','class':'cdmcom-del',text:'Delete'});x.onclick=function(){if(confirm('Delete your suggestion?')){act('delete',{id:s.id});}};by.appendChild(x);}
		ol.appendChild(el('li',null,[el('div',{'class':'cdmcom-v'},[u,el('b',{text:String(s.score)}),d]),el('div',{'class':'cdmcom-t'},[el('q',{text:s.text}),by])]));
	});
	box.appendChild(ol);host.appendChild(box);
}
fetch(NONCE_URL,{credentials:'same-origin'}).then(function(r){return r.ok?r.text():'';}).then(function(t){if(/^[a-f0-9]{10}$/.test(t)){nonce=t;}}).catch(function(){}).then(function(){
	return call('app/'+app);
}).then(render).catch(function(){host.remove();});
})();
</script>
	<?php
}, 101 );

/* When a member's account is deleted, remove their votes and suggestions too (Privacy Policy promise). */
add_action( 'delete_user', function ( $uid ) {
	global $wpdb;
	$uid = (int) $uid;
	$apps = $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT app_id FROM " . cdmcom_t( 'votes' ) . " WHERE user_id=%d", $uid ) );
	$wpdb->delete( cdmcom_t( 'votes' ), array( 'user_id' => $uid ) );
	$touched = $wpdb->get_col( $wpdb->prepare( "SELECT DISTINCT sugg_id FROM " . cdmcom_t( 'svotes' ) . " WHERE user_id=%d", $uid ) );
	$wpdb->delete( cdmcom_t( 'svotes' ), array( 'user_id' => $uid ) );
	foreach ( $wpdb->get_col( $wpdb->prepare( "SELECT id FROM " . cdmcom_t( 'sugg' ) . " WHERE user_id=%d", $uid ) ) as $sid ) {
		$wpdb->delete( cdmcom_t( 'svotes' ), array( 'sugg_id' => (int) $sid ) );
	}
	$wpdb->delete( cdmcom_t( 'sugg' ), array( 'user_id' => $uid ) );
	foreach ( $touched as $sid ) {
		$wpdb->query( $wpdb->prepare( "UPDATE " . cdmcom_t( 'sugg' ) . " SET score=(SELECT IFNULL(SUM(vote),0) FROM " . cdmcom_t( 'svotes' ) . " WHERE sugg_id=%d) WHERE id=%d", $sid, $sid ) );
	}
	if ( $apps ) { cdmcom_bust(); }
} );

/* ---------- Settings → Community ---------- */
add_action( 'admin_menu', function () {
	add_options_page( 'Community', 'Community', 'manage_options', 'cdm-community', 'cdmcom_admin' );
} );
add_action( 'admin_post_cdmcom', function () {
	global $wpdb;
	if ( ! current_user_can( 'manage_options' ) ) { wp_die( 'No.' ); }
	check_admin_referer( 'cdmcom' );
	$do = sanitize_key( $_POST['do'] ?? '' ); $id = (int) ( $_POST['id'] ?? 0 );
	if ( 'hide' === $do || 'show' === $do ) { $wpdb->update( cdmcom_t( 'sugg' ), array( 'status' => 'hide' === $do ? 'hidden' : 'live' ), array( 'id' => $id ) ); }
	if ( 'delete' === $do ) { $wpdb->delete( cdmcom_t( 'svotes' ), array( 'sugg_id' => $id ) ); $wpdb->delete( cdmcom_t( 'sugg' ), array( 'id' => $id ) ); }
	if ( 'words' === $do ) { update_option( 'cdmcom_blocked', sanitize_textarea_field( wp_unslash( $_POST['words'] ?? '' ) ), false ); }
	$back = wp_validate_redirect( esc_url_raw( wp_unslash( $_POST['back'] ?? '' ) ), '' );
	cdmcom_bust();
	wp_safe_redirect( $back ? $back : admin_url( 'options-general.php?page=cdm-community&saved=1' ) ); exit;
} );
function cdmcom_admin() {
	global $wpdb;
	$form = function ( $do, $id, $label, $cls = 'button-small' ) {
		return '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline">' . wp_nonce_field( 'cdmcom', '_wpnonce', true, false )
			. '<input type="hidden" name="action" value="cdmcom"><input type="hidden" name="do" value="' . esc_attr( $do ) . '"><input type="hidden" name="id" value="' . (int) $id . '">'
			. '<button class="button ' . esc_attr( $cls ) . '"' . ( 'delete' === $do ? ' onclick="return confirm(\'Delete this suggestion for good?\')"' : '' ) . '>' . esc_html( $label ) . '</button></form>';
	};
	echo '<div class="wrap"><h1>Community</h1>';
	if ( isset( $_GET['saved'] ) ) { echo '<div class="notice notice-success is-dismissible"><p>Saved.</p></div>'; }
	echo '<p>Members vote on each app and plugin and suggest improvements on its page. Suggestions appear right away; hide or delete any here.</p>';
	$votes = $wpdb->get_results( "SELECT app_id, SUM(vote=1) up, SUM(vote=-1) down FROM " . cdmcom_t( 'votes' ) . " GROUP BY app_id ORDER BY (SUM(vote=1)-SUM(vote=-1)) DESC" );
	echo '<h2>Votes by app</h2>';
	if ( ! $votes ) { echo '<p>No votes yet.</p>'; } else {
		echo '<table class="widefat striped" style="max-width:640px"><thead><tr><th>App</th><th>👍</th><th>👎</th><th>Yes %</th></tr></thead><tbody>';
		foreach ( $votes as $v ) { $t = $v->up + $v->down; echo '<tr><td>' . esc_html( get_the_title( $v->app_id ) ) . '</td><td>' . (int) $v->up . '</td><td>' . (int) $v->down . '</td><td>' . ( $t ? round( $v->up * 100 / $t ) . '%' : '–' ) . '</td></tr>'; }
		echo '</tbody></table>';
	}
	$rows = $wpdb->get_results( "SELECT * FROM " . cdmcom_t( 'sugg' ) . " ORDER BY created DESC LIMIT 300" );
	echo '<h2>Suggestions</h2>';
	if ( ! $rows ) { echo '<p>No suggestions yet.</p>'; } else {
		echo '<table class="widefat striped"><thead><tr><th>App</th><th style="width:45%">Suggestion</th><th>By</th><th>Score</th><th>Posted</th><th>Status</th><th></th></tr></thead><tbody>';
		foreach ( $rows as $r ) {
			$u = get_userdata( $r->user_id );
			echo '<tr><td>' . esc_html( get_the_title( $r->app_id ) ) . '</td><td>' . esc_html( $r->body ) . '</td><td>' . esc_html( $u ? $u->display_name . ' (' . $u->user_login . ')' : '#' . $r->user_id ) . '</td><td>' . (int) $r->score . '</td><td>' . esc_html( get_date_from_gmt( $r->created, 'M j, Y' ) ) . '</td><td>' . ( 'live' === $r->status ? 'Shown' : 'Hidden' ) . '</td><td>'
				. $form( 'live' === $r->status ? 'hide' : 'show', $r->id, 'live' === $r->status ? 'Hide' : 'Show' ) . ' ' . $form( 'delete', $r->id, 'Delete', 'button-small button-link-delete' ) . '</td></tr>';
		}
		echo '</tbody></table>';
	}
	echo '<h2>Blocked words</h2><p>Suggestions containing any of these (one per line) are refused. Links are always refused.</p>';
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">' . wp_nonce_field( 'cdmcom', '_wpnonce', true, false ) . '<input type="hidden" name="action" value="cdmcom"><input type="hidden" name="do" value="words">'
		. '<textarea name="words" rows="6" class="large-text code">' . esc_textarea( (string) get_option( 'cdmcom_blocked', '' ) ) . '</textarea>' . get_submit_button( 'Save blocked words' ) . '</form>';
	echo '</div>';
}


/* ---------- Reports page dashboard: [cdm_community_report] (admins only) ---------- */
add_shortcode( 'cdm_community_report', function () {
	if ( ! current_user_can( 'manage_options' ) ) { return ''; }
	global $wpdb;
	$V = cdmcom_t( 'votes' ); $S = cdmcom_t( 'sugg' );
	$tot   = $wpdb->get_row( "SELECT SUM(vote=1) up, SUM(vote=-1) down, COUNT(DISTINCT user_id) voters FROM $V" );
	$scnt  = $wpdb->get_row( "SELECT COUNT(*) n, SUM(status='live') live, SUM(created >= UTC_TIMESTAMP() - INTERVAL 7 DAY) wk FROM $S" );
	$vwk   = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $V WHERE created >= UTC_TIMESTAMP() - INTERVAL 7 DAY" );
	$apps  = $wpdb->get_results( "SELECT a.app_id, SUM(a.up) up, SUM(a.down) down, SUM(a.sugg) sugg, MAX(a.last) last FROM (
		SELECT app_id, SUM(vote=1) up, SUM(vote=-1) down, 0 sugg, MAX(created) last FROM $V GROUP BY app_id
		UNION ALL SELECT app_id, 0, 0, COUNT(*), MAX(created) FROM $S GROUP BY app_id ) a GROUP BY a.app_id ORDER BY (SUM(a.up)-SUM(a.down)) DESC, SUM(a.sugg) DESC" );
	$rows  = $wpdb->get_results( "SELECT * FROM $S ORDER BY created DESC LIMIT 100" );
	$up = (int) $tot->up; $down = (int) $tot->down; $all = $up + $down;
	$back = esc_url( get_permalink() . '#community' );
	$form = function ( $do, $id, $label, $cls ) use ( $back ) {
		return '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '">' . wp_nonce_field( 'cdmcom', '_wpnonce', true, false )
			. '<input type="hidden" name="action" value="cdmcom"><input type="hidden" name="do" value="' . esc_attr( $do ) . '"><input type="hidden" name="id" value="' . (int) $id . '"><input type="hidden" name="back" value="' . $back . '">'
			. '<button type="submit" class="cdmcr-btn ' . esc_attr( $cls ) . '"' . ( 'delete' === $do ? ' onclick="return confirm(\'Delete this suggestion for good?\')"' : '' ) . '>' . esc_html( $label ) . '</button></form>';
	};
	$link = function ( $id ) {
		$p = get_post( $id ); if ( ! $p ) { return '#' . (int) $id; }
		return '<a href="' . esc_url( get_permalink( $p ) ) . '">' . esc_html( get_the_title( $p ) ) . '</a>';
	};
	ob_start(); ?>
<style>
.cdmcr{--fg:#E9E2D0;--mut:#b3a893;--rust:#c8202a;--hl:#E8452C;--good:#7BD389;--line:rgba(233,226,208,.2);margin:0 0 80px;color:var(--fg);font-family:Oswald,"Arial Narrow",sans-serif;text-align:left}
.cdmcr h2.cdr-dis{font-size:clamp(34px,4.2vw,56px);line-height:1}
.cdmcr h3{font:400 20px/1.2 "Black Ops One",Impact,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--fg);margin:44px 0 14px;padding:0}
.cdmcr-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:26px 0 0}
.cdmcr-stats div{background:rgba(11,10,9,.55);border:1px solid var(--line);padding:16px 14px}
.cdmcr-stats b{display:block;font:400 38px/1 Anton,Impact,sans-serif;color:var(--fg)}
.cdmcr-stats b.up{color:var(--good)}.cdmcr-stats b.dn{color:var(--hl)}
.cdmcr-stats span{display:block;margin-top:8px;font:700 11px/1.3 "Courier Prime",monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--mut)}
.cdmcr-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
.cdmcr table{width:100%;border-collapse:collapse;font-size:15px;min-width:560px;border:0;margin:0}
.cdmcr th{font:700 11px/1.3 "Courier Prime",monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--mut);text-align:left;padding:10px;border:0;border-bottom:1px solid var(--line);background:none}
.cdmcr td{padding:12px 10px;border:0;border-bottom:1px solid var(--line);vertical-align:top;color:var(--fg);background:none}
.cdmcr td.n{white-space:nowrap;font-variant-numeric:tabular-nums}
.cdmcr a{color:var(--fg);text-decoration:underline;text-decoration-color:var(--hl);text-underline-offset:3px}
.cdmcr-bar{display:block;height:6px;width:120px;background:rgba(232,69,44,.55);margin-top:6px}
.cdmcr-bar i{display:block;height:100%;background:var(--good)}
.cdmcr-sg{list-style:none;margin:0;padding:0}
.cdmcr-sg li{border-bottom:1px solid var(--line);padding:16px 0;display:grid;grid-template-columns:1fr auto;gap:8px 18px}
.cdmcr-sg li.hid{opacity:.55}
.cdmcr-sg p{margin:0;padding:0;font-size:16px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.cdmcr-meta{grid-column:1/-1;font:700 11px/1.5 "Courier Prime",monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
.cdmcr-meta em{font-style:normal;color:var(--hl)}
.cdmcr-sc{font:400 26px/1 Anton,Impact,sans-serif;text-align:right}
.cdmcr-act{grid-column:1/-1;display:flex;gap:8px}
.cdmcr-act form{margin:0}
.cdmcr .cdmcr-btn{cursor:pointer;background:transparent;color:var(--fg);border:1px solid rgba(233,226,208,.5);font:400 11px/1 "Black Ops One",Impact,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:8px 12px;border-radius:0}
.cdmcr .cdmcr-btn.del{border-color:var(--rust);color:var(--hl)}
@media (hover:hover){.cdmcr .cdmcr-btn:hover{background:rgba(233,226,208,.12);color:var(--fg)}.cdmcr .cdmcr-btn.del:hover{background:var(--rust);color:#f4ecd8}}
.cdmcr-none{color:var(--mut);margin:0}
.cdmcr-more{display:inline-block;margin-top:18px;font:700 12px/1 "Courier Prime",monospace;letter-spacing:.14em;text-transform:uppercase;color:#9fd3ff!important;text-decoration:none!important}
</style>
<div class="cdmcr" id="community">
<div class="cdr-sh"><div class="cdr-rigbar"><span class="cdr-rigeyebrow">Members // Votes + suggestions</span><span class="cdr-rigrule"></span><span class="cdr-rigmodel"><?php echo (int) count( $apps ); ?> apps rated</span></div>
<h2 class="cdr-dis">Commu<span class="r">nity</span></h2>
<p class="cdr-p">How members are voting on each app and plugin, and what they want next. Hide or delete a suggestion right here; blocked words and admin notes are under Settings → Community.</p></div>
<div class="cdmcr-stats">
<div><b><?php echo (int) $all; ?></b><span>Votes</span></div>
<div><b class="up"><?php echo (int) $up; ?></b><span>👍 Keep going</span></div>
<div><b class="dn"><?php echo (int) $down; ?></b><span>👎 Not for me</span></div>
<div><b><?php echo (int) $tot->voters; ?></b><span>Members voting</span></div>
<div><b><?php echo (int) $scnt->n; ?></b><span>Suggestions</span></div>
<div><b><?php echo (int) ( $vwk + (int) $scnt->wk ); ?></b><span>Last 7 days</span></div>
</div>
<h3>Votes by app</h3>
<?php if ( ! $apps ) : ?><p class="cdmcr-none">No votes or suggestions yet. They'll show up here as members weigh in.</p><?php else : ?>
<div class="cdmcr-wrap"><table><thead><tr><th>App</th><th>👍</th><th>👎</th><th>Net</th><th>Yes %</th><th>Suggestions</th><th>Last activity</th></tr></thead><tbody>
<?php foreach ( $apps as $a ) : $t = $a->up + $a->down; $pc = $t ? round( $a->up * 100 / $t ) : null; ?>
<tr><td><?php echo $link( $a->app_id ); ?></td><td class="n"><?php echo (int) $a->up; ?></td><td class="n"><?php echo (int) $a->down; ?></td><td class="n"><?php $nt = $a->up - $a->down; echo ( $nt > 0 ? '+' : '' ) . (int) $nt; ?></td>
<td class="n"><?php if ( null === $pc ) { echo '–'; } else { echo $pc . '%<span class="cdmcr-bar"><i style="width:' . (int) $pc . '%"></i></span>'; } ?></td>
<td class="n"><?php echo (int) $a->sugg; ?></td><td class="n"><?php echo esc_html( get_date_from_gmt( $a->last, 'M j, Y' ) ); ?></td></tr>
<?php endforeach; ?>
</tbody></table></div>
<?php endif; ?>
<h3>Latest suggestions</h3>
<?php if ( ! $rows ) : ?><p class="cdmcr-none">No suggestions yet.</p><?php else : ?>
<ul class="cdmcr-sg">
<?php foreach ( $rows as $r ) : $u = get_userdata( $r->user_id ); $live = 'live' === $r->status; ?>
<li class="<?php echo $live ? '' : 'hid'; ?>"><p><?php echo esc_html( $r->body ); ?></p><span class="cdmcr-sc"><?php echo ( $r->score > 0 ? '+' : '' ) . (int) $r->score; ?></span>
<span class="cdmcr-meta"><?php echo $link( $r->app_id ); ?> · <?php echo esc_html( $u ? $u->display_name : 'Deleted member' ); ?> · <?php echo esc_html( get_date_from_gmt( $r->created, 'M j, Y' ) ); ?><?php if ( ! $live ) { echo ' · <em>Hidden</em>'; } ?></span>
<span class="cdmcr-act"><?php echo $form( $live ? 'hide' : 'show', $r->id, $live ? 'Hide' : 'Show', '' ); echo $form( 'delete', $r->id, 'Delete', 'del' ); ?></span></li>
<?php endforeach; ?>
</ul>
<?php endif; ?>
<a class="cdmcr-more" href="<?php echo esc_url( admin_url( 'options-general.php?page=cdm-community' ) ); ?>">Settings → Community &rarr;</a>
</div>
<?php
	return ob_get_clean();
} );
