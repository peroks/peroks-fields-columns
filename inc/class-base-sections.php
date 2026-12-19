<?php
/**
 * Abstract base class for registering and handling sections.
 *
 * @package peroks-meta-fields-columns
 */

declare( strict_types = 1 );
namespace Peroks\Meta_Fields_Columns;

defined( 'ABSPATH' ) || exit;

/**
 * Abstract base class for registering and handling sections.
 */
abstract class Base_Sections extends Base_Fields {
	use Singleton;

	/**
	 * The registered sections.
	 */
	protected array $sections = [];

	/**
	 * Registers a section.
	 *
	 * @param string $section_key  The section key.
	 * @param array  $section_args The section arguments keyed by: label, description, priority, open.
	 */
	public static function register_section( string $section_key, array $section_args ): bool {
		$instance = static::instance();

		if ( empty( static::has_section( $section_key ) ) ) {
			$instance->sections[ $section_key ] = wp_parse_args( $section_args, [
				'label'       => '',
				'description' => '',
				'priority'    => 10,
				'open'        => false,
			] );

			return true;
		}
		return false;
	}

	/**
	 * Unregisters a section.
	 *
	 * @param string $section_key The section key.
	 *
	 * @return bool True if an existing section was removed, false otherwise.
	 */
	public static function unregister_section( string $section_key ): bool {
		$instance = static::instance();

		if ( static::has_section( $section_key ) ) {
			unset( $instance->sections[ $section_key ] );
			return true;
		}
		return false;
	}

	/**
	 * Gets all registered sections.
	 *
	 * @return array The registered sections.
	 */
	public static function get_sections(): array {
		$instance = static::instance();
		return $instance->sections;
	}

	/**
	 * Groups fields by their section.
	 *
	 * @param array $fields An array of fields.
	 *
	 * @return array The fields grouped by section.
	 */
	public static function group_by_section( array $fields ): array {
		$sections = static::get_sections();
		$merged   = [];

		foreach ( $fields as $key => $args ) {
			$section_key            = Utils::get_field_section( $args );
			$section_fields         = $merged[ $section_key ]['fields'] ?? [];
			$section_fields[ $key ] = $args;

			$merged[ $section_key ] = [
				'label'       => $sections[ $section_key ]['label'] ?? __( 'Settings', 'peroks-meta-fields-columns' ),
				'description' => $sections[ $section_key ]['description'] ?? '',
				'priority'    => $sections[ $section_key ]['priority'] ?? 10,
				'open'        => boolval( $sections[ $section_key ]['open'] ?? false ),
				'fields'      => $section_fields,
			];
		}

		// Sort sections by priority (ascending order).
		uasort( $merged, function ( array $a, array $b ): int {
			return ( $a['priority'] ?? 10 ) <=> ( $b['priority'] ?? 10 );
		} );

		return $merged;
	}

	/**
	 * Checks if a section is registered with the given key.
	 *
	 * @param string $section_key The section key.
	 *
	 * @return bool True if the section is registered, false otherwise.
	 */
	public static function has_section( string $section_key ): bool {
		$instance = static::instance();
		return array_key_exists( $section_key, $instance->sections );
	}

	/**
	 * Gets the registered section args by key.
	 *
	 * @param string $section_key The section key.
	 *
	 * @return array The registered section args, or an empty array if not found.
	 */
	public static function get_section( string $section_key ): array {
		$instance = static::instance();
		return $instance->sections[ $section_key ] ?? [];
	}
}
