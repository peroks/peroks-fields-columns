<?php
/**
 * Plugin Name: Fields and Columns demo fields
 * Description: Registers demo fields and columns. For development: symlink this file into the mu-plugins folder.
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );

use Peroks\Fields_Columns\Setting_Pages;

defined( 'ABSPATH' ) || exit;

const PEROKS_FIELDS_COLUMNS_DEMO_PAGE = 'peroks-fields-columns-demo';

// Registers the demo settings page and fields once the plugin is loaded.
add_action( 'peroks_fields_columns_loaded', function () {
	add_action( 'init', function () {
		Setting_Pages::register_page( PEROKS_FIELDS_COLUMNS_DEMO_PAGE, [
			'menu_title' => 'Demo fields',
			'page_title' => 'Demo fields',
		] );
	}, 5 );

	require_once __DIR__ . '/test-setting-fields.php';
	require_once __DIR__ . '/test-user-fields.php';
	require_once __DIR__ . '/test-post-fields.php';
	require_once __DIR__ . '/test-term-fields.php';
} );
