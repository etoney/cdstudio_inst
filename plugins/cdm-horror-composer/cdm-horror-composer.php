<?php
/**
 * Plugin Name: Castle Danger Horror Composer
 * Description: A guided horror song composer for Castle Danger Studio. Pick a mood, then build the key, harmony, bass, percussion, pedal points, motif, key change and arrangement step by step, with an explanation for every choice. Shortcode: [cdm_horror_composer].
 * Version: 0.1.0
 * Author: Castle Danger Music Company
 * License: Proprietary
 * Text Domain: cdm-horror-composer
 */

if (!defined('ABSPATH')) {
	exit;
}

define('CDM_HORROR_COMPOSER_VERSION', '0.1.0');

function cdm_horror_composer_asset_ver($file) {
	$path = plugin_dir_path(__FILE__) . $file;
	return CDM_HORROR_COMPOSER_VERSION . (file_exists($path) ? '.' . filemtime($path) : '');
}

add_action('wp_enqueue_scripts', function () {
	wp_register_style(
		'cdm-horror-composer-fonts',
		'https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500;600;700&display=swap',
		array(),
		null
	);
	$base = plugin_dir_url(__FILE__);
	wp_register_script('cdm-horror-composer-core', $base . 'horror-composer-core.js', array(), cdm_horror_composer_asset_ver('horror-composer-core.js'), true);
	wp_register_script('cdm-horror-composer', $base . 'horror-composer.js', array('cdm-horror-composer-core'), cdm_horror_composer_asset_ver('horror-composer.js'), true);
	wp_register_script('cdm-horror-composer-theme', $base . 'horror-composer-theme.js', array('cdm-horror-composer'), cdm_horror_composer_asset_ver('horror-composer-theme.js'), true);
});

function cdm_horror_composer_shortcode($atts) {
	$atts = shortcode_atts(array('title' => 'yes'), $atts, 'cdm_horror_composer');
	$title = strtolower($atts['title']) === 'no' ? 'no' : 'yes';

	wp_enqueue_style('cdm-horror-composer-fonts');
	wp_enqueue_script('cdm-horror-composer-core');
	wp_enqueue_script('cdm-horror-composer');
	wp_enqueue_script('cdm-horror-composer-theme');

	ob_start();
	?>
<div class="cdm-horror-composer" data-cdm-app="horror-composer" data-version="<?php echo esc_attr(CDM_HORROR_COMPOSER_VERSION); ?>" data-title="<?php echo esc_attr($title); ?>"><template>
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
