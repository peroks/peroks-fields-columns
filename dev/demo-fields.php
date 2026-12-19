<?php
/**
 * Plugin Name: Peroks Meta Fields and Columns Demo
 * Description: Registers demo fields and columns. For development: symlink this file into the mu-plugins folder.
 *
 * @package peroks-meta-fields-columns
 */

declare( strict_types = 1 );

use Peroks\Meta_Fields_Columns\Setting_Pages;

defined( 'ABSPATH' ) || exit;

const PEROKS_META_FIELDS_COLUMNS_DEMO_PAGE = 'peroks-meta-fields-columns-demo';

// Registers the demo settings page and fields once the plugin is loaded.
add_action( 'peroks_meta_fields_columns_loaded', function () {
	add_action( 'init', function () {
		Setting_Pages::register_page( PEROKS_META_FIELDS_COLUMNS_DEMO_PAGE, [
			'menu_title' => 'Peroks Meta Fields and Columns Demo',
			'page_title' => 'Peroks Meta Fields and Columns Demo',
		] );
	}, 5 );

	require_once __DIR__ . '/test-setting-fields.php';
	require_once __DIR__ . '/test-user-fields.php';
	require_once __DIR__ . '/test-post-fields.php';
	require_once __DIR__ . '/test-term-fields.php';
} );
