<?php
/**
 * The admin screen: the menu page and its assets.
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * The admin screen: the menu page and its assets.
 *
 * The screen is one React app, mounted on the page. It routes between its list and form views with the `view` query
 * arg, see `src/admin`.
 */
class Admin {
	use Singleton;

	/**
	 * The slug of the admin page.
	 *
	 * @var string The page slug.
	 */
	const PAGE = 'peroks-fields-columns';

	/**
	 * The hook suffix of the admin page.
	 *
	 * @var string
	 */
	protected string $hook = '';

	/**
	 * Constructor.
	 */
	protected function __construct() {
		// Adds the page under Settings.
		add_action( 'admin_menu', [ $this, 'add_menu_page' ] );

		// Loads the app on its own page only.
		add_action( 'admin_enqueue_scripts', [ $this, 'enqueue_assets' ] );
	}

	/**
	 * Adds the admin page under Settings.
	 *
	 * This is a public hook callback.
	 */
	public function add_menu_page(): void {
		$title      = __( 'Fields and Columns', 'peroks-fields-columns' );
		$capability = (string) apply_filters( 'peroks_fields_columns/capability', 'manage_options' );
		$hook       = add_options_page( $title, $title, $capability, static::PAGE, [ $this, 'render_page' ] );

		$this->hook = (string) $hook;
	}

	/**
	 * Prints the element the app is mounted on.
	 *
	 * This is a public hook callback.
	 */
	public function render_page(): void {
		echo '<div class="wrap"><div id="peroks-fields-columns-admin"></div></div>';
	}

	/**
	 * Enqueues the app on the admin page.
	 *
	 * This is a public hook callback.
	 *
	 * @param string $hook The hook suffix of the current admin page.
	 */
	public function enqueue_assets( string $hook ): void {
		$asset_path = Plugin::path( 'build/admin/index.asset.php' );

		if ( $hook === $this->hook && file_exists( $asset_path ) ) {
			$handle = 'peroks-fields-columns';
			$asset  = require $asset_path;

			wp_enqueue_style( $handle, Plugin::url( 'build/admin/style-index.css' ), [ 'wp-components' ], $asset['version'] );
			wp_style_add_data( $handle, 'rtl', 'replace' );
			wp_enqueue_script( $handle, Plugin::url( 'build/admin/index.js' ), $asset['dependencies'], $asset['version'], [ 'strategy' => 'defer' ] );
			wp_set_script_translations( $handle, 'peroks-fields-columns' );
		}
	}
}
