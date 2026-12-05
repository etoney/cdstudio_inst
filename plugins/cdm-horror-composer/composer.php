<?php
/*
 * Castle Danger Horror Composer: the whole app, loaded either by the standalone
 * cdm-horror-composer plugin or from the Studio plugin's composer/ folder.
 * Whichever loads first wins. Loaders must check CDM_HORROR_COMPOSER_VERSION before require:
 * the guard below cannot stop PHP declaring this file's functions a second time.
 */

if (!defined('ABSPATH')) {
	exit;
}
if (defined('CDM_HORROR_COMPOSER_VERSION')) {
	return;
}

define('CDM_HORROR_COMPOSER_VERSION', '0.3.19');

/*
 * Stage: development (admins only), prerelease (logged-in members) or released (everyone).
 * Change it here when the app moves on, or with the cdm_horror_composer_stage filter.
 */
if (!defined('CDM_HORROR_COMPOSER_STAGE')) {
	define('CDM_HORROR_COMPOSER_STAGE', 'prerelease');
}

function cdm_horror_composer_visible() {
	$stage = apply_filters('cdm_horror_composer_stage', CDM_HORROR_COMPOSER_STAGE);
	if ($stage === 'released') {
		return true;
	}
	// Follow the site's own release stages (Castle Danger Members) when they are there, so the
	// composer matches the Studio: approved members for pre-release, admins and dev access for development.
	if ($stage === 'prerelease') {
		return function_exists('cdmm_can_use_stage') ? cdmm_can_use_stage('pre') : is_user_logged_in();
	}
	return function_exists('cdmm_stage_dev_ok') ? cdmm_stage_dev_ok() : current_user_can('manage_options');
}

function cdm_horror_composer_asset_ver($file) {
	$path = plugin_dir_path(__FILE__) . $file;
	return CDM_HORROR_COMPOSER_VERSION . (file_exists($path) ? '.' . filemtime($path) : '');
}

add_action('wp_enqueue_scripts', function () {
	wp_register_style(
		'cdm-horror-composer-fonts',
		'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=New+Rocker&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&family=Pirata+One&family=Cinzel:wght@700&family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Share+Tech+Mono&display=swap',
		array(),
		null
	);
	$base = plugin_dir_url(__FILE__);
	wp_register_script('cdm-horror-composer-core', $base . 'horror-composer-core.js', array(), cdm_horror_composer_asset_ver('horror-composer-core.js'), true);
	wp_register_script('cdm-horror-composer', $base . 'horror-composer.js', array('cdm-horror-composer-core'), cdm_horror_composer_asset_ver('horror-composer.js'), true);
	wp_register_script('cdm-horror-composer-theme', $base . 'horror-composer-theme.js', array('cdm-horror-composer'), cdm_horror_composer_asset_ver('horror-composer-theme.js'), true);
});

/* Where "Send to Studio" goes when the composer is on its own page. */
function cdm_horror_composer_studio_url() {
	return apply_filters('cdm_horror_composer_studio_url', home_url('/project/castle-danger-studio/'));
}

/* Where "All apps" goes. */
function cdm_horror_composer_apps_url() {
	return apply_filters('cdm_horror_composer_apps_url', home_url('/interactive-applications/'));
}

/* The raven emblem: the plugin's own copy, or the Media Library copy the Studio uses. */
function cdm_horror_composer_raven_url() {
	$url = file_exists(__DIR__ . '/raven-emblem.webp')
		? plugins_url('raven-emblem.webp', __FILE__)
		: home_url('/wp-content/uploads/2026/12/cd-raven-emblem.webp');
	return apply_filters('cdm_horror_composer_raven_url', $url);
}

/* The composer floats over the Studio on the Studio's own page. */
function cdm_horror_composer_is_studio_page() {
	if (!cdm_horror_composer_visible()) {
		return false;
	}
	// Only where the Studio itself runs (the [castle_danger_studio] shortcode), not on pages that
	// merely share its slug, such as the /castle-danger-studio/ guide page.
	$is = false;
	if (is_singular()) {
		$post = get_post(get_queried_object_id());
		$is = $post && has_shortcode($post->post_content, 'castle_danger_studio');
	}
	return (bool) apply_filters('cdm_horror_composer_overlay', $is);
}

function cdm_horror_composer_enqueue() {
	wp_enqueue_style('cdm-horror-composer-fonts');
	wp_enqueue_script('cdm-horror-composer-core');
	wp_enqueue_script('cdm-horror-composer');
	wp_enqueue_script('cdm-horror-composer-theme');
}

add_action('wp_enqueue_scripts', function () {
	if (cdm_horror_composer_is_studio_page()) {
		cdm_horror_composer_enqueue();
	}
}, 20);

add_action('wp_footer', function () {
	if (cdm_horror_composer_is_studio_page()) {
		echo cdm_horror_composer_markup('no', 'overlay'); // phpcs:ignore WordPress.Security.EscapeOutput -- built from escaped parts
	}
}, 5);

function cdm_horror_composer_shortcode($atts) {
	$atts = shortcode_atts(array('title' => 'yes'), $atts, 'cdm_horror_composer');
	$title = strtolower($atts['title']) === 'no' ? 'no' : 'yes';
	if (!cdm_horror_composer_visible()) {
		return '';
	}
	cdm_horror_composer_enqueue();
	return cdm_horror_composer_markup($title, 'page');
}

function cdm_horror_composer_markup($title, $mode) {
	ob_start();
	?>
<div class="cdm-horror-composer" data-cdm-app="horror-composer" data-mode="<?php echo esc_attr($mode); ?>" data-studio-url="<?php echo esc_url(cdm_horror_composer_studio_url()); ?>" data-apps-url="<?php echo esc_url(cdm_horror_composer_apps_url()); ?>" data-raven-url="<?php echo esc_url(cdm_horror_composer_raven_url()); ?>" data-version="<?php echo esc_attr(CDM_HORROR_COMPOSER_VERSION); ?>" data-title="<?php echo esc_attr($title); ?>"><template>
<main class="app hc">
	<h1>Horror <span>Composer</span></h1>
	<p class="lead">Build a horror soundtrack one step at a time, and learn why every choice is scary.</p>
	<div id="hc-app"></div>
</main>
</template><noscript><p>The Horror Composer needs JavaScript to run. Turn it on in your browser to build a song.</p></noscript></div>
	<?php
	return ob_get_clean();
}

add_shortcode('cdm_horror_composer', 'cdm_horror_composer_shortcode');
add_shortcode('horror_composer', 'cdm_horror_composer_shortcode');
