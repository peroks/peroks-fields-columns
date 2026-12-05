<?php
/**
 * Plugin setup.
 *
 * @package peroks-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * Plugin setup.
 */
class Setup {
	use Singleton;

	/**
	 * Constructor.
	 */
	protected function __construct() {

		// Register the shared classic plumbing, a dependency of the classic field controls that need it.
		add_action( 'admin_init', [ $this, 'register_admin_assets' ] );

		// Register the block editor assets of each field type, enqueued for the fields on the screen.
		add_action( 'admin_init', [ $this, 'register_editor_assets' ] );

		// Allow the registration of meta fields and columns.
		// Only on admin requests: the custom 'field' and 'column' args are admin-only
		// and must not interfere with WordPress's own meta arg validation on REST / frontend requests.
		if ( is_admin() ) {
			remove_filter( 'register_meta_args', '_wp_register_meta_args_allowed_list' );
			add_filter( 'register_meta_args', [ $this, 'allow_custom_meta_args' ], 10, 2 );
		}
	}

	/**
	 * Registers the shared classic plumbing script, `peroks-fields-columns-classic`.
	 *
	 * It holds the code the classic field controls share at runtime and that must exist
	 * only once per page, i.e. the field bindings (see src/classic/index.js). It's never
	 * enqueued: the controls that need it, built-in or custom, list it as a dependency in
	 * their 'enqueue_control' callback (see Render::get_field_controls()). Every control
	 * enqueues its own script and style there, so this is the only classic asset
	 * registered centrally.
	 */
	public function register_admin_assets(): void {
		$asset_path = Plugin::path( 'build/classic/index.asset.php' );

		if ( file_exists( $asset_path ) ) {
			$handle = 'peroks-fields-columns-classic';
			$script = Plugin::url( 'build/classic/index.js' );
			$asset  = require $asset_path;
			$deps   = array_merge( $asset['dependencies'], [ 'jquery' ] );

			wp_register_script( $handle, $script, $deps, $asset['version'], [ 'strategy' => 'defer' ] );

			// This script is registered manually rather than through block registration, which
			// would set up its translations.
			wp_set_script_translations( $handle, 'peroks-fields-columns' );
		}
	}

	/**
	 * Registers the block editor script and style of each built-in post meta field type.
	 *
	 * Built from `src/editor/{type}-field/` and registered as `peroks-fields-columns-editor-{type}`.
	 * Enqueued by the field type's 'enqueue_control' callback (see Post_Fields::enqueue_field()),
	 * so only on screens with a field of that type. Registered on admin_init, since the block
	 * editor enqueues its assets before admin_enqueue_scripts.
	 */
	public function register_editor_assets(): void {
		foreach ( glob( Plugin::path( 'build/editor/*-field/index.asset.php' ) ) ?: [] as $asset_path ) {
			$type   = basename( dirname( $asset_path ), '-field' );
			$handle = "peroks-fields-columns-editor-{$type}";
			$path   = "build/editor/{$type}-field/index";
			$asset  = require $asset_path;

			wp_register_script( $handle, Plugin::url( "{$path}.js" ), $asset['dependencies'], $asset['version'], [ 'strategy' => 'defer' ] );

			// Registered manually rather than through block registration, like the classic admin script.
			wp_set_script_translations( $handle, 'peroks-fields-columns' );

			if ( file_exists( Plugin::path( "{$path}.css" ) ) ) {
				wp_register_style( $handle, Plugin::url( "{$path}.css" ), [], $asset['version'] );
			}
		}
	}

	/**
	 * Allow the registration of custom meta arguments.
	 *
	 * @param array $args The registration meta arguments.
	 * @param array $defaults The default allowed arguments.
	 *
	 * @return array The possibly expanded list of allowed meta arguments.
	 */
	public function allow_custom_meta_args( array $args, array $defaults ): array {
		// For compatibility with older WordPress versions, always allow label.
		$defaults = wp_parse_args( $defaults, [ 'label' => null ] );

		// If a valid meta field is found, allow it.
		if ( Utils::has_field( $args ) ) {
			$defaults = wp_parse_args( $defaults, [ 'field' => null ] );
		}

		// If a valid meta column is found, allow it.
		if ( Utils::has_column( $args ) ) {
			$defaults = wp_parse_args( $defaults, [ 'column' => null ] );
		}

		return array_intersect_key( $args, $defaults );
	}
}
