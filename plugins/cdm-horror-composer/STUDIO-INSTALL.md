# Building the composer into the Castle Danger Studio plugin

1. Copy these files into `wp-content/plugins/castle-danger-studio/composer/`:
   composer.php, horror-composer-core.js, horror-composer.js, horror-composer-theme.js, raven-emblem.webp, readme.txt
   (not the previews, and not cdm-horror-composer.php).
2. Add this to the Studio plugin's main PHP file:

```php
/* Horror Composer, built in. Stands down while the old standalone plugin is active. */
add_action('plugins_loaded', function () {
	$f = __DIR__ . '/composer/composer.php';
	if (file_exists($f)) {
		require_once $f;
	}
}, 20);
```

3. Deactivate and delete the standalone cdm-horror-composer plugin. The Studio's copy takes over on the next load.

composer.php finds its scripts and the raven next to itself (plugin_dir_url(__FILE__)), so it works from either folder.
