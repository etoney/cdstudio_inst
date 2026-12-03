<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Castle Danger Mail Look v1.0.0
 * Wraps every plain-text email the site sends (WordPress core and the Castle Danger
 * plugins) in the Castle Danger layout, and keeps the original text as the plain-text part.
 * Email that is already HTML is left alone. Turn it off by removing 'mail-look' from cdm-site.php.
 * (Moved here from the WPCode snippet of the same name.)
 * Skip one message by adding the header "X-CDM-No-Wrap: 1".
 */
if ( ! function_exists( 'cdmmw_render' ) ) {

	function cdmmw_asset( $file ) {
		return apply_filters( 'cdmmw_asset_url', home_url( '/wp-content/uploads/2026/11/' . $file ), $file );
	}

	/* Turn one line of plain text into safe HTML with clickable links. */
	function cdmmw_inline( $line ) {
		$parts = preg_split( '~(https?://[^\s<>"]+)~i', $line, -1, PREG_SPLIT_DELIM_CAPTURE );
		$out   = '';
		foreach ( $parts as $i => $p ) {
			if ( $i % 2 ) {
				$trail = '';
				if ( preg_match( '~[.,;:!?)\]]+$~', $p, $m ) ) { $trail = $m[0]; $p = substr( $p, 0, -strlen( $trail ) ); }
				$out .= '<a href="' . esc_url( $p ) . '" style="color:#ff8a5c;text-decoration:underline;word-break:break-all;">' . esc_html( $p ) . '</a>' . esc_html( $trail );
			} else {
				$out .= esc_html( $p );
			}
		}
		return $out;
	}

	/* Plain-text body to HTML blocks: paragraphs, line breaks, and a button for a link on its own line. */
	function cdmmw_body( $text ) {
		$text   = str_replace( array( "\r\n", "\r" ), "\n", trim( (string) $text ) );
		$font   = "font-family:Oswald,'Arial Narrow',Arial,Helvetica,sans-serif;";
		$p_css  = 'margin:0 0 18px;' . $font . 'font-size:16px;line-height:1.6;color:#e2d6c0;';
		$html   = '';
		foreach ( preg_split( "~\n\s*\n~", $text ) as $para ) {
			$lines = array();
			$flush = function () use ( &$lines, &$html, $p_css ) {
				if ( $lines ) { $html .= '<p style="' . $p_css . '">' . implode( '<br>', $lines ) . "</p>\n"; $lines = array(); }
			};
			foreach ( explode( "\n", $para ) as $line ) {
				$t = trim( $line );
				if ( preg_match( '~^<?(https?://[^\s<>"]+)>?$~i', $t, $m ) ) {
					$flush();
					$url   = $m[1];
					$html .= '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px;"><tr>'
						. '<td bgcolor="#b3171e" style="background-color:#b3171e;background-image:linear-gradient(180deg,#d82a2f,#a3151c 55%,#6e0a10);border:1px solid #000000;border-radius:3px;">'
						. '<a href="' . esc_url( $url ) . '" style="display:inline-block;padding:14px 26px;font-family:Anton,Impact,\'Arial Narrow Bold\',sans-serif;font-size:18px;line-height:1;letter-spacing:1px;text-transform:uppercase;color:#fff3ea;text-decoration:none;">Open link &rarr;</a>'
						. '</td></tr></table>'
						. '<p style="margin:-12px 0 22px;font-family:\'Courier Prime\',\'Courier New\',Courier,monospace;font-size:11px;line-height:1.5;color:#9c8a72;word-break:break-all;">'
						. '<a href="' . esc_url( $url ) . '" style="color:#9c8a72;text-decoration:none;">' . esc_html( $url ) . "</a></p>\n";
				} else {
					$lines[] = cdmmw_inline( rtrim( $line ) );
				}
			}
			$flush();
		}
		return $html;
	}

	/* The full email: header band with the crest, the message card, and the footer. */
	function cdmmw_render( $subject, $text ) {
		$site  = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		$title = trim( preg_replace( '~^\[[^\]]*\]\s*~', '', (string) $subject ) );
		if ( '' === $title ) { $title = $site; }
		$first = trim( strtok( str_replace( "\r", '', (string) $text ), "\n" ) );
		$pre   = esc_html( mb_substr( $first, 0, 110 ) );
		$home  = home_url( '/' );
		$crest = home_url( '/wp-content/uploads/2026/12/cdr-email-logo.png' ); // new site logo (Dec 2026)
		$crack = cdmmw_asset( 'cdr-crack-texture-seamless.jpg' );
		$mono  = "font-family:'Courier Prime','Courier New',Courier,monospace;";
		$link  = 'color:#e2cfb2;text-decoration:none;' . $mono . 'font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;';
		$nav   = array( 'Apps' => '/interactive-applications/', 'Plugins' => '/vst/', 'Music Theory' => '/music-theory/', 'Contact' => '/contact/' );
		$nav_h = array();
		foreach ( $nav as $label => $path ) { $nav_h[] = '<a href="' . esc_url( home_url( $path ) ) . '" style="' . $link . '">' . esc_html( $label ) . '</a>'; }

		ob_start();
		?><!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title><?php echo esc_html( $title ); ?></title>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Black+Ops+One&family=Courier+Prime:wght@400;700&family=Oswald:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;supported-color-schemes:dark}
body{margin:0;padding:0;background:#0e0906}
a{color:#ff8a5c}
@media (max-width:620px){.cdmw-wrap{width:100%!important}.cdmw-pad{padding-left:20px!important;padding-right:20px!important}.cdmw-title{font-size:26px!important}}
</style>
</head>
<body style="margin:0;padding:0;background-color:#0e0906;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#0e0906;font-size:1px;line-height:1px;"><?php echo $pre; ?>&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0e0906" style="background-color:#0e0906;background-image:radial-gradient(90% 70% at 70% 30%,#3a2614,#0e0906 75%);">
<tr><td align="center" style="padding:28px 12px 40px;">
<table role="presentation" class="cdmw-wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">

<tr><td align="center" bgcolor="#120a07" background="<?php echo esc_url( $crack ); ?>" class="cdmw-pad" style="background-color:#120a07;background-image:url('<?php echo esc_url( $crack ); ?>'),radial-gradient(90% 140% at 50% 0%,#2c1810,#0e0906 85%);background-blend-mode:soft-light,normal;background-size:700px auto,cover;border:1px solid #000000;border-bottom:0;padding:18px 32px;">
<a href="<?php echo esc_url( $home ); ?>" style="display:block;text-decoration:none;text-align:center;">
<img src="<?php echo esc_url( $crest ); ?>" width="300" height="117" alt="Castle Danger Music Company" style="display:block;width:300px;max-width:100%;height:auto;border:0;margin:0 auto;">
</a>
</td></tr>

<tr><td height="6" bgcolor="#c8202a" style="height:6px;line-height:6px;font-size:0;background-color:#c8202a;border-left:1px solid #000000;border-right:1px solid #000000;">&nbsp;</td></tr>

<tr><td bgcolor="#1d120c" class="cdmw-pad" style="background-color:#1d120c;background-image:linear-gradient(170deg,#2c1810,#120a07);border:1px solid #000000;border-top:0;padding:30px 36px 14px;">
<div style="<?php echo $mono; ?>font-size:11px;line-height:1;letter-spacing:3px;text-transform:uppercase;font-weight:bold;color:#ff6a4a;margin:0 0 12px;">// <?php echo esc_html( $site ); ?></div>
<h1 class="cdmw-title" style="margin:0;font-family:Anton,Impact,'Arial Narrow Bold',sans-serif;font-weight:normal;font-size:32px;line-height:1.05;text-transform:uppercase;color:#e9e2d0;"><?php echo esc_html( $title ); ?></h1>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:14px 0 24px;"><tr><td width="120" height="5" bgcolor="#c8202a" style="width:120px;height:5px;line-height:5px;font-size:0;background-color:#c8202a;">&nbsp;</td></tr></table>
<?php echo cdmmw_body( $text ); ?>
</td></tr>

<tr><td align="center" class="cdmw-pad" style="padding:26px 24px 0;">
<div style="font-family:'Black Ops One',Impact,sans-serif;font-size:15px;line-height:1;letter-spacing:4px;text-transform:uppercase;color:#ff8a5c;">We make music.</div>
<div style="padding:16px 0 0;line-height:2;"><?php echo implode( '<span style="color:#5d3a28;padding:0 8px;">/</span>', $nav_h ); ?></div>
<div style="padding:14px 0 0;<?php echo $mono; ?>font-size:11px;line-height:1.6;color:#8a7864;">&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> Castle Danger Music Company &middot; <a href="<?php echo esc_url( $home ); ?>" style="color:#8a7864;text-decoration:none;"><?php echo esc_html( preg_replace( '~^https?://~', '', untrailingslashit( $home ) ) ); ?></a></div>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>
<?php
		return ob_get_clean();
	}

	/* Content type from wp_mail headers ('' when none was given). */
	function cdmmw_header_type( $headers ) {
		$lines = is_array( $headers ) ? $headers : preg_split( "~\r?\n~", (string) $headers );
		foreach ( $lines as $h ) {
			if ( preg_match( '~^\s*content-type\s*:\s*([^;\s]+)~i', (string) $h, $m ) ) { return strtolower( $m[1] ); }
		}
		return '';
	}

	function cdmmw_has_header( $headers, $name ) {
		$lines = is_array( $headers ) ? $headers : preg_split( "~\r?\n~", (string) $headers );
		foreach ( $lines as $h ) { if ( 0 === stripos( ltrim( (string) $h ), $name . ':' ) ) { return true; } }
		return false;
	}

	$GLOBALS['cdmmw_pending'] = null;

	add_filter( 'wp_mail', function ( $args ) {
		$GLOBALS['cdmmw_pending'] = null;
		if ( ! apply_filters( 'cdmmw_enabled', true, $args ) ) { return $args; }
		$headers = isset( $args['headers'] ) ? $args['headers'] : '';
		$message = isset( $args['message'] ) ? (string) $args['message'] : '';
		$type    = cdmmw_header_type( $headers );
		if ( '' === trim( $message ) || ( '' !== $type && 'text/plain' !== $type ) ) { return $args; }
		if ( cdmmw_has_header( $headers, 'X-CDM-No-Wrap' ) ) { return $args; }
		if ( preg_match( '~<(html|body|table|div|p|br)\b~i', $message ) ) { return $args; }
		if ( 'text/plain' !== apply_filters( 'wp_mail_content_type', 'text/plain' ) ) { return $args; }

		$charset = get_bloginfo( 'charset' );
		$lines   = is_array( $headers ) ? $headers : array_filter( preg_split( "~\r?\n~", (string) $headers ) );
		$lines   = array_values( array_filter( $lines, function ( $h ) { return ! preg_match( '~^\s*content-type\s*:~i', (string) $h ); } ) );
		$lines[] = 'Content-Type: text/html; charset=' . $charset;

		$html                     = cdmmw_render( isset( $args['subject'] ) ? $args['subject'] : '', $message );
		$GLOBALS['cdmmw_pending'] = array( 'html' => $html, 'text' => $message );
		$args['message']          = $html;
		$args['headers']          = $lines;
		return $args;
	}, 999 );

	/* Keep the original words as the plain-text part (multipart/alternative). */
	add_action( 'phpmailer_init', function ( $phpmailer ) {
		$p = $GLOBALS['cdmmw_pending'];
		$GLOBALS['cdmmw_pending'] = null;
		if ( $p && $phpmailer->Body === $p['html'] ) {
			$phpmailer->AltBody = str_replace( array( "\r\n", "\r" ), "\n", $p['text'] );
		}
	}, 999 );
}
