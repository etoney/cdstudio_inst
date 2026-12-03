<?php
/**
 * Phone speed for the homepage: the Tempus Tuner demo (cdm-tempus-home plugin) loads its script
 * only when the demo is about to scroll into view, and its styles and fonts load without holding
 * up the first paint. (Moved here from the "CDM phone speed" WPCode snippet; its image tweaks were
 * no longer needed and were dropped.)
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter( 'script_loader_tag', function ( $tag, $handle, $src ) {
	if ( is_admin() || 'cdm-tempus-home' !== $handle ) {
		return $tag;
	}
	$js = '(function(){var s=' . wp_json_encode( $src ) . ',d=0;'
		. 'function go(){if(d)return;d=1;var e=document.createElement("script");e.src=s;e.async=true;document.body.appendChild(e);}'
		. 'function arm(){var t=document.querySelector("[data-cdt]");'
		. 'if(!t||!("IntersectionObserver" in window)){go();return;}'
		. 'var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){io.disconnect();go();}});},{rootMargin:"200px 0px"});'
		. 'io.observe(t);}'
		. 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arm);else arm();})();';
	return '<script>' . $js . "</script>\n";
}, 10, 3 );

add_filter( 'style_loader_tag', function ( $tag, $handle ) {
	if ( is_admin() || ! in_array( $handle, array( 'cdm-tempus-home', 'cdm-tempus-fonts' ), true ) || false !== strpos( $tag, 'media="print"' ) ) {
		return $tag;
	}
	$new = preg_replace( '/media=([\'"])all\1/', 'media="print" onload="this.media=\'all\'"', $tag, 1 );
	if ( null === $new || $new === $tag ) {
		return $tag;
	}
	return $new . '<noscript>' . $tag . '</noscript>';
}, 10, 2 );
