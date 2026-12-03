<?php
/**
 * Plugin Name:       Castle Danger Site
 * Description:       The core of castledangermusic.com: the site's stylesheets (served as cached files, split by area), branded email, phone-speed tweaks, member quick links, Download Monitor loading, and keeping Castle Danger's own plugins out of wordpress.org updates. Each job is a file in the modules folder.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Castle Danger Music Company
 * Author URI:        https://castledangermusic.com
 * Update URI:        false
 * License:           GPL-2.0-or-later
 * Text Domain:       cdm-site
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CDM_SITE_VERSION', '1.0.0' );
define( 'CDM_SITE_DIR', plugin_dir_path( __FILE__ ) );
define( 'CDM_SITE_URL', plugin_dir_url( __FILE__ ) );

/*
 * Modules. Each file does one job and can be switched off by removing its line.
 *   styles.php        The site's CSS, from the css folder, as cached files (replaces Divi > Theme Options > Custom CSS).
 *   updates.php       Keeps Castle Danger's own plugins out of wordpress.org update checks.
 *   mail-look.php     Wraps plain-text site email in the Castle Danger layout.
 *   speed.php         Loads the homepage Tempus Tuner demo only when it scrolls into view.
 *   member-links.php  Quick links in the member welcome email and on the Account page.
 *   downloads.php     Loads Simple Download Monitor's files only on pages that offer downloads.
 */
foreach ( array( 'styles', 'updates', 'mail-look', 'speed', 'member-links', 'downloads' ) as $cdm_site_module ) {
	require_once CDM_SITE_DIR . 'modules/' . $cdm_site_module . '.php';
}
unset( $cdm_site_module );
