<?php
/**
 * Module (formerly the plugin): CDM Platforms
 * Description: Platform labels (Web, iOS, Android, Mac, Windows) on projects. Groups the feedback form by Web Apps, Mobile Apps and Plugins (with an iPhone-or-Android question for mobile apps), adds platform badges to app and plugin cards, and keeps the Apps menu highlight right. Admin-only labels: no public archive pages.
 * Merged into Castle Danger Site 1.1.0 (code unchanged).
 */

if (!defined('ABSPATH')) exit;

function cdm_platforms_register() {
	register_taxonomy('platform', ['project'], [
		'labels' => [
			'name' => 'Platforms', 'singular_name' => 'Platform', 'menu_name' => 'Platforms',
			'all_items' => 'All platforms', 'edit_item' => 'Edit platform', 'add_new_item' => 'Add platform',
			'search_items' => 'Search platforms', 'not_found' => 'No platforms found',
		],
		'public' => false, 'publicly_queryable' => false, 'query_var' => false, 'rewrite' => false,
		'show_ui' => true, 'show_admin_column' => true, 'show_in_rest' => true, 'hierarchical' => true,
	]);
}
add_action('init', 'cdm_platforms_register');

/* The five platform terms (web, ios, android, mac, windows) were created when this was its own plugin. */

/** Platform slugs for a project, e.g. ['web'] or ['mac','windows']. */
function cdm_platforms_of($post = null) {
	$t = get_the_terms($post, 'platform');
	return (is_array($t)) ? wp_list_pluck($t, 'slug') : [];
}

/**
 * Mobile apps that have no project page (they live on a Liner Notes post).
 * slug => [title, link]
 */
function cdm_platforms_extra_mobile() {
	return apply_filters('cdm_platforms_extra_mobile', [
		'tempus-tuner' => ['Tempus Tuner', '/tempus-tuner-no-strings-attached/'],
	]);
}

/** Map of card link => platform slugs, for every published project plus the extras. */
function cdm_platforms_map() {
	static $map = null;
	if (null !== $map) return $map;
	$map = [];
	$status = current_user_can('read_private_posts') ? ['publish', 'private'] : ['publish']; // in-development cards are only shown to admins
	$posts = get_posts(['post_type' => 'project', 'post_status' => $status, 'posts_per_page' => 300, 'fields' => 'ids']);
	foreach ($posts as $id) {
		$p = cdm_platforms_of($id);
		if (!$p) continue;
		$map['/project/' . get_post_field('post_name', $id) . '/'] = array_values($p);
	}
	foreach (cdm_platforms_extra_mobile() as $info) $map[$info[1]] = ['ios', 'android'];
	$map['/keep/'] = ['web']; // The Keep's card opens the app directly
	$map['/castle-danger-studio/'] = ['web'];
	return $map;
}

/* ------------------------------------------------ feedback form groups */

add_filter('cdfb_products', function ($groups) {
	$web = $mobile = $plug = [];
	foreach (['Plugins', 'Apps'] as $g) {
		foreach ((array) ($groups[$g] ?? []) as $slug => $info) {
			$post = get_page_by_path($slug, OBJECT, 'project');
			$p = $post ? cdm_platforms_of($post) : [];
			$is_plugin = in_array('mac', $p, true) || in_array('windows', $p, true) || (!$p && 'plugin' === ($info[1] ?? ''));
			$is_mobile = !$is_plugin && !in_array('web', $p, true) && (in_array('ios', $p, true) || in_array('android', $p, true));
			if ($is_plugin) $plug[$slug] = [$info[0], 'plugin'];
			elseif ($is_mobile) $mobile[$slug] = [$info[0], 'mobile'];
			else $web[$slug] = [$info[0], 'app'];
		}
	}
	foreach (cdm_platforms_extra_mobile() as $slug => $info) $mobile[$slug] = [$info[0], 'mobile'];
	foreach ([&$web, &$mobile, &$plug] as &$list) uasort($list, function ($a, $b) { return strcasecmp($a[0], $b[0]); });
	unset($list);
	return ['Web Apps' => $web, 'Mobile Apps' => $mobile, 'Plugins' => $plug, 'Other' => (array) ($groups['Other'] ?? [])];
}, 20);

/* ------------------------------------------------ badges, menu, form helper */

add_action('wp_footer', function () {
	if (is_admin()) return;
	$map = cdm_platforms_map();
	?>
<style id="cdm-platforms-css">
.cdr-plat{position:absolute;top:8px;left:8px;z-index:4;display:inline-block;padding:3px 8px 2px;background:rgba(13,10,8,.88);border:1px solid var(--rust,#8a3a18);color:var(--bone,#e8dcc6);font:700 10.5px/1.3 "Courier Prime",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,.6)}
.cdr-plug-img{position:relative}
.cdfb-form.is-mobile .cdfb-plug{display:flex}
.cdfb-form.is-mobile .cdfb-plug:has([name=cdfb_daw]){display:none}
.cdfb-form.is-mobile .cdfb-row:has(> .cdfb-plug [name=cdfb_version]){grid-template-columns:1fr 1fr}
@media (max-width:640px){.cdfb-form.is-mobile .cdfb-row:has(> .cdfb-plug [name=cdfb_version]){grid-template-columns:1fr}}
</style>
<script id="cdm-platforms-js">
(function(){
var MAP=<?php echo wp_json_encode($map, JSON_UNESCAPED_SLASHES); ?>;
function label(p){var o=[];if(p.indexOf('web')>-1)o.push('Browser');if(p.indexOf('ios')>-1)o.push('iOS');if(p.indexOf('android')>-1)o.push('Android');if(p.indexOf('mac')>-1)o.push('Mac');if(p.indexOf('windows')>-1)o.push('Windows');return o.join(' · ')}
function path(a){try{return new URL(a.getAttribute('href'),location.href).pathname.replace(/\/?$/,'/')}catch(e){return ''}}
function ready(f){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()}
ready(function(){
 /* badges */
 document.querySelectorAll('a.cdr-app .cdr-app-img, a.cdr-plug-img').forEach(function(box){
  var a=box.closest('a');if(!a||box.querySelector('.cdr-plat'))return;var p=MAP[path(a)];if(!p||!p.length)return;
  var s=document.createElement('span');s.className='cdr-plat';s.textContent=label(p);box.appendChild(s);
 });
 /* menu highlight */
 var here=location.pathname.replace(/\/?$/,'/'),pl=MAP[here]||[],sect='';
 if(/^\/mobile-apps\//.test(here)||(pl.length&&pl.indexOf('web')<0&&(pl.indexOf('ios')>-1||pl.indexOf('android')>-1)))sect='mobile';
 else if(/^\/vst\//.test(here)||pl.indexOf('mac')>-1||pl.indexOf('windows')>-1)sect='plugins';
 else if(/^\/interactive-applications\//.test(here)||/^\/keep\//.test(here)||pl.indexOf('web')>-1)sect='web';
 if(sect){
  document.querySelectorAll('.cdr-nav a.is-on,.cdr-menu a.is-on').forEach(function(a){a.classList.remove('is-on');a.removeAttribute('aria-current')});
  var on=function(a){if(a){a.classList.add('is-on');a.setAttribute('aria-current','page')}};
  if(sect==='plugins'){document.querySelectorAll('.cdr-nav a[href="/vst/"],.cdr-menu a[href="/vst/"]').forEach(on)}
  else{
   var href=sect==='mobile'?'/mobile-apps/':'/interactive-applications/';
   on(document.querySelector('.cdr-nav .cdr-dd-t'));
   document.querySelectorAll('.cdr-dd-m a[href="'+href+'"],.cdr-menu a[href="'+href+'"]').forEach(on);
   document.querySelectorAll('.cdr-menu .cdr-menu-h').forEach(function(h){h.classList.add('is-on')});
  }
 }
 /* feedback form: iPhone or Android for mobile apps */
 document.querySelectorAll('.cdfb-form').forEach(function(f){
  var sel=f.querySelector('[name=cdfb_product]'),os=f.querySelector('[name=cdfb_os]');if(!sel||!os)return;
  var lab=os.closest('label')&&os.closest('label').querySelector('.cdfb-l'),orig=lab?lab.textContent:'';
  function sync(){var o=sel.options[sel.selectedIndex],m=!!o&&o.getAttribute('data-kind')==='mobile';
   f.classList.toggle('is-mobile',m);if(lab)lab.textContent=m?'iPhone or Android?':orig;
   for(var i=1;i<os.options.length;i++){var op=os.options[i],ok=!m||/iPhone|Android/.test(op.textContent);op.hidden=!ok;op.disabled=!ok}
   if(os.selectedIndex>0&&os.options[os.selectedIndex].disabled)os.selectedIndex=0;}
  sel.addEventListener('change',sync);sync();
 });
});
})();
</script>
	<?php
}, 30);
