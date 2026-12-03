<?php
/**
 * Module (formerly the plugin): Castle Danger Redirects
 * Description: Permanent (301) redirects for retired or renamed pages on castledangermusic.com.
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */
if (!defined('ABSPATH')) exit;

function cdm_redirect_map() {
    return array(
        'project/metronome'    => '/#tempus',
        'project/guitar-tuner' => '/#tempus',
        'dev-log'              => '/liner-notes/',
    );
}

add_action('template_redirect', function () {
    $path = trim((string) parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH), '/');
    $map  = cdm_redirect_map();
    if ($path !== '' && isset($map[$path])) {
        wp_safe_redirect(home_url($map[$path]), 301, 'Castle Danger Redirects');
        exit;
    }
}, 1);
