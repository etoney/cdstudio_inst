<?php
/**
 * Module (formerly the plugin): Castle Danger Brand
 * Description: The gothic Castle Danger Music Company logo in the site header (on a dark header background), the crowned-skull site icon, and the new emblem wherever the old one appeared. 
 * Merged into Castle Danger Site 1.1.0 (code unchanged apart from the emblem path).
 */
if (!defined('ABSPATH')) exit;

define('CDBR_VER', '1.2.0');

function cdbr_url($f) { return plugins_url('assets/' . $f, __FILE__) . '?v=' . CDBR_VER; }

/* Header: dark background and the transparent logo. */
add_action('wp_head', function () {
    $tex = esc_url(content_url('uploads/2026/11/cdr-crack-texture-seamless.jpg'));
    $logo = esc_url(cdbr_url('logo.webp'));
    echo '<link rel="preload" as="image" href="' . $logo . '">' . "\n";
    echo '<style id="cdm-brand">'
        . 'html body header.et-l--header .et_pb_section.et_pb_section_0_tb_header{'
        . 'background-image:url(' . $tex . '),radial-gradient(40% 160% at 0% 50%,rgba(120,10,16,.7),transparent 75%),radial-gradient(35% 160% at 100% 50%,rgba(120,10,16,.55),transparent 75%),linear-gradient(#0b0606,#0b0606)!important;'
        . 'background-size:1500px auto,auto,auto,auto!important;'
        . 'background-blend-mode:soft-light,normal,normal,normal!important}'
        . 'html body .cdr-brand{width:clamp(240px,22vw,330px);aspect-ratio:2000/783;height:auto;flex:0 0 auto;'
        . 'background:url(' . $logo . ') center/contain no-repeat;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}'
        . 'html body .cdr-brand>*{display:none!important}'
        . '@media (max-width:900px){html body .cdr-brand{width:min(52vw,230px)}}'
        . '</style>' . "\n";
}, 99);

/* New emblem wherever the old one is used on the site. */
function cdbr_swap_emblem($html) {
    return str_replace('uploads/2026/11/cdr-emblem-logo.png', 'plugins/cdm-site/modules/brand/assets/emblem.webp?v=' . CDBR_VER, $html);
}
add_action('template_redirect', function () {
    if (is_admin() || is_feed() || wp_doing_ajax()) return;
    ob_start('cdbr_swap_emblem');
}, 0);

/* Login screen emblem. */
add_action('login_head', function () {
    echo '<style>.login h1 a{background-image:url(' . esc_url(cdbr_url('emblem.webp')) . ')!important;border-radius:14px}</style>' . "\n";
}, 99);

/* Site icon: crowned skull for browser tabs, full emblem for larger sizes. */
function cdbr_icons() {
    echo '<link rel="icon" href="' . esc_url(cdbr_url('icon-32.png')) . '" sizes="32x32">' . "\n";
    echo '<link rel="icon" href="' . esc_url(cdbr_url('apple-touch-icon.jpg')) . '" sizes="180x180">' . "\n";
    echo '<link rel="apple-touch-icon" href="' . esc_url(cdbr_url('apple-touch-icon.jpg')) . '">' . "\n";
}
add_action('init', function () {
    foreach (array('wp_head', 'login_head', 'admin_head') as $hook) {
        remove_action($hook, 'wp_site_icon', 99);
        add_action($hook, 'cdbr_icons', 99);
    }
});
add_filter('get_site_icon_url', function ($url, $size) {
    return cdbr_url($size && $size <= 64 ? 'icon-32.png' : 'apple-touch-icon.jpg');
}, 20, 2);
