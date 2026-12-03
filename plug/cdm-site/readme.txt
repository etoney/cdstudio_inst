=== Castle Danger Site ===
Stable tag: 1.1.0
Requires at least: 6.0
Requires PHP: 7.4

The core of castledangermusic.com.

== Where things live ==
* css/01-gritty-theme.css ... css/07-grime-and-fixes.css: the site's look, loaded in that order on every page. Edit the file for the area you want to change. Divi > Theme Options > Custom CSS stays empty.
* legacy/: the original Divi Custom CSS (2026-12-03) and the rules that were removed because no page used them. Not loaded.
* modules/styles.php: loads the css files.
* modules/updates.php: keeps Castle Danger's own plugins out of wordpress.org updates.
* modules/mail-look.php: the branded email layout.
* modules/speed.php: lazy-loads the homepage Tempus Tuner demo.
* modules/brand/: logo, site icon and emblem (with its images).
* modules/mail-sender.php, redirects.php, search-tidy.php, seo-tidy.php, essentials.php, bug-link.php, platforms.php, dev-apps.php, discord.php, conjure-tidy.php: the former separate plugins of the same names, code unchanged.
* modules/downloads.php: Simple Download Monitor files only where downloads appear.

== Changelog ==
= 1.1.0 =
* Merged in Castle Danger Brand, Mail Sender, Redirects, Search Tidy, SEO Tidy, Site Essentials, Report a Bug, Platforms, Dev Apps, Discord and Conjure Tidy. Their settings and data are unchanged.
* Member quick links moved to Castle Danger Members.
= 1.0.1 =
* The CSS links are printed straight after Divi's critical style block, where Divi's Custom CSS used to be.
= 1.0.0 =
* First release. Replaces Divi's Custom CSS box and the WPCode snippets "Mail Look", "phone speed", "keep own plugins out of wordpress.org updates", "Members: point new members..." and "serve custom CSS as cached file".

== Note ==
The css and legacy folders were built on the site from Divi's Custom CSS and are not in this repository. When repackaging the plugin, fetch them from the live site (wp-content/plugins/cdm-site/css/*.css) first.
