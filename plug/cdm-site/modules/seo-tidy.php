<?php
/**
 * Module (formerly the plugin): CDM SEO Tidy
 * Description: Keeps thin archive pages (blog categories and tags, project categories and tags, author and date archives) out of search results with noindex, follow, and drops them from the WordPress sitemap. Fixes "Duplicate, Google chose different canonical than user" for those pages.
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */

if (!defined('ABSPATH')) exit;

function cdm_seo_is_thin_archive() {
	return is_category() || is_tag() || is_tax() || is_author() || is_date();
}

add_filter('wp_robots', function ($robots) {
	if (cdm_seo_is_thin_archive()) {
		$robots['noindex'] = true;
		$robots['follow'] = true;
		unset($robots['index'], $robots['nofollow']);
	}
	return $robots;
}, 20);

add_filter('wp_sitemaps_taxonomies', function () { return []; });
add_filter('wp_sitemaps_add_provider', function ($provider, $name) { return 'users' === $name ? false : $provider; }, 10, 2);
