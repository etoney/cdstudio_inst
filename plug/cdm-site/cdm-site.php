<?php
/**
 * Plugin Name:       Castle Danger Site
 * Description:       The core of castledangermusic.com: the site's stylesheets (cached files, split by area), logo and site icon, email sender name and branded layout, redirects, search and SEO tidying, accessibility and security basics, Report a Bug buttons, platform labels, apps in development, Discord announcements, Conjure tidy, phone-speed tweaks, Download Monitor loading, and keeping Castle Danger's own plugins out of wordpress.org updates. Each job is a file in the modules folder.
 * Version:           1.2.0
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

define( 'CDM_SITE_VERSION', '1.2.0' );
define( 'CDM_SITE_DIR', plugin_dir_path( __FILE__ ) );
define( 'CDM_SITE_URL', plugin_dir_url( __FILE__ ) );

/*
 * Modules. Each file does one job and can be switched off by removing its line.
 *   styles.php        The site's CSS, from the css folder, as cached files (replaces Divi > Theme Options > Custom CSS).
 *   brand/brand.php   The header logo, site icon and emblem (was Castle Danger Brand).
 *   mail-sender.php   Site email comes from the site's name, not "WordPress" (was Castle Danger Mail Sender).
 *   mail-look.php     Wraps plain-text site email in the Castle Danger layout.
 *   redirects.php     301 redirects for retired or renamed pages (was Castle Danger Redirects).
 *   search-tidy.php   Utility pages out of the sitemap and search; meta descriptions (was Castle Danger Search Tidy).
 *   seo-tidy.php      Thin archive pages kept out of search engines (was CDM SEO Tidy).
 *   essentials.php    Skip link, keyboard focus, security headers and other basics (was Castle Danger Site Essentials).
 *   bug-link.php      "Report a bug" button on app and plugin pages; "Contact us" on post end rows (was CDM Report a Bug).
 *   platforms.php     Web / iOS / Android / Mac / Windows labels on projects (was CDM Platforms).
 *   dev-apps.php      Apps in development: access rules and the [cdm_dev_apps] list (was CDM Dev Apps).
 *   discord.php       Posts new Liner Notes to Discord; Settings > Discord (was CDM Discord).
 *   conjure-tidy.php  Removes Conjure's retired sound import (was Castle Danger Conjure Tidy).
 *   updates.php       Keeps Castle Danger's own plugins out of wordpress.org update checks.
 *   speed.php         Loads the homepage Tempus Tuner demo only when it scrolls into view.
 *   downloads.php     Loads Simple Download Monitor's files only on pages that offer downloads.
 *   admin.php         The Castle Danger admin menu: Dashboard, Bug reports, Members, Submissions, Songbook, Settings, Status.
 */
foreach ( array( 'styles', 'brand/brand', 'mail-sender', 'mail-look', 'redirects', 'search-tidy', 'seo-tidy', 'essentials', 'bug-link', 'platforms', 'dev-apps', 'discord', 'conjure-tidy', 'updates', 'speed', 'downloads', 'admin' ) as $cdm_site_module ) {
	require_once CDM_SITE_DIR . 'modules/' . $cdm_site_module . '.php';
}
unset( $cdm_site_module );
