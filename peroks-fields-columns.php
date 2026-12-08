<?php
/**
 * Plugin Name:       Fields and Columns
 * Description:       Generates admin fields and table columns from registered post meta, term meta, user meta and settings.
 * Plugin URI:        https://github.com/peroks/peroks-fields-columns
 * Version:           2.0.0
 * Requires at least: 6.6
 * Requires PHP:      8.2
 * Author:            Peroks
 * Author URI:        https://github.com/peroks
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       peroks-fields-columns
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Fields_Columns;

defined( 'ABSPATH' ) || exit;

// Require the plugin main class.
require_once __DIR__ . '/class-plugin.php';

// Initialize the plugin and notify that it's fully loaded and ready.
add_action( 'plugins_loaded', function () {
	do_action( 'peroks_fields_columns_loaded', Plugin::instance() );
}, 15 );
