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

		// Allow the registration of meta fields and columns.
		// Only on admin requests: the custom 'field' and 'column' args are admin-only
		// and must not interfere with WordPress's own meta arg validation on REST / frontend requests.
		if ( is_admin() ) {
			remove_filter( 'register_meta_args', '_wp_register_meta_args_allowed_list' );
			add_filter( 'register_meta_args', [ $this, 'allow_custom_meta_args' ], 10, 2 );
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
