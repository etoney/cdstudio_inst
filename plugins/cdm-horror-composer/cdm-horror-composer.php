<?php
/**
 * Plugin Name: Castle Danger Horror Composer
 * Description: A guided horror song composer for Castle Danger Studio. Pick a mood, then build the key, harmony, bass, percussion, pedal points, motif, key change and arrangement step by step, with an explanation for every choice. Shortcode: [cdm_horror_composer].
 * Version: 0.3.21
 * Author: Castle Danger Music Company
 * License: Proprietary
 * Text Domain: cdm-horror-composer
 */

if (!defined('ABSPATH')) {
	exit;
}

if (!defined('CDM_HORROR_COMPOSER_VERSION')) {
	require_once __DIR__ . '/composer.php';
}
