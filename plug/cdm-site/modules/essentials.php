<?php
/**
 * Module (formerly the plugin): Castle Danger Site Essentials
 * Description: Accessibility and security basics for castledangermusic.com: skip-to-content link, visible keyboard focus, a pause button for the scrolling banners, better text contrast, security headers, XML-RPC off, and private pages kept out of the sitemap.
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* ---------- Accessibility ---------- */

/* Skip link: the first thing a keyboard user reaches. */
add_action( 'wp_body_open', function () {
	echo '<a class="cdm-skip" href="#main-content">Skip to content</a>';
}, 1 );

add_action( 'wp_head', function () {
	?>
<style id="cdm-essentials">
.cdm-skip{position:absolute;left:12px;top:-60px;z-index:100000;background:#c8202a;color:#f4ecd8!important;font:400 14px/1 "Black Ops One",Impact,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:14px 18px;text-decoration:none;transition:top .15s}
.cdm-skip:focus{top:12px;outline:2px solid #f4ecd8;outline-offset:2px}
/* Visible keyboard focus everywhere (the theme removes outlines by default). */
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible,[tabindex]:focus-visible{outline:2px solid #E8452C!important;outline-offset:3px!important}
/* Contrast: small grey-brown labels and dark text on red buttons. */
.cdr-rigmodel{color:#a8957d!important}
a.cdr-btn.cdr-red,.cdr-btn.cdr-red{color:#f4ecd8!important}
/* Pause control for the scrolling banners. */
.cdr-tapes,.gr-tapes{position:relative}
.cdm-pause{position:absolute;right:10px;top:50%;transform:translateY(-50%);z-index:20;display:inline-flex;align-items:center;gap:6px;background:rgba(11,10,9,.85);color:#f4ecd8;border:1px solid rgba(233,226,208,.55);font:700 11px/1 "Courier Prime","Courier New",monospace;letter-spacing:.14em;text-transform:uppercase;padding:8px 10px;cursor:pointer}
.cdm-pause:hover{background:#c8202a;border-color:#c8202a}
#ads-analytics{scroll-margin-top:140px}
html.cdm-paused .cdr-tape-track,html.cdm-paused .gr-tape-track,html.cdm-paused .cdr-grain,html.cdm-paused .cdr-spin svg,html.cdm-paused .cdr-hero h1.cdr-dis,html.cdm-paused .gr-live{animation-play-state:paused!important}
</style>
	<?php
}, 99 );

add_action( 'wp_footer', function () {
	?>
<script id="cdm-essentials-js">
(function(){
  var KEY="cdm-motion-paused",html=document.documentElement;
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paused=false;try{paused=localStorage.getItem(KEY)==="1"}catch(e){}
  if(reduce)paused=true;
  function set(p){paused=p;html.classList.toggle("cdm-paused",p);try{localStorage.setItem(KEY,p?"1":"0")}catch(e){}
    Array.prototype.forEach.call(document.querySelectorAll(".cdm-pause"),function(b){b.setAttribute("aria-pressed",p?"true":"false");b.innerHTML=p?"&#9654; Play":"&#10074;&#10074; Pause";b.setAttribute("aria-label",p?"Play scrolling banners":"Pause scrolling banners")});}
  var boxes=document.querySelectorAll(".cdr-tapes,.gr-tapes");
  if(!boxes.length){var t=document.querySelector(".cdr-tape,.gr-tape");if(t)boxes=[t.parentElement]}
  Array.prototype.forEach.call(boxes,function(box){
    if(box.querySelector(".cdm-pause"))return;
    var b=document.createElement("button");b.type="button";b.className="cdm-pause";
    b.addEventListener("click",function(){set(!paused)});
    box.appendChild(b);
  });
  set(paused);
  /* Privacy settings link in the footer: reopens Google's consent message where it is shown. */
  var nav=document.querySelector(".cdr-legalnav");
  if(nav&&!nav.querySelector(".cdm-privset")){
    var l=document.createElement("a");l.className="cdm-privset";l.href="/privacy-policy/#ads-analytics";l.textContent="Privacy settings";
    l.addEventListener("click",function(e){var fc=window.googlefc;if(fc&&fc.callbackQueue&&fc.showRevocationMessage){e.preventDefault();fc.callbackQueue.push(fc.showRevocationMessage)}});
    var ref=nav.querySelector('a[href*="accessibility"]');if(ref&&ref.nextSibling)nav.insertBefore(l,ref.nextSibling);else nav.appendChild(l);
  }
})();
</script>
	<?php
}, 99 );

/* ---------- Security ---------- */

add_action( 'send_headers', function () {
	if ( headers_sent() ) { return; }
	if ( is_ssl() ) { header( 'Strict-Transport-Security: max-age=31536000' ); }
	header( 'X-Content-Type-Options: nosniff' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	header( 'Referrer-Policy: strict-origin-when-cross-origin' );
	/* The tuner and songbook use the microphone on this site, so it stays allowed for the site itself. */
	header( 'Permissions-Policy: camera=(), geolocation=(), microphone=(self), payment=(), usb=()' );
} );

/* XML-RPC is an old remote-publishing door that attackers probe; nothing on this site needs it. */
add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'wp_headers', function ( $h ) { unset( $h['X-Pingback'] ); return $h; } );
add_filter( 'pings_open', '__return_false', 99 );

/* ---------- Private pages out of the sitemap ---------- */

add_filter( 'wp_sitemaps_posts_query_args', function ( $args, $post_type ) {
	if ( 'page' !== $post_type ) { return $args; }
	$hide = array();
	foreach ( array( 'reports', 'privacy-policy-update' ) as $slug ) {
		$p = get_page_by_path( $slug );
		if ( $p ) { $hide[] = (int) $p->ID; }
	}
	$hide = array_merge( $hide, array_map( 'intval', (array) apply_filters( 'cdm_sitemap_hidden_pages', array() ) ) );
	if ( $hide ) { $args['post__not_in'] = array_merge( isset( $args['post__not_in'] ) ? (array) $args['post__not_in'] : array(), $hide ); }
	return $args;
}, 10, 2 );
