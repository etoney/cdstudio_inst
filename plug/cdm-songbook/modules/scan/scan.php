<?php
/**
 * Module (formerly the plugin):       Songbook Scan (Castle Danger Music)
 * Description:       Adds a "From a photo" tab to the Songbook admin: photograph public-domain sheet music, Claude reads it into Songbook note codes, and the Songbook editor opens with a playable preview to check and save. Needs the Songbook plugin and an Anthropic API key.
 * Requires Plugins:  cdm-songbook
 * Merged into Songbook 2.0.0 (code unchanged).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CDM_SBS_VERSION', '1.0.1' );
define( 'CDM_SBS_PATH', plugin_dir_path( __FILE__ ) );
define( 'CDM_SBS_MAX_PAGES', 4 );

function cdm_sbs_models() {
	return array(
		'claude-opus-5-5'   => 'Claude Opus 5.5 (most accurate)',
		'claude-sonnet-5-5' => 'Claude Sonnet 5.5 (faster, cheaper)',
	);
}

/** The API key: a CDM_SBS_API_KEY constant in wp-config.php wins over the saved setting. */
function cdm_sbs_api_key() {
	if ( defined( 'CDM_SBS_API_KEY' ) && CDM_SBS_API_KEY ) {
		return CDM_SBS_API_KEY;
	}
	return (string) get_option( 'cdm_sbs_api_key', '' );
}

function cdm_sbs_model() {
	$m = get_option( 'cdm_sbs_model', 'claude-opus-5-5' );
	return isset( cdm_sbs_models()[ $m ] ) ? $m : 'claude-opus-5-5';
}

function cdm_sbs_masked_key() {
	$k = cdm_sbs_api_key();
	return $k ? substr( $k, 0, 7 ) . '…' . substr( $k, -4 ) : '';
}

function cdm_sbs_ver( $file ) {
	$path = CDM_SBS_PATH . $file;
	return file_exists( $path ) ? CDM_SBS_VERSION . '.' . filemtime( $path ) : CDM_SBS_VERSION;
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

function cdm_sbs_notice() {
	if ( current_user_can( 'activate_plugins' ) && ! function_exists( 'cdm_sb_save_song' ) ) {
		echo '<div class="notice notice-warning"><p><strong>Songbook Scan</strong> needs the Songbook plugin to be active.</p></div>';
	}
}
add_action( 'admin_notices', 'cdm_sbs_notice' );

function cdm_sbs_assets( $hook ) {
	if ( 'toplevel_page_cdm-songbook' !== $hook || ! function_exists( 'cdm_sb_save_song' ) ) {
		return;
	}
	wp_enqueue_style( 'cdm-sbs', plugins_url( 'assets/scan.css', __FILE__ ), array(), cdm_sbs_ver( 'assets/scan.css' ) );
	wp_enqueue_script( 'cdm-sbs', plugins_url( 'assets/scan.js', __FILE__ ), array( 'cdm-sb-admin' ), cdm_sbs_ver( 'assets/scan.js' ), true );
	wp_localize_script(
		'cdm-sbs',
		'CDM_SBS',
		array(
			'ajax'       => admin_url( 'admin-ajax.php' ),
			'nonce'      => wp_create_nonce( 'cdm_sbs' ),
			'hasKey'     => '' !== cdm_sbs_api_key(),
			'keyMasked'  => cdm_sbs_masked_key(),
			'keyConst'   => defined( 'CDM_SBS_API_KEY' ) && CDM_SBS_API_KEY,
			'model'      => cdm_sbs_model(),
			'models'     => cdm_sbs_models(),
			'maxPages'   => CDM_SBS_MAX_PAGES,
		)
	);
}
add_action( 'admin_enqueue_scripts', 'cdm_sbs_assets', 20 );

function cdm_sbs_guard() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( array( 'message' => 'Not allowed.' ), 403 );
	}
	check_ajax_referer( 'cdm_sbs', 'nonce' );
}

/** Save the API key and model. */
function cdm_sbs_ajax_settings() {
	cdm_sbs_guard();
	if ( isset( $_POST['model'] ) && isset( cdm_sbs_models()[ $_POST['model'] ] ) ) { // phpcs:ignore
		update_option( 'cdm_sbs_model', sanitize_text_field( wp_unslash( $_POST['model'] ) ), false );
	}
	if ( isset( $_POST['key'] ) ) {
		$key = trim( sanitize_text_field( wp_unslash( $_POST['key'] ) ) );
		if ( 'clear' === $key ) {
			delete_option( 'cdm_sbs_api_key' );
		} elseif ( '' !== $key ) {
			if ( ! preg_match( '/^sk-ant-[A-Za-z0-9_\-]{20,}$/', $key ) ) {
				wp_send_json_error( array( 'message' => 'That doesn’t look like an Anthropic API key (they start with sk-ant-).' ) );
			}
			update_option( 'cdm_sbs_api_key', $key, false );
		}
	}
	wp_send_json_success( array( 'hasKey' => '' !== cdm_sbs_api_key(), 'keyMasked' => cdm_sbs_masked_key(), 'model' => cdm_sbs_model() ) );
}
add_action( 'wp_ajax_cdm_sbs_settings', 'cdm_sbs_ajax_settings' );

/* ------------------------------------------------------------------ */
/* Reading the music                                                   */
/* ------------------------------------------------------------------ */

function cdm_sbs_system_prompt() {
	return <<<'PROMPT'
You transcribe photographed sheet music for solo guitar into the Castle Danger Songbook note code. The photos are of public-domain music the site owner wants in their Songbook app. Read the score carefully, bar by bar, and return ONLY one JSON object, with no other text and no code fence:

{"title": "...", "composer": "...", "year": "...", "key_fifths": 0, "ts": "3/4", "bpm": 80, "level": 2, "style": "classical", "about": "...", "notes": "...", "warnings": ["..."]}

NOTE CODE
- Tokens separated by single spaces. "|" (with spaces around it) goes between bars; none at the very start or end.
- A note is Pitch/Length, e.g. E4/q. Pitch = letter A–G, optional accidental "#" (sharp) or "b" (flat), then the octave digit. Use "n" only for a natural you can’t express otherwise (rare; normally just write the letter).
- Write the WRITTEN pitch exactly as it sits on the treble staff. Guitar music sounds an octave lower than written; do not transpose. Middle C = C4. Bottom line of the treble staff = E4, top line = F5. Open 6th string (low E, three ledger lines below the staff) = E3. Open 1st string (top space) = E5. Usable range E3 to B6.
- Write the pitch the note actually has: apply the key signature to every note (in a key with one sharp, every F is F#) and apply printed accidentals, which last until the end of the bar on that line or space (and through a tie into the next bar). The app decides which accidentals to print; you just give true pitches.
- Lengths: w whole, h half, q quarter, e eighth, s sixteenth. Add "." for dotted (q.). Add "3" for each note of a triplet (E4/e3 F4/e3 G4/e3 = three eighths in the time of two). Add "~" at the very end to tie into the next note of the same pitch in the same voice (G4/h~ | G4/q). No double dots and nothing shorter than a sixteenth: approximate and add a warning. Other tuplets: approximate with plain values that fill the same time, and warn.
- Rests: r/q, r/h. etc. A hidden rest x/q fills time silently (use it in the bass voice where the score shows no rest).
- Chords: notes struck together in the same voice with the same length join with "+" and share one length, lowest first: E3+B3+G4/q. At most 6 notes.

TWO VOICES
- Most classical guitar music has an upper voice (stems up: melody, plus any notes sharing those stems) and a bass voice (stems down). Write ALL of voice 1 for the whole piece, then " & ", then ALL of voice 2 for the whole piece, with the same number of bars, bar lines in the same places. Only one "&".
- In every full bar, EACH voice must add up exactly to the time signature (3/4 = three quarters, 6/8 = six eighths). Fill gaps with r (printed rest) or x (no rest printed).
- A note held across beats in one voice while the other voice moves is written once with its full length in its own voice.
- If the music is a single line (no stems-down voice), write one voice with no "&".

BARS AND FORM
- A pickup (anacrusis) is a short first bar. The final bar may be short if it completes the pickup. Every other bar must be full in both voices.
- Write the music in playing order: expand repeat signs and 1st/2nd endings. Do not expand D.C., D.S. or codas; mention them in warnings.
- Leave out grace notes, ornaments, fingering, string numbers, dynamics, articulations and slurs (a slur between different pitches is NOT a tie).
- Several images are consecutive pages of one piece in the order given. If a page belongs to a different piece, transcribe only the first piece and warn.
- Where something is unreadable (blur, glare, page edge), give your best guess and add a warning naming the bar number.

OTHER FIELDS
- key_fifths: sharps in the key signature as a positive number, flats as negative, 0 for none.
- ts: as written, "C" = "4/4", cut time = "2/2". Allowed: 2/4 3/4 4/4 2/2 3/2 3/8 6/8 9/8 12/8.
- bpm: from a metronome mark (in the beat the app counts: quarter notes, or dotted quarters in 6/8, 9/8, 12/8); else from the tempo word (Lento 52, Adagio 60, Andante 76, Andantino 84, Moderato 96, Allegretto 104, Allegro 120, Vivace 140, Presto 168); else 80.
- title and composer as printed (composer surname and first name, no dates). year: composition year or the composer’s dates if printed or well known ("1828", "c. 1830", "1778–1839"); otherwise "".
- level: 1 Beginner (simple single line, first position), 2 Intermediate, 3 Advanced (high positions, dense chords, fast passages).
- style: "classical" for art music; "folk", "holiday" (hymns, carols) or "kids" if clearly one of those.
- about: one or two plain sentences, e.g. the opus/number and character of the piece. Don't invent facts you aren't sure of.
- warnings: short notes about anything uncertain, approximated or left out. Empty list if none.

EXAMPLE (3/4, one sharp, melody over a bass):
{"title": "Example Study", "composer": "Example Composer", "year": "","key_fifths": 1, "ts": "3/4", "bpm": 96, "level": 2, "style": "classical", "about": "A short study with the melody over a moving bass.", "notes": "G4/q F#4/e G4/e A4/q | B4/h. | C5/q B4/q A4/q | G4/h r/q & E3/h. | x/q E3/q B3/q | A3/h. | E3/h r/q", "warnings": []}
PROMPT;
}

/** Clean and check the images sent from the browser. */
function cdm_sbs_images_from_post() {
	$raw = isset( $_POST['images'] ) ? json_decode( wp_unslash( $_POST['images'] ), true ) : null; // phpcs:ignore
	if ( ! is_array( $raw ) || ! $raw ) {
		return new WP_Error( 'images', 'Add at least one photo.' );
	}
	if ( count( $raw ) > CDM_SBS_MAX_PAGES ) {
		return new WP_Error( 'images', 'Up to ' . CDM_SBS_MAX_PAGES . ' pages at a time.' );
	}
	$out = array();
	foreach ( $raw as $img ) {
		$type = isset( $img['type'] ) ? $img['type'] : '';
		$data = isset( $img['data'] ) ? $img['data'] : '';
		if ( ! in_array( $type, array( 'image/jpeg', 'image/png', 'image/webp' ), true ) || ! is_string( $data ) || ! preg_match( '/^[A-Za-z0-9+\/=]+$/', $data ) ) {
			return new WP_Error( 'images', 'One of the photos couldn’t be read. Try a JPEG or PNG.' );
		}
		if ( strlen( $data ) > 5 * 1024 * 1024 ) {
			return new WP_Error( 'images', 'One of the photos is too large.' );
		}
		$out[] = array( 'type' => 'image', 'source' => array( 'type' => 'base64', 'media_type' => $type, 'data' => $data ) );
	}
	return $out;
}

/** Call the Messages API. Returns the text reply or WP_Error. */
function cdm_sbs_call_claude( $messages ) {
	$key = cdm_sbs_api_key();
	if ( '' === $key ) {
		return new WP_Error( 'key', 'Add your Anthropic API key first (API settings, above).' );
	}
	// Streamed to a temp file: the models think before answering, so replies can be long,
	// and the API prefers streaming for long replies.
	if ( ! function_exists( 'wp_tempnam' ) ) {
		require_once ABSPATH . 'wp-admin/includes/file.php';
	}
	$tmp = wp_tempnam( 'cdm-sbs' );
	$res = wp_remote_post(
		'https://api.anthropic.com/v1/messages',
		array(
			'timeout'  => 290,
			'stream'   => true,
			'filename' => $tmp,
			'headers'  => array(
				'x-api-key'         => $key,
				'anthropic-version' => '2023-06-01',
				'content-type'      => 'application/json',
			),
			'body'     => wp_json_encode(
				array(
					'model'      => cdm_sbs_model(),
					'max_tokens' => 64000,
					'stream'     => true,
					'system'     => cdm_sbs_system_prompt(),
					'messages'   => $messages,
				)
			),
		)
	);
	$raw = file_exists( $tmp ) ? (string) file_get_contents( $tmp ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions
	if ( file_exists( $tmp ) ) {
		wp_delete_file( $tmp );
	}
	if ( is_wp_error( $res ) ) {
		return new WP_Error( 'http', 'Couldn’t reach the Anthropic API: ' . $res->get_error_message() );
	}
	$code = (int) wp_remote_retrieve_response_code( $res );
	if ( 200 !== $code ) {
		$body = json_decode( $raw, true );
		$msg  = isset( $body['error']['message'] ) ? $body['error']['message'] : 'HTTP ' . $code;
		if ( 401 === $code ) {
			$msg = 'The API key was refused. Check it in API settings.';
		} elseif ( 429 === $code || 529 === $code ) {
			$msg = 'The API is busy right now (' . $msg . '). Try again in a minute.';
		}
		return new WP_Error( 'api', $msg );
	}

	// Read the event stream: keep the answer text, skip the thinking.
	$text = '';
	$stop = '';
	foreach ( preg_split( '/\r?\n/', $raw ) as $line ) {
		if ( 0 !== strpos( $line, 'data:' ) ) {
			continue;
		}
		$ev = json_decode( trim( substr( $line, 5 ) ), true );
		if ( ! is_array( $ev ) || ! isset( $ev['type'] ) ) {
			continue;
		}
		if ( 'content_block_delta' === $ev['type'] && isset( $ev['delta']['type'] ) && 'text_delta' === $ev['delta']['type'] ) {
			$text .= $ev['delta']['text'];
		} elseif ( 'message_delta' === $ev['type'] && ! empty( $ev['delta']['stop_reason'] ) ) {
			$stop = $ev['delta']['stop_reason'];
		} elseif ( 'error' === $ev['type'] ) {
			$msg = isset( $ev['error']['message'] ) ? $ev['error']['message'] : 'unknown error';
			if ( isset( $ev['error']['type'] ) && 'overloaded_error' === $ev['error']['type'] ) {
				$msg = 'The API is busy right now. Try again in a minute.';
			}
			return new WP_Error( 'api', 'Claude stopped partway: ' . $msg );
		}
	}
	if ( 'max_tokens' === $stop && ! cdm_sbs_parse_reply( $text ) ) {
		return new WP_Error( 'long', 'The piece is too long to read in one go. Scan fewer pages at a time and join the parts in the editor.' );
	}
	if ( '' === $text && '' === $stop ) {
		return new WP_Error( 'cut', 'The connection to Claude was cut off before it finished (your host may limit how long a request can run). Try one page at a time.' );
	}
	return $text;
}

/** Pull the JSON object out of the reply. */
function cdm_sbs_parse_reply( $text ) {
	$a = strpos( $text, '{' );
	$b = strrpos( $text, '}' );
	if ( false === $a || false === $b || $b < $a ) {
		return null;
	}
	$j = json_decode( substr( $text, $a, $b - $a + 1 ), true );
	return is_array( $j ) ? $j : null;
}

function cdm_sbs_ajax_read() {
	cdm_sbs_guard();
	if ( function_exists( 'set_time_limit' ) ) {
		@set_time_limit( 300 ); // phpcs:ignore
	}
	$images = cdm_sbs_images_from_post();
	if ( is_wp_error( $images ) ) {
		wp_send_json_error( array( 'message' => $images->get_error_message() ) );
	}
	$hint     = isset( $_POST['hint'] ) ? sanitize_textarea_field( wp_unslash( $_POST['hint'] ) ) : '';
	$voices   = ( isset( $_POST['voices'] ) && 'melody' === $_POST['voices'] ) ? 'melody' : 'both';
	$previous = isset( $_POST['previous'] ) ? (string) wp_unslash( $_POST['previous'] ) : ''; // phpcs:ignore
	$problems = isset( $_POST['problems'] ) ? sanitize_textarea_field( wp_unslash( $_POST['problems'] ) ) : '';

	$ask = count( $images ) > 1 ? 'Transcribe this piece (' . count( $images ) . ' pages, in order).' : 'Transcribe this piece.';
	if ( 'melody' === $voices ) {
		$ask .= ' Write only the top melody line as a single voice (no "&", no chords).';
	}
	if ( '' !== $hint ) {
		$ask .= "\n\nNotes from the site owner: " . $hint;
	}
	$content   = $images;
	$content[] = array( 'type' => 'text', 'text' => $ask );
	$messages  = array( array( 'role' => 'user', 'content' => $content ) );

	if ( '' !== $previous && '' !== $problems ) {
		$messages[] = array( 'role' => 'assistant', 'content' => $previous );
		$messages[] = array(
			'role'    => 'user',
			'content' => "Your transcription has these problems:\n" . $problems . "\n\nLook at the score again, fix them (check note lengths bar by bar in each voice) and return the complete corrected JSON object only.",
		);
	}

	$text = cdm_sbs_call_claude( $messages );
	if ( is_wp_error( $text ) ) {
		wp_send_json_error( array( 'message' => $text->get_error_message() ) );
	}
	$j = cdm_sbs_parse_reply( $text );
	if ( ! $j || empty( $j['notes'] ) ) {
		wp_send_json_error( array( 'message' => 'Claude couldn’t find music it could read in that photo. Try a sharper, straighter photo in good light.', 'raw' => $text ) );
	}

	$styles = function_exists( 'cdm_sb_styles' ) ? cdm_sb_styles() : array( 'classical' => 'Classical' );
	$song   = array(
		'title'      => isset( $j['title'] ) && '' !== trim( (string) $j['title'] ) ? sanitize_text_field( $j['title'] ) : 'Untitled piece',
		'composer'   => isset( $j['composer'] ) ? sanitize_text_field( $j['composer'] ) : '',
		'year'       => isset( $j['year'] ) ? sanitize_text_field( $j['year'] ) : '',
		'key_fifths' => isset( $j['key_fifths'] ) ? max( -7, min( 7, (int) $j['key_fifths'] ) ) : 0,
		'ts'         => isset( $j['ts'] ) && preg_match( '/^(1[0-2]|[1-9])\/(2|4|8|16)$/', (string) $j['ts'] ) ? $j['ts'] : '4/4',
		'bpm'        => isset( $j['bpm'] ) ? max( 30, min( 220, (int) $j['bpm'] ) ) : 80,
		'level'      => isset( $j['level'] ) ? max( 1, min( 3, (int) $j['level'] ) ) : 2,
		'style'      => isset( $j['style'], $styles[ $j['style'] ] ) ? $j['style'] : 'classical',
		'about'      => isset( $j['about'] ) ? sanitize_textarea_field( $j['about'] ) : '',
		'notes'      => preg_replace( '/\s+/', ' ', trim( (string) $j['notes'] ) ),
	);
	$warnings = array();
	foreach ( (array) ( isset( $j['warnings'] ) ? $j['warnings'] : array() ) as $w ) {
		if ( is_string( $w ) && '' !== trim( $w ) ) {
			$warnings[] = sanitize_text_field( $w );
		}
	}
	$valid = function_exists( 'cdm_sb_valid_notes' ) ? cdm_sb_valid_notes( $song['notes'] ) : true;

	wp_send_json_success(
		array(
			'song'     => $song,
			'warnings' => $warnings,
			'invalid'  => is_wp_error( $valid ) ? $valid->get_error_message() : '',
			'raw'      => $text,
		)
	);
}
add_action( 'wp_ajax_cdm_sbs_read', 'cdm_sbs_ajax_read' );

function cdm_sbs_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'admin.php?page=cdm-songbook#photo' ) ) . '">Scan music</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'cdm_sbs_action_links' );
